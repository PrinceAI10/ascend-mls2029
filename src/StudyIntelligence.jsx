import React,{useState,useMemo,useEffect} from "react";

const DAY=86400000;
export const PROFICIENCY_THRESHOLD=70;
export const EXAM_DATE=Date.UTC(2027,0,25);
const validScore=v=>typeof v==="number"&&Number.isFinite(v)&&v>=0&&v<=100;
export function studySnapshot(stats, progress){
 const scores=progress?.scores||{};
 const courses=stats.map(s=>{
  const topics=s.topics.map(t=>{
   const raw=scores[s.course.id+":"+t.idx], score=t.lesson&&validScore(raw)?raw:null;
   const status=!t.lesson?"unavailable":score===null?"unassessed":score<PROFICIENCY_THRESHOLD?"practice":"proficient";
   return {...t,score,status,course:s.course};
  });
  const available=topics.filter(t=>t.lesson),assessed=available.filter(t=>t.score!==null),proficient=assessed.filter(t=>t.status==="proficient");
  return {course:s.course,topics,total:topics.length,available:available.length,assessed:assessed.length,proficient:proficient.length,needsPractice:assessed.filter(t=>t.status==="practice").length,unassessed:available.length-assessed.length,average:assessed.length?Math.round(assessed.reduce((n,t)=>n+t.score,0)/assessed.length):null};
 });
 const all=courses.flatMap(c=>c.topics);
 const available=all.filter(t=>t.lesson),assessed=available.filter(t=>t.score!==null),proficient=assessed.filter(t=>t.status==="proficient");
 const recommendations=available.filter(t=>t.status==="practice"||t.status==="unassessed").sort((a,b)=>(a.status==="practice"?0:1)-(b.status==="practice"?0:1)||(a.score??101)-(b.score??101));
 return {courses,total:all.length,available:available.length,assessed:assessed.length,proficient:proficient.length,unassessed:available.length-assessed.length,needsPractice:assessed.filter(t=>t.status==="practice").length,average:assessed.length?Math.round(assessed.reduce((n,t)=>n+t.score,0)/assessed.length):null,recommendations};
}
export function flashcardKey(text){
 let h=2166136261;for(let i=0;i<text.length;i++){h^=text.charCodeAt(i);h=Math.imul(h,16777619);}return (h>>>0).toString(36);
}
export function buildCards(snapshot,progress){
 const result=[],seen=new Set(),byCourse=new Map(snapshot.courses.map(c=>[c.course.id,c]));
 const add=c=>{if(c.question&&c.answer&&!seen.has(c.id)){seen.add(c.id);result.push(c);}};
 for(const m of Array.isArray(progress?.review)?progress.review:[]){
  const course=byCourse.get(m.courseId);if(!course||typeof m.q!=="string"||!Array.isArray(m.o)||!Number.isInteger(m.a)||typeof m.o[m.a]!=="string")continue;
  const lesson=course.topics.find(t=>t.title===m.topic||t.lesson?.title===m.topic);
  add({id:"miss:"+m.courseId+":"+flashcardKey(m.q+"\n"+m.o[m.a]),courseId:m.courseId,course:course.course.name,topic:lesson?.title||m.topic||"Missed question",topicId:lesson?.idx,question:m.q,answer:m.o[m.a]+(m.w?"\n\n"+m.w:""),rank:0,source:"Missed MCQ"});
 }
 for(const course of snapshot.courses)for(const t of course.topics){
  if(!t.lesson)continue;
  for(const theory of t.lesson.theory||[]){
   if(typeof theory.q!=="string"||typeof theory.a!=="string")continue;
   add({id:"theory:"+course.course.id+":"+t.idx+":"+flashcardKey(theory.q+"\n"+theory.a),courseId:course.course.id,course:course.course.name,topic:t.title,topicId:t.idx,question:theory.q,answer:theory.a,rank:t.status==="practice"?1:t.status==="unassessed"?2:3,source:"Theory recall"});
  }
 }
 return result;
}
export function rateCard(previous,rating,now=Date.now()){
 const old=previous&&Number.isFinite(previous.streak)?Math.max(0,Math.floor(previous.streak)):0;
 const streak=rating==="again"?0:rating==="hard"?Math.max(0,old-1):old+1;
 const interval=rating==="again"?10*60000:rating==="hard"?DAY:rating==="good"?Math.min(30,3*Math.pow(2,Math.max(0,streak-1)))*DAY:Math.min(60,7*Math.pow(2,Math.max(0,streak-1)))*DAY;
 return {due:now+interval,streak,last:now,rating};
}
export function queueCards(cards,schedule,now=Date.now()){
 return cards.filter(c=>!schedule[c.id]||!Number.isFinite(schedule[c.id].due)||schedule[c.id].due<=now)
 .sort((a,b)=>Number(!schedule[a.id])-Number(!schedule[b.id])||a.rank-b.rank||(schedule[a.id]?.due||0)-(schedule[b.id]?.due||0)||a.id.localeCompare(b.id));
}
function getSchedule(key){
 try{const x=JSON.parse(localStorage.getItem(key)||"{}");return x&&typeof x==="object"&&!Array.isArray(x)?x:{};}catch{return {};}
}
function Meter({value,label}){return <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={value} className="am-meter"><i style={{width:value+"%"}}/></div>;}
function percent(n,d){return d?Math.round(n/d*100):0}
export function MasteryDashboard({app,stats}){
 const [show,setShow]=useState("all");
 const data=useMemo(()=>studySnapshot(stats,app.progress),[stats,app.progress]);
 const days=Math.max(0,Math.ceil((EXAM_DATE-Date.now())/DAY));
 return <div className="view am-study">
  <button className="back" onClick={()=>app.go("home")}>← Dashboard</button>
  <div className="am-header"><p className="am-kicker">EXAM PREPARATION</p><h1>Course mastery</h1><p>Use assessed knowledge, rather than XP alone, to decide what to study next.</p></div>
  <div className="am-stat-grid"><div className="card"><span>Exam starts</span><strong>{days}</strong><small>days until 25 Jan 2027</small></div><div className="card"><span>Quiz coverage</span><strong>{data.assessed}/{data.available}</strong><small>available topics assessed</small></div><div className="card"><span>At least 70%</span><strong>{data.proficient}</strong><small>topics with qualifying best score</small></div><div className="card"><span>Best-score average</span><strong>{data.average===null?"—":data.average+"%"}</strong><small>assessed topics only</small></div></div>
  <section className="card am-panel"><h3>Preparation evidence</h3><p>Coverage {data.available}/{data.total} syllabus topics authored · {data.assessed} assessed · {data.unassessed} not assessed · {data.needsPractice} below 70%.</p><Meter value={percent(data.assessed,data.total)} label="Assessed share of full syllabus"/><p className="am-note">Evidence only: historical best quiz scores are not a predicted exam mark. Unpublished topics and unassessed topics remain visible rather than counting as mastered.</p></section>
  <section className="card am-panel"><div className="am-head"><div><h3>Recommended next topics</h3><p>Low-scoring assessed topics first, then topics not yet assessed.</p></div><button className="btn btn-a btn-sm" onClick={()=>app.go("flashcards")}>Start smart flashcards</button></div>
  {data.recommendations.length?data.recommendations.slice(0,8).map(t=><button className="am-topic" key={t.course.id+":"+t.idx} onClick={()=>app.go("topic",{courseId:t.course.id,topicId:t.idx})}><span><b>{t.title}</b><small>{t.course.name}</small></span><strong>{t.score===null?"Not assessed":t.score+"%"}</strong></button>):<p>No available topics require initial assessment or a score improvement using this threshold.</p>}</section>
  <h2 className="am-section">By course</h2>
  <div className="am-tabs"><button aria-pressed={show==="all"} onClick={()=>setShow("all")}>All topics</button><button aria-pressed={show==="practice"} onClick={()=>setShow("practice")}>Needs practice</button><button aria-pressed={show==="unassessed"} onClick={()=>setShow("unassessed")}>Not assessed</button><button aria-pressed={show==="proficient"} onClick={()=>setShow("proficient")}>70% and above</button></div>
  {data.courses.map(c=><section className="card am-panel" key={c.course.id}><div className="am-head"><div><span className="am-kicker">{c.course.code}</span><h3>{c.course.name}</h3></div><span className="am-pill">{c.assessed}/{c.available} assessed</span></div><Meter value={percent(c.assessed,c.total)} label={c.course.name+" assessed share of syllabus"}/><p className="am-note">{c.total-c.available} not authored · {c.unassessed} unassessed · {c.needsPractice} below 70% · {c.proficient} at least 70%</p>
  {c.topics.filter(t=>show==="all"||show===t.status).map(t=><button type="button" className="am-topic" key={t.idx} onClick={()=>app.go("topic",{courseId:c.course.id,topicId:t.idx})}><span>{t.title}</span><strong>{t.status==="unavailable"?"Not published":t.score===null?"Not assessed":t.score+"%"}</strong></button>)}
  </section>)}
 </div>;
}
export function SmartFlashcards({app,stats}){
 const key="ascend_smartcards_v1:"+encodeURIComponent(String(app.accountId||"unidentified"));
 const [schedule,setSchedule]=useState(()=>getSchedule(key)),[course,setCourse]=useState(app.courseId||"all"),[revealedId,setRevealedId]=useState(null),[reviewed,setReviewed]=useState(0),[error,setError]=useState(""),[now,setNow]=useState(Date.now);
 useEffect(()=>{const t=setInterval(()=>setNow(Date.now()),60000);return ()=>clearInterval(t);},[]);
 const snapshot=useMemo(()=>studySnapshot(stats,app.progress),[stats,app.progress]),cards=useMemo(()=>buildCards(snapshot,app.progress),[snapshot,app.progress]);
 const scoped=cards.filter(c=>course==="all"||c.courseId===course);
 const queue=queueCards(scoped,schedule,now),card=queue[0],revisit=scoped.filter(c=>schedule[c.id]?.due>now).length;
 const revealed=!!card&&revealedId===card.id;
 const rate=rating=>{
  if(!card||!revealed)return;const time=Date.now();const updated={...schedule,[card.id]:rateCard(schedule[card.id],rating,time)};
  setSchedule(updated);setNow(time);setReviewed(n=>n+1);setRevealedId(null);
  try{if(!app.accountId)throw new Error("No account");localStorage.setItem(key,JSON.stringify(updated));setError("");}catch{setError("This device could not save the schedule. Reviews will work in this session, but may be lost when the app closes.");}
 };
 return <div className="view am-study">
  <button className="back" onClick={()=>app.go("mastery")}>← Course mastery</button>
  <div className="am-header"><p className="am-kicker">ACTIVE RECALL · SPACED REPETITION</p><h1>Smart flashcards</h1><p>Recall before revealing. Rate how easily you remembered; ASCEND schedules another review.</p></div>
  <div className="am-stat-grid"><div className="card"><span>Due or new</span><strong>{queue.length}</strong></div><div className="card"><span>Scheduled</span><strong>{revisit}</strong></div><div className="card"><span>Reviewed this session</span><strong>{reviewed}</strong></div></div>
  <label className="am-search">Course<select value={course} onChange={e=>{setCourse(e.target.value);setRevealedId(null);}}><option value="all">All my courses</option>{snapshot.courses.map(c=><option value={c.course.id} key={c.course.id}>{c.course.name}</option>)}</select></label>
  {error&&<p role="alert" className="am-note">{error}</p>}
  {card?<div className="card am-flash" key={card.id}>
   <div className="am-head"><span className="am-kicker">{card.course} · {card.source}</span><span className="am-pill">{card.topic}</span></div>
   <h2>{card.question}</h2>
   {revealed?<><div className="am-answer"><p>{card.answer}</p></div><p className="am-note">How well did you recall the answer?</p><div className="am-rate">{[["again","Again","10 min"],["hard","Hard","1 day"],["good","Good","3+ days"],["easy","Easy","7+ days"]].map(([id,name,when])=><button type="button" className={"btn "+(id==="good"?"btn-a":"btn-g")} key={id} onClick={()=>rate(id)}>{name}<small>{when}</small></button>)}</div></>:<button className="btn btn-a" onClick={()=>setRevealedId(card.id)}>Reveal answer</button>}
   {card.topicId!=null&&<button type="button" className="btn btn-g btn-sm" onClick={()=>app.go("topic",{courseId:card.courseId,topicId:card.topicId})}>Open source lesson</button>}
  </div>:<div className="card am-panel"><h3>{scoped.length?"You're caught up for now":"No flashcards available"}</h3><p>{scoped.length?"Scheduled cards will return when due.":"This course does not have theory questions or missed items available yet."}</p><button className="btn btn-g" onClick={()=>app.go("courses")}>Browse courses</button></div>}
  <p className="am-note">Prioritises existing missed questions, weak topics and unassessed lessons. Self-ratings do not alter quiz grades, existing Review deck or XP. This flashcard schedule is stored on this device, per signed-in account.</p>
  <button className="btn btn-g" onClick={()=>app.go("review")}>Open original missed-question review</button>
 </div>;
}
