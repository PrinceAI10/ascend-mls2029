import React,{useState,useMemo,useEffect,useRef} from "react";
import {buildMockBank,uniqueMockCount,createMock,startMock,restoreMock,scoreMock,mockMinutes,examTarget} from "./examEngine";

const styles=`
.ec-hero{display:grid;grid-template-columns:minmax(0,1fr) minmax(140px,.36fr);gap:18px;align-items:center}
.ec-days{padding:14px;border:1px solid var(--line-2);border-radius:14px;background:var(--bg-3);text-align:center;min-width:0}
.ec-days strong{display:block;color:var(--amber-2);font-size:clamp(35px,6vw,58px);line-height:1.1;font-variant-numeric:tabular-nums}.ec-days span{display:block;color:var(--text-2);font-size:12px;margin-top:6px}
.ec-nav,.ec-actions{display:flex;gap:8px;flex-wrap:wrap;margin:13px 0}.ec-nav button{flex:1;min-width:90px;min-height:44px;text-align:center}.ec-actions .btn{white-space:normal}
.ec-target{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px;margin:12px 0}.ec-target>div{background:var(--bg-3);border:1px solid var(--line);padding:13px;border-radius:12px;min-width:0}.ec-target strong{font-size:25px;color:var(--amber-2);display:block}.ec-target small{color:var(--text-2)}
.ec-config{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px}.ec-config .am-search{margin:0}
.ec-timer{font-size:22px;color:var(--amber-2);font-variant-numeric:tabular-nums;font-weight:800}.ec-map{display:grid;grid-template-columns:repeat(auto-fill,minmax(36px,1fr));gap:6px;margin:10px 0}.ec-map button{height:38px;border-radius:8px;border:1px solid var(--line-2);background:var(--bg-3);color:var(--text-2);font:inherit;cursor:pointer;min-width:0}.ec-map button.ec-answered{border-color:var(--live);color:var(--text);background:var(--live-dim)}.ec-map button[aria-current=true]{border:2px solid var(--amber);color:var(--amber-2);font-weight:800}
.ec-options{display:grid;gap:8px;margin:16px 0}.ec-options button{display:flex;align-items:flex-start;gap:11px;text-align:left;white-space:normal;min-height:48px;overflow-wrap:anywhere;width:100%}.ec-options button[aria-pressed=true]{border:2px solid var(--amber);background:var(--amber-dim);color:var(--text)}
.ec-letter{flex:none;font-weight:800;color:var(--amber-2)}.ec-question{font-size:clamp(17px,2.4vw,22px);line-height:1.5;margin:12px 0;overflow-wrap:anywhere}.ec-review{border-top:1px solid var(--line);padding:14px 0}.ec-review summary{cursor:pointer;line-height:1.5}.ec-review p{margin:8px 0}.ec-review b{color:var(--amber-2)}.ec-confirm{padding:14px;border:1px solid var(--amber);border-radius:10px;background:var(--amber-dim);margin:14px 0}.ec-confirm p{margin:0 0 8px}
@media(max-width:600px){.ec-hero{grid-template-columns:minmax(0,1fr)}.ec-days{text-align:left;display:flex;gap:12px;align-items:center}.ec-config{grid-template-columns:minmax(0,1fr)}.ec-nav button{min-width:75px}.ec-target{gap:8px}.ec-target>div{padding:10px}.ec-map{grid-template-columns:repeat(auto-fill,minmax(31px,1fr))}}
`;
export function ExamHeader({data,now,app}) {
  const target=examTarget(data,now);
  return <><style>{styles}</style><div className="am-header ec-hero"><div><h1>Exam Command Centre</h1><p>Use your quiz evidence to decide what to revise, test yourself under exam conditions, and close the gaps before January 25.</p><div className="ec-actions"><button className="btn btn-g btn-sm" onClick={()=>app.go("flashcards")}>Smart flashcards</button><button className="btn btn-g btn-sm" onClick={()=>app.go("papers")}>Past questions</button></div></div><div className="ec-days"><strong>{target.days}</strong><span>{target.days?"days until 25 Jan 2027":"Exam start date reached"}</span></div></div><div className="ec-target"><div><strong>{target.remaining}</strong><small>Available topics to assess or improve</small></div><div><strong>{target.days?(target.target||"Maintain"):"—"}</strong><small>{target.days?"Suggested topics per day until exams":"Continue focused revision"}</small></div></div>{target.unsupported>0&&<p className="am-note">{target.unsupported} syllabus topics are not published yet and are excluded from the target.</p>}</>;
}

