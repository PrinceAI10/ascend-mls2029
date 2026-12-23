import React,{useState,useRef,useEffect} from "react";
import VitroScene,{TOOL_NAMES} from "./VitroScene";
import {VITRO_CASES,VITRO_COMPETENCIES,recordVitroAttempt,stationFor,choicesFor,PRACTICAL_IDS} from "./vitroScenarios";
import {speak,stopSpeaking} from "./speech";
import vitroStyles from "./vitroStyles";
export {recordVitroAttempt,VITRO_COMPETENCIES};

const PPE=[["coat","Lab coat","Protective workwear"],["eyes","Eye protection","For the simulated splash-risk station"],["gloves","Gloves","For simulated specimen contact"],["shoes","Closed shoes","Protective footwear"]];
const readyGear={coat:true,eyes:true,gloves:true,shoes:true};
function getSession(account){try{return JSON.parse(sessionStorage.getItem("ascend_vitro_gear:"+account)||"null")}catch{return null}}
function putSession(account,avatar){try{if(account)sessionStorage.setItem("ascend_vitro_gear:"+account,JSON.stringify({avatar,ready:true}))}catch{}}
const titleFor=(topics,key)=>{let [cid,i]=key.split(":");return topics[cid]?.[+i]||VITRO_CASES[key].title};
function VitroDirectory({app,courses,topics}){
 const available=courses.filter(c=>PRACTICAL_IDS.includes(c.id)),[course,setCourse]=useState(available.some(c=>c.id===app.courseId)?app.courseId:"all"),[query,setQuery]=useState("");
 const all=Object.keys(VITRO_CASES),groups=available.filter(c=>course==="all"||course===c.id).map(c=>({c,keys:all.filter(k=>k.startsWith(c.id+":")&&titleFor(topics,k).toLowerCase().includes(query.trim().toLowerCase()))})).filter(g=>g.keys.length);
 const completed=all.filter(k=>VITRO_CASES[k].steps.every(s=>app.progress?.vitroAttempts?.[k]?.best?.[s.id]===true)).length;
 return <><div className="vt-directory-hero"><div><h2>Clinical practicals, in motion.</h2><p>Choose a course and practise with a virtual medical laboratory scientist. Read the evidence, make a decision and earn competencies.</p><span className="vt-pill">{completed} / {all.length} stations mastered</span></div><VitroScene tool="microscope" gear={readyGear}/></div>
 <div className="vt-filters"><label>Course<select value={course} onChange={e=>setCourse(e.target.value)}><option value="all">All practical courses</option>{available.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label><label>Search practicals<input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search a practical topic"/></label></div>
 {groups.length===0&&<p>No matching practicals.</p>}
 {groups.map(({c,keys})=><section className="vt-group" key={c.id}><h2>{c.name}</h2><div className="vt-station-grid">{keys.map(k=>{const s=VITRO_CASES[k],passed=s.steps.filter(x=>app.progress?.vitroAttempts?.[k]?.best?.[x.id]===true).length;return <button type="button" className="card vt-station" key={k} onClick={()=>{const [courseId,i]=k.split(":");app.go("vitro",{courseId,practicalId:+i,practicalTitle:titleFor(topics,k)})}}><span className="vt-station-tag">{TOOL_NAMES[s.tool]}</span><strong>{titleFor(topics,k)}</strong><span>{passed}/{s.steps.length} competencies · {passed===s.steps.length?"Mastered":"Practice"}</span><span className="vt-meter"><i style={{width:100*passed/s.steps.length+"%"}}/></span></button>})}</div></section>)}
 </>;
}
function Dress({avatar,setAvatar,gear,setGear,onEnter}){
 const ready=PPE.every(([k])=>gear[k]);
 return <section className="vt-workspace"><div className="vt-stage"><VitroScene preparing gear={gear} avatar={avatar}/><div className="vt-scene-caption">Virtual preparation area · {PPE.filter(([k])=>gear[k]).length}/4 items selected</div></div><div className="card vt-panel"><h2>Prepare for the simulated bench</h2><p>Choose a scientist, then complete the virtual PPE check. Actual PPE requirements depend on your laboratory and risk assessment.</p><div className="vt-avatar" role="group" aria-label="Scientist appearance">{["male","female"].map(v=><button type="button" key={v} aria-pressed={avatar===v} onClick={()=>setAvatar(v)}>{v==="male"?"Scientist A":"Scientist B"}</button>)}</div><div className="vt-gear">{PPE.map(([id,label,desc])=><button key={id} type="button" aria-pressed={Boolean(gear[id])} onClick={()=>setGear(g=>({...g,[id]:!g[id]}))}><span className="vt-check">{gear[id]?"✓":"+"}</span><span><strong>{label}</strong><small>{desc}</small></span></button>)}</div><button className="btn btn-a vt-primary" disabled={!ready} type="button" onClick={onEnter}>Enter the laboratory</button></div></section>;
}
function Station({app,station,stationId,topicTitle,onDirectory}){
 const saved=useRef(getSession(app.accountId));
 const [avatar,setAvatar]=useState(saved.current?.avatar||"male"),[gear,setGear]=useState(saved.current?.ready?readyGear:{}),[stage,setStage]=useState(saved.current?.ready?"bench":"dress"),[stepIndex,setStepIndex]=useState(0),[attempt,setAttempt]=useState(0),[first,setFirst]=useState({}),[feedback,setFeedback]=useState(null),[busy,setBusy]=useState(false),[command,setCommand]=useState(0),[active,setActive]=useState(false),[toolActive,setToolActive]=useState(false),[award,setAward]=useState(null),[saveError,setSaveError]=useState(""),[audio,setAudio]=useState(false);
 const timer=useRef(null),submitLock=useRef(false),saveLock=useRef(false);
 const question=station.steps[stepIndex],total=station.steps.length,passed=station.steps.filter(s=>first[s.id]===true).length;
 const choiceSeed=attempt+stepIndex+stationId.split("").reduce((sum,ch)=>sum+ch.charCodeAt(0),0);
 useEffect(()=>()=>{clearTimeout(timer.current);stopSpeaking()},[]);
 const promptSpeech=text=>{if(audio)speak(text)};
 const enter=()=>{putSession(app.accountId,avatar);setStage("bench");promptSpeech(station.brief)};
 const choose=option=>{
  if(submitLock.current||busy||feedback?.correct)return;
  submitLock.current=true;
  const correct=option.index===0;
  setFirst(prev=>Object.prototype.hasOwnProperty.call(prev,question.id)?prev:{...prev,[question.id]:correct});
  if(!correct){setFeedback({correct:false,chosen:option.text,explain:question.explain});submitLock.current=false;promptSpeech("Review the principle. "+question.explain);return;}
  setBusy(true);setFeedback(null);setCommand(v=>v+1);setActive(true);
  if(question.action==="operate")setToolActive(true);
  const delay=typeof window!=="undefined"&&window.matchMedia?.("(prefers-reduced-motion: reduce)").matches?0:1100;
  timer.current=setTimeout(()=>{setBusy(false);setFeedback({correct:true,explain:question.explain});submitLock.current=false;promptSpeech(question.explain)},delay);
 };
 const record=()=>{
  if(saveLock.current)return;saveLock.current=true;setSaveError("");
  try{if(!app.recordVitroAttempt)throw Error("Progress service unavailable");const xp=app.recordVitroAttempt(stationId,first);setAward(typeof xp==="number"?xp:0);setStage("result")}
  catch(e){saveLock.current=false;setSaveError("Could not record this attempt. Please retry saving before leaving.");}
 };
 const next=()=>{
  if(!feedback?.correct||busy)return;
  if(stepIndex===total-1){record();return;}
  setStepIndex(v=>v+1);setFeedback(null);setActive(false);setBusy(false);promptSpeech(station.steps[stepIndex+1].prompt);
 };
 const retry=()=>{clearTimeout(timer.current);stopSpeaking();setStepIndex(0);setFirst({});setFeedback(null);setActive(false);setToolActive(false);setCommand(0);setBusy(false);setAward(null);setSaveError("");setAttempt(v=>v+1);saveLock.current=false;submitLock.current=false;setStage("bench")};
 const openLesson=()=>app.go("topic",{courseId:stationId.split(":")[0],topicId:Number(stationId.split(":")[1])});
 const exit=()=>{if(stage==="bench"&&Object.keys(first).length>0&&!window.confirm("Leave this unfinished practice? The current attempt will not be saved."))return;onDirectory()};
 const audioToggle=()=>{if(audio){stopSpeaking();setAudio(false)}else{setAudio(true);speak(stage==="bench"?question.prompt:station.brief)}};
 return <>
 <header className="vt-session-header"><div><span className="eyebrow">VITRO · {TOOL_NAMES[station.tool]}</span><h1>{topicTitle}</h1><p>{station.brief}</p></div><div className="vt-session-actions"><button className="btn btn-g btn-sm" type="button" onClick={audioToggle}>{audio?"Mute narration":"Enable narration"}</button><button className="btn btn-g btn-sm" type="button" onClick={exit}>All practicals</button></div></header>
 {stage==="dress"&&<Dress avatar={avatar} setAvatar={setAvatar} gear={gear} setGear={setGear} onEnter={enter}/>}
 {stage==="bench"&&<><div className="vt-progress"><div><span>Competency {stepIndex+1} of {total}</span><span>{passed} first-pass correct</span></div><span className="vt-meter"><i style={{width:100*(stepIndex+(feedback?.correct?1:0))/total+"%"}}/></span><div className="vt-steps">{station.steps.map((s,i)=><span key={s.id} className={i===stepIndex?"vt-current":i<stepIndex?"vt-done":""}>{i+1}. {s.label}</span>)}</div></div>
 <section className="vt-workspace"><div className="vt-stage"><VitroScene tool={station.tool} avatar={avatar} gear={gear} command={command} variant={stationId} phase={stepIndex} action={question.action} active={active||toolActive} report={question.action==="report"&&active} evidence={feedback?.correct?question.evidence:""}/><div className="vt-scene-caption"><span className={"vt-status-dot "+(busy?"vt-inmotion":"")}/>{busy?"Scientist performing selected action…":feedback?.correct?"Evidence available":TOOL_NAMES[station.tool]+" · ready"}</div>{feedback?.correct&&<div className="vt-evidence"><strong>Simulated evidence</strong><span>{question.evidence}</span></div>}</div>
 <div className="card vt-panel"><span className="vt-kicker">{question.label}</span><h2>{question.prompt}</h2><div className="vt-options">{choicesFor(question,choiceSeed).map((choice,i)=><button type="button" key={choice.index} disabled={busy||feedback?.correct} onClick={()=>choose(choice)} className={feedback?.correct&&choice.index===0?"vt-correct":feedback&&!feedback.correct&&feedback.chosen===choice.text?"vt-wrong":""}><span>{String.fromCharCode(65+i)}</span>{choice.text}</button>)}</div>
 {feedback&&<div role="status" className={"vt-feedback "+(feedback.correct?"vt-feedback-correct":"")}><strong>{feedback.correct?"Correct — action completed":"Review and try again"}</strong>{!feedback.correct&&<p>Your selection: {feedback.chosen}</p>}<p>{feedback.explain}</p>{!feedback.correct&&<small>This competency is recorded as not yet passed on the first attempt. You can still complete the activity and retry the station.</small>}</div>}
 {busy&&<p role="status" className="vt-working">Completing virtual action…</p>}
 {saveError&&<p role="alert">{saveError}</p>}
 {feedback?.correct&&<button type="button" className="btn btn-a vt-primary" onClick={next}>{stepIndex===total-1?"Finish and record attempt":"Continue to next competency"}</button>}
 </div></section></>}
 {stage==="result"&&<section className="card vt-report"><div className="vt-report-head"><div><span className="vt-kicker">COMPETENCY REPORT</span><h2>{passed===total?"All competencies passed":"Practice completed"}</h2><p>{passed} of {total} passed on your first decision. Previously passed competencies are preserved.</p></div><span className="vt-result-number">{passed}/{total}</span></div><span className="vt-meter"><i style={{width:passed/total*100+"%"}}/></span><div className="vt-report-rows">{station.steps.map(s=><div key={s.id}><span className={first[s.id]?"vt-pass":"vt-review"}>{first[s.id]?"✓":"↻"}</span><div><strong>{s.label}</strong><p>{s.explain}</p></div><small>{first[s.id]?"Passed":"Review"}</small></div>)}</div><p className="vt-xp">{award>0?`+${award} new XP recorded in ASCEND`:"No additional XP for previously earned competencies."}</p><div className="vt-session-actions"><button className="btn btn-a" type="button" onClick={retry}>Retry station</button><button className="btn btn-g" type="button" onClick={openLesson}>Review lesson</button><button className="btn btn-g" type="button" onClick={onDirectory}>Finish and leave</button><button className="btn btn-g" type="button" onClick={()=>{try{sessionStorage.removeItem("ascend_vitro_gear:"+app.accountId)}catch{}setGear({});retry();setStage("dress")}}>Change scientist / PPE</button></div></section>}
 <p className="vt-disclaimer">Educational simulation using fictional data and prepared illustrations. Not a validated clinical protocol, practical certification, patient diagnosis or substitute for supervised laboratory work.</p>
 </>;
}
export default function VitroView({app,courses=[],topics={}}){
 const stationId=app.courseId+":"+app.practicalId,station=stationFor(app.courseId,app.practicalId);
 return <main className="view vt-root"><style>{vitroStyles}</style><button type="button" className="back" onClick={()=>app.courseId?app.go("course",{courseId:app.courseId}):app.go("home")}>← {app.courseId?"Back to course":"Back to home"}</button>
 {station?<Station key={stationId+":"+(app.accountId||"guest")} app={app} station={station} stationId={stationId} topicTitle={titleFor(topics,stationId)} onDirectory={()=>app.go("vitro")}/>:<><span className="eyebrow">ASCEND</span><h1>VITRO Virtual Laboratory</h1><VitroDirectory app={app} courses={courses} topics={topics}/></>}
 </main>;
}
