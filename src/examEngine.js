import { reorderQuestion } from "./questionOrder";

export const EXAM_START = Date.UTC(2027, 0, 25);
export const DAY_MS = 86400000;
export const MOCK_SCHEMA = 1;
export function examDaysRemaining(now = Date.now()) {
  return Math.max(0, Math.ceil((EXAM_START - now) / DAY_MS));
}
export function examTarget(snapshot, now = Date.now()) {
  const remaining = snapshot.unassessed + snapshot.needsPractice;
  const days = examDaysRemaining(now);
  const target = days && remaining ? Math.ceil(remaining / days) : 0;
  return { days, remaining, target, unsupported: snapshot.total - snapshot.available };
}

const normalize = value => String(value ?? "").normalize("NFKC").trim().toLowerCase().replace(/\s+/g, " ");
const distinct = options => new Set(options.map(normalize)).size === options.length;
function validQuestion(q) {
  return q && typeof q.q === "string" && q.q.trim() &&
    Array.isArray(q.o) && q.o.length === 4 && q.o.every(o => typeof o === "string" && o.trim()) &&
    distinct(q.o) && Number.isInteger(q.a) && q.a >= 0 && q.a < q.o.length &&
    typeof q.w === "string" && q.w.trim();
}
export function buildMockBank(snapshot, scope = "all") {
  const bank = [];
  for (const group of snapshot.courses) {
    const c = group.course;
    if (scope !== "all" && scope !== c.id) continue;
    for (const t of group.topics) {
      for (const [i,q] of (t.lesson?.mcqs || []).entries()) {
        if (!validQuestion(q)) continue;
        bank.push({ id: c.id+":"+t.idx+":"+i, topicKey:c.id+":"+t.idx,
          courseId:c.id, course:c.name, title:t.title, topicId:t.idx,
          q:q.q, o:q.o, a:q.a, w:q.w });
      }
    }
  }
  return bank;
}
export function uniqueMockCount(bank) { return new Set(bank.map(q=>normalize(q.q))).size; }
function shuffle(array, random) {
  const a = array.slice();
  for(let i=a.length-1;i>0;i--) {const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
  return a;
}
// Round robin across courses; each course cycles through its topic pools.
// Deduplicate stems across the entire paper, without discarding alternate
// source mappings before selecting a course. Retain correct answer text.
export function createMock(bank, requested, random = Math.random) {
  const count = [30,60,100].includes(requested) ? requested : 30;
  const courses = new Map();
  for (const q of bank) {
    if (!courses.has(q.courseId)) courses.set(q.courseId,new Map());
    const topics = courses.get(q.courseId);
    if (!topics.has(q.topicKey)) topics.set(q.topicKey,[]);
    topics.get(q.topicKey).push(q);
  }
  const groups = shuffle([...courses.values()],random).map(topics=>({
    pools:shuffle([...topics.values()],random).map(list=>shuffle(list,random)), next:0
  }));
  const seen=new Set(),result=[];
  while(result.length<count) {
    let advanced=false;
    for(const group of groups) {
      if(result.length>=count)break;
      for(let tries=0;tries<group.pools.length;tries++){
        const pool=group.pools[group.next++ % group.pools.length];
        let q;
        while(pool.length && !q) {
          const candidate=pool.pop(),key=normalize(candidate.q);
          if(!seen.has(key)){seen.add(key);q=candidate;}
        }
        if(q){result.push(reorderQuestion(q,random));advanced=true;break;}
      }
    }
    if(!advanced)break;
  }
  return result;
}
export const mockMinutes = count => Math.ceil(count * 1.2);
export function startMock(questions, scope, now = Date.now()) {
  if(!questions.length) return null;
  return {v:MOCK_SCHEMA, scope, startedAt:now, deadline:now+mockMinutes(questions.length)*60000,
    questions, answers:questions.map(()=>null), index:0, submitted:false};
}
export function restoreMock(value, bank, allowedScopes, now = Date.now()) {
  if(!value || value.v!==MOCK_SCHEMA || !allowedScopes.includes(value.scope) ||
     !Number.isFinite(value.startedAt) || value.startedAt>now+60000 ||
     !Number.isFinite(value.deadline) || !Array.isArray(value.questions) ||
     value.questions.length<1 || value.questions.length>100 ||
     !Array.isArray(value.answers) || value.answers.length!==value.questions.length ||
     value.deadline!==value.startedAt+mockMinutes(value.questions.length)*60000) return null;
  const byId=new Map(bank.map(q=>[q.id,q])),seen=new Set(),questions=[];
  for(const old of value.questions) {
    if (!validQuestion(old) || (value.scope!=="all"&&old.courseId!==value.scope)) return null;
    const current=byId.get(old.id),key=normalize(old.q);
    if(!current || current.courseId!==old.courseId || (value.scope!=="all"&&current.courseId!==value.scope) || seen.has(key) || current.q!==old.q ||
       current.o[current.a]!==old.o[old.a] || current.o.some(o=>!old.o.includes(o))) return null;
    seen.add(key);questions.push({...current,o:old.o.slice(),a:old.a});
  }
  const answers=value.answers.map(a=>Number.isInteger(a)&&a>=0&&a<4?a:null);
  const index=Number.isInteger(value.index)?Math.max(0,Math.min(questions.length-1,value.index)):0;
  return {...value,questions,answers,index,submitted:value.submitted===true||now>=value.deadline};
}
export function scoreMock(session) {
  const groups=new Map(),wrong=[],unanswered=[];
  let correct=0,answered=0;
  session.questions.forEach((q,i)=>{
    const selected=session.answers[i],ok=selected===q.a;
    if(selected!==null&&selected!==undefined)answered++;
    if(ok)correct++;else{wrong.push(i);if(selected===null||selected===undefined)unanswered.push(i);}
    if(!groups.has(q.topicKey))groups.set(q.topicKey,{topicKey:q.topicKey,courseId:q.courseId,topicId:q.topicId,title:q.title,course:q.course,total:0,correct:0});
    const row=groups.get(q.topicKey);row.total++;if(ok)row.correct++;
  });
  return {correct,answered,total:session.questions.length,pct:Math.round(100*correct/session.questions.length),
    wrong,unanswered,weak:[...groups.values()].filter(x=>x.correct<x.total).sort((a,b)=>(a.correct/a.total)-(b.correct/b.total)||b.total-a.total||a.title.localeCompare(b.title))};
}