function readSaved(key,bank,scopes) {
 try {
  const raw=localStorage.getItem(key);
  if(!raw)return {session:null,message:""};
  const session=restoreMock(JSON.parse(raw),bank,scopes);
  return {session,message:session?"":"The saved mock no longer matches this course bank. Start a new mock."};
 }catch{return {session:null,message:"Unable to restore saved mock on this device."};}
}
function timeText(seconds){return Math.floor(seconds/60)+":"+String(seconds%60).padStart(2,"0");}
export function ExamMock({app,snapshot}) {
 const bank=useMemo(()=>buildMockBank(snapshot),[snapshot]);
 const scopes=useMemo(()=>["all",...snapshot.courses.map(c=>c.course.id)],[snapshot]);
 const key="ascend_exam_mock_v1:"+encodeURIComponent(String(app.accountId||"guest"))+":"+scopes.join(",");
 const [initial]=useState(()=>readSaved(key,bank,scopes));
 const [session,setSession]=useState(initial.session),[message,setMessage]=useState(initial.message),[scope,setScope]=useState("all"),[length,setLength]=useState(60);
 const [now,setNow]=useState(Date.now),[confirm,setConfirm]=useState(null),[review,setReview]=useState("wrong");
 const sessionRef=useRef(session);
 const storageError=useRef(false);
 const save=next=>{
  sessionRef.current=next;setSession(next);
  try{if(!app.accountId)throw Error("No user");if(next)localStorage.setItem(key,JSON.stringify(next));else localStorage.removeItem(key);}
  catch{if(!storageError.current){storageError.current=true;setMessage("This device could not save the mock. It remains available in this session only.");}}
 };
 useEffect(()=>{
  const tick=()=>{const t=Date.now();setNow(t);const s=sessionRef.current;if(s&&!s.submitted&&t>=s.deadline){save({...s,submitted:true});setConfirm(null);}};
  tick();const timer=setInterval(tick,1000);window.addEventListener("focus",tick);document.addEventListener("visibilitychange",tick);
  return()=>{clearInterval(timer);window.removeEventListener("focus",tick);document.removeEventListener("visibilitychange",tick);};
 },[key]);
 const scoped=useMemo(()=>scope==="all"?bank:bank.filter(q=>q.courseId===scope),[bank,scope]);
 const available=useMemo(()=>uniqueMockCount(scoped),[scoped]);
 const begin=()=>{const questions=createMock(scoped,length);if(!questions.length)return;setMessage("");setConfirm(null);setReview("wrong");const t=Date.now();setNow(t);save(startMock(questions,scope,t));};
 const active=session&&!session.submitted;
 const seconds=active?Math.max(0,Math.ceil((session.deadline-now)/1000)):0;
 const update=patch=>{
  const s=sessionRef.current;if(!s||s.submitted)return;
  if(Date.now()>=s.deadline){save({...s,submitted:true});setConfirm(null);return;}
  save({...s,...patch});
 };
 const choose=i=>{const s=sessionRef.current;if(!s)return;const next=s.answers.slice();next[s.index]=i;update({answers:next});};
 const submit=()=>{const s=sessionRef.current;if(s&&!s.submitted)save({...s,submitted:true});setConfirm(null);};
 if(!session)return <section className="card am-panel"><h3>Timed mock exam</h3><p>Practise across your current semester or select one course. Questions are drawn from the existing ASCEND banks, spread across available topics, and options are shuffled safely.</p><div className="ec-config"><label className="am-search">Course<select value={scope} onChange={e=>setScope(e.target.value)}><option value="all">All current courses</option>{snapshot.courses.map(c=><option key={c.course.id} value={c.course.id}>{c.course.name}</option>)}</select></label><label className="am-search">Paper length<select value={length} onChange={e=>setLength(Number(e.target.value))}>{[30,60,100].map(n=><option key={n} value={n}>{n} questions</option>)}</select></label></div><p className="am-note">{Math.min(length,available)} questions · {mockMinutes(Math.min(length,available))} minutes {available<length?"· shorter paper because the bank is limited":""}</p><button className="btn btn-a" type="button" disabled={!available} onClick={begin}>Start timed exam</button>{message&&<p role="status" className="am-note">{message}</p>}<p className="am-note">Formative, not an official examination. The timer continues when you leave; this attempt is saved on this device, per account and semester. No XP or mastery score is awarded.</p></section>;
 const result=scoreMock(session);
 if(session.submitted)return <section className="card am-panel"><div className="am-head"><div><h3>Mock exam results</h3><p>{session.scope==="all"?"All current courses":snapshot.courses.find(c=>c.course.id===session.scope)?.course.name||"Selected course"}</p></div><button className="btn btn-g btn-sm" onClick={()=>setConfirm("restart")}>New mock</button></div>{confirm==="restart"&&<div className="ec-confirm"><p>Replace this mock and its saved result?</p><div className="ec-actions"><button className="btn btn-a" onClick={()=>{save(null);setConfirm(null);}}>Start over</button><button className="btn btn-g" onClick={()=>setConfirm(null)}>Keep result</button></div></div>}<div className="am-stat-grid"><div className="card"><span>Score</span><strong>{result.pct}%</strong></div><div className="card"><span>Correct</span><strong>{result.correct}/{result.total}</strong></div><div className="card"><span>Unanswered</span><strong>{result.unanswered.length}</strong></div></div><h3>Topics to revise</h3>{result.weak.length?result.weak.map(t=><button className="am-topic" type="button" key={t.topicKey} onClick={()=>app.go("topic",{courseId:t.courseId,topicId:t.topicId})}><span><b>{t.title}</b><small>{t.course}</small></span><strong>{t.correct}/{t.total} correct →</strong></button>):<p>All questions on this mock were answered correctly.</p>}<div className="am-tabs"><button aria-pressed={review==="wrong"} onClick={()=>setReview("wrong")}>Missed / unanswered</button><button aria-pressed={review==="all"} onClick={()=>setReview("all")}>All answers</button></div>{(review==="all"?session.questions.map((_,i)=>i):result.wrong).map(i=>{const q=session.questions[i],a=session.answers[i];return <details className="ec-review" key={q.id}><summary>{i+1}. {q.q}</summary><p>Your answer: {a===null?"Unanswered":q.o[a]}</p><p><b>Correct answer:</b> {q.o[q.a]}</p><p>{q.w}</p></details>})}{message&&<p role="status" className="am-note">{message}</p>}<p className="am-note">This mock result reflects the selected questions only; it is not an exam prediction or an update to your official topic quiz scores.</p></section>;
 const q=session.questions[session.index],choice=session.answers[session.index];
 return <section className="card am-panel"><div className="am-head"><div><h3>Timed mock exam</h3><p>{result.answered}/{result.total} answered · Question {session.index+1} of {result.total}</p></div><div className="ec-timer" role="timer" aria-label="Time remaining">{timeText(seconds)}</div></div><details><summary>Question map</summary><div className="ec-map">{session.questions.map((item,i)=><button key={item.id} aria-label={"Question "+(i+1)+(session.answers[i]===null?", unanswered":", answered")} aria-current={i===session.index?"true":undefined} className={session.answers[i]!==null?"ec-answered":""} onClick={()=>update({index:i})}>{i+1}</button>)}</div></details><p className="am-note">{q.course} · {q.title}</p><h3 className="ec-question">{session.index+1}. {q.q}</h3><div className="ec-options">{q.o.map((o,i)=><button type="button" key={i} className="btn btn-g" disabled={seconds===0} aria-pressed={choice===i} onClick={()=>choose(i)}><span className="ec-letter">{"ABCD"[i]}</span><span>{o}</span></button>)}</div><div className="ec-actions"><button className="btn btn-g" disabled={session.index===0} onClick={()=>update({index:session.index-1})}>Previous</button><button className="btn btn-g" disabled={choice===null} onClick={()=>choose(null)}>Clear answer</button><button className="btn btn-a" disabled={session.index===session.questions.length-1} onClick={()=>update({index:session.index+1})}>Next</button><button className="btn btn-g" onClick={()=>setConfirm("submit")}>Submit exam</button></div>{confirm==="submit"&&<div className="ec-confirm"><p>{result.total-result.answered} unanswered questions will count as incorrect. Submit this mock now?</p><div className="ec-actions"><button className="btn btn-a" onClick={submit}>Submit</button><button className="btn btn-g" onClick={()=>setConfirm(null)}>Continue exam</button></div></div>}{message&&<p role="status" className="am-note">{message}</p>}<p className="am-note">Answers and explanations appear after submission. Leaving this view does not pause the timer.</p></section>;
}
