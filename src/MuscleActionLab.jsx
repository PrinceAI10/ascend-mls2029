import React,{useState,useEffect,useRef,useId} from "react";
import {MUSCLE_ACTIONS,MUSCLE_SOURCES} from "./muscleActionData";

const C={blue:"#5FA8FF",navy:"#0A0F1A",gold:"#F5B93F",bone:"#EAF0FA",edge:"#4B5A70"};
const rad=a=>a*Math.PI/180;
const rot=([x,y],[cx,cy],a)=>[cx+(x-cx)*Math.cos(rad(a))-(y-cy)*Math.sin(rad(a)),cy+(x-cx)*Math.sin(rad(a))+(y-cy)*Math.cos(rad(a))];
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const coord=p=>p.join(",");
function Bone({a,b,width=19}){return <g strokeLinecap="round"><path d={`M${coord(a)} L${coord(b)}`} stroke={C.edge} strokeWidth={width+4}/><path d={`M${coord(a)} L${coord(b)}`} stroke={C.bone} strokeWidth={width}/><circle cx={a[0]} cy={a[1]} r={width*.65} fill={C.bone} stroke={C.edge} strokeWidth="2"/><circle cx={b[0]} cy={b[1]} r={width*.65} fill={C.bone} stroke={C.edge} strokeWidth="2"/></g>;}
function Muscle({a,b,t,scale=1,show=true}){
 const d=Math.max(1,Math.hypot(b[0]-a[0],b[1]-a[1])),n=[-(b[1]-a[1])/d,(b[0]-a[0])/d];
 const p=(fraction,offset)=>{const v=mix(a,b,fraction);return [v[0]+n[0]*offset,v[1]+n[1]*offset];};
 const w=Math.min(d*.19,(13+7*t)*scale);
 return <g><path d={`M${coord(a)} L${coord(b)}`} stroke={C.bone} strokeWidth="4"/>
 <path d={`M${coord(p(.14,0))} Q${coord(p(.42,w*1.8))} ${coord(p(.72,w*.52))} Q${coord(p(.83,w*.2))} ${coord(p(.86,0))} Q${coord(p(.62,-w*1.45))} ${coord(p(.43,-w))} Q${coord(p(.24,-w*.45))} ${coord(p(.14,0))}Z`} fill={C.gold} stroke={C.navy} strokeWidth="1.4"/>
 {[-.45,-.2,.05,.3,.55].map((v,i)=><path key={i} d={`M${coord(p(.23,0))} Q${coord(p(.46,w*v*1.5))} ${coord(p(.77,w*v*.4))}`} stroke={C.navy} opacity=".27" strokeWidth="1.3" fill="none"/>)}
 {show&&<><circle cx={a[0]} cy={a[1]} r="5.5" fill={C.gold} stroke="#fff" strokeWidth="1.6"/><circle cx={b[0]} cy={b[1]} r="5.5" fill={C.blue} stroke="#fff" strokeWidth="1.6"/></>}</g>;
}
// Each rig uses a fixed proximal segment and a moving distal attachment.
// Positions and movement ranges are illustrative, not patient measurements.
const limbRigs={
 "elbow-flex":{joint:[220,185],prox:[220,65],end:[220,307],a:[246,78],attach:[246,222],from:0,to:-128,kind:"elbow",label:"Forearm",view:"Side view · anterior to the right"},
 "elbow-extend":{joint:[220,185],prox:[220,65],end:[220,307],a:[195,83],attach:[198,194],from:-110,to:0,kind:"elbow",label:"Forearm",view:"Side view · anterior to the right"},
 "shoulder":{joint:[225,102],prox:[160,102],end:[225,260],a:[208,77],attach:[240,178],from:0,to:-82,kind:"shoulder",label:"Upper arm",view:"Anterior view"},
 "hip-flex":{joint:[220,153],prox:[220,55],end:[220,302],a:[248,67],attach:[239,183],from:0,to:-75,kind:"hip",label:"Thigh",view:"Side view · anterior to the right"},
 "hip-extend":{joint:[220,153],prox:[220,55],end:[220,302],a:[180,97],attach:[196,190],from:-65,to:0,kind:"hip",label:"Thigh",view:"Side view · anterior to the right"},
 "hip-abduct":{joint:[220,153],prox:[157,102],end:[220,302],a:[217,94],attach:[241,183],from:0,to:-38,kind:"hip",label:"Thigh",view:"Anterior view"},
 "knee-flex":{joint:[220,188],prox:[220,58],end:[220,309],a:[187,70],attach:[194,218],from:0,to:100,kind:"knee",label:"Lower leg",view:"Side view · anterior to the right"},
 "knee-extend":{joint:[220,188],prox:[220,58],end:[220,309],a:[248,74],attach:[244,216],from:90,to:0,kind:"knee",label:"Lower leg",view:"Side view · anterior to the right"},
 "plantar":{joint:[222,240],prox:[222,67],end:[345,240],a:[190,88],attach:[197,245],from:0,to:38,kind:"ankle",label:"Foot",view:"Side view · anterior to the right"},
 "dorsi":{joint:[222,240],prox:[222,67],end:[345,240],a:[250,90],attach:[282,244],from:0,to:-28,kind:"ankle",label:"Foot",view:"Side view · anterior to the right"}
};
function LimbScene({m,t,ghost,show,arrow}){
 const r=limbRigs[m.rig],j=r.joint,a=m.id==="iliacus"?[227,111]:m.id==="soleus"?[190,130]:r.a;
 const angle=r.from+(r.to-r.from)*t;
 const b=rot(r.attach,j,angle),end=rot(r.end,j,angle),rest=rot(r.end,j,r.from);
 const foot=r.kind==="ankle", proximal=r.kind==="hip"||r.kind==="shoulder";
 const arcStart=rot(mix(j,r.end,.72),j,r.from),arcEnd=rot(mix(j,r.end,.72),j,r.to);
 return <>
 <text x="18" y="27" className="ma-svg-label">{r.view}</text>
 {proximal?<><path d={r.kind==="hip"?"M155 55 Q235 30 264 92 L250 143 Q237 164 220 153 L190 169 Q151 145 155 55Z":"M132 61 L208 63 L225 102 L176 125 L151 184 L132 158Z"} fill={C.bone} stroke={C.edge} strokeWidth="3"/>{r.kind==="hip"&&<Bone a={[188,55]} b={[188,124]} width={18}/>}</>:<Bone a={r.prox} b={j} width={r.kind==="knee"?29:23}/>}
 {ghost&&<g opacity=".40"><path d={`M${coord(j)} L${coord(rest)}`} stroke={C.bone} strokeWidth="20" strokeDasharray="7 7" strokeLinecap="round"/><circle cx={rest[0]} cy={rest[1]} r="12" fill="none" stroke={C.bone} strokeDasharray="4 4"/></g>}
 <path d={`M${coord(arcStart)} A${Math.hypot(arcStart[0]-j[0],arcStart[1]-j[1])} ${Math.hypot(arcStart[0]-j[0],arcStart[1]-j[1])} 0 0 ${r.to>r.from?1:0} ${coord(arcEnd)}`} fill="none" stroke={C.blue} strokeWidth="3" strokeDasharray="5 5" markerEnd={arrow}/>
 {foot?<g transform={`rotate(${angle} ${j[0]} ${j[1]})`}><path d="M201 233 Q216 222 234 234 L286 240 L345 246 Q357 256 340 265 L230 265 Q197 259 201 233Z" fill={C.bone} stroke={C.edge} strokeWidth="3"/><path d="M238 241 L331 251" stroke={C.edge} strokeWidth="4" strokeLinecap="round"/></g>:<><Bone a={j} b={end} width={r.kind==="knee"||r.kind==="hip"?25:18}/>{r.kind==="elbow"&&<path d={`M${coord(rot([229,202],j,angle))} L${coord(rot([229,303],j,angle))}`} stroke={C.edge} strokeWidth="5" strokeLinecap="round"/>}{r.kind==="knee"&&<circle cx={rot([235,192],j,angle)[0]} cy={rot([235,192],j,angle)[1]} r="10" fill={C.bone} stroke={C.edge} strokeWidth="2"/>}</>}
 <Muscle a={a} b={b} t={t} show={show}/>
 <circle cx={j[0]} cy={j[1]} r="6" fill={C.navy} stroke="white" strokeWidth="2"/>
 <text x="18" y="339" className="ma-svg-label">{r.label} moves around the {r.kind} joint</text>
 </>;
}
function TrunkScene({m,t,ghost,show,arrow}){
 const j=[220,250],side=m.rig==="sidebend",angle=(side?20:32)*t;
 const bend=p=>rot(p,j,angle);
 const a=m.id==="psoas-minor"?bend([238,164]):side?bend([278,132]):bend([277,108]),b=m.id==="psoas-minor"?[238,239]:side?[273,248]:[255,252];
 const ribs=<g>{[0,1,2,3].map(i=><path key={i} d={`M180 ${78+i*18} Q223 ${61+i*18} 275 ${82+i*18}`} stroke={C.bone} fill="none" strokeWidth="9" strokeLinecap="round"/>)}</g>;
 return <><text x="18" y="27" className="ma-svg-label">{side?"Posterior view · right side shown":"Side view · anterior to the right"}</text>
 <path d="M157 239 Q220 212 283 239 L275 280 Q220 309 165 280Z" fill={C.bone} stroke={C.edge} strokeWidth="3"/>
 {ghost&&<g opacity=".28" strokeDasharray="5 5"><path d="M220 250 L220 65" stroke={C.bone} strokeWidth="15"/>{ribs}</g>}
 <g transform={`rotate(${angle} 220 250)`}>{ribs}{Array.from({length:9},(_,i)=><rect key={i} x="208" y={79+i*18} width="24" height="14" rx="4" fill={C.bone} stroke={C.edge}/>)}</g>
 <Muscle a={a} b={b} t={t} scale={m.id==="psoas-minor"?.5:1.1} show={show}/>
 <path d="M220 52 Q285 54 310 107" fill="none" stroke={C.blue} strokeWidth="3" strokeDasharray="5 5" markerEnd={arrow}/>
 <text x="18" y="339" className="ma-svg-label">{side?"Right side shortens; pelvis remains fixed":"Rib cage approaches the pelvis"}</text></>;
}
function RotationScene({m,t,ghost,show,arrow}){
 const left=m.rig==="rotate-left",angle=(left?35:-35)*t,j=[240,170];
 const fixed=left?[225,255]:[337,101],moving=rot(left?[325,170]:[278,220],j,angle);
 return <><text x="18" y="27" className="ma-svg-label">Axial view · looking from above</text>
 <ellipse cx="240" cy="170" rx="135" ry="91" fill="none" stroke={C.bone} opacity=".75" strokeWidth="5"/><text x="240" y="284" textAnchor="middle" className="ma-svg-label">Pelvis fixed · outer outline</text>
 {ghost&&<ellipse cx="240" cy="170" rx="105" ry="56" fill="none" stroke={C.bone} opacity=".5" strokeDasharray="7 7" strokeWidth="3"/>}
 <g transform={`rotate(${angle} 240 170)`}><ellipse cx="240" cy="170" rx="105" ry="56" fill={C.bone} stroke={C.edge} strokeWidth="3"/><ellipse cx="240" cy="170" rx="58" ry="29" fill={C.navy}/><text x="240" y="175" textAnchor="middle" fill="white" fontSize="14">Thorax</text><circle cx="240" cy="218" r="7" fill={C.blue}/></g>
 <Muscle a={left?moving:fixed} b={left?fixed:moving} t={t} show={show}/>
 <path d={left?"M240 240 Q212 237 195 216":"M240 240 Q268 237 285 216"} fill="none" stroke={C.blue} strokeWidth="4" markerEnd={arrow}/>
 <text x="25" y="174" className="ma-svg-label">L</text><text x="435" y="174" className="ma-svg-label">R</text><text x="240" y="308" textAnchor="middle" className="ma-svg-label">Anterior</text><text x="18" y="339" className="ma-svg-label">{left?"Right external oblique → left rotation":"Right internal oblique → right rotation"}</text></>;
}
function CompressionScene({t,ghost,arrow}){
 const rx=142-30*t,ry=98-13*t;
 return <><text x="18" y="27" className="ma-svg-label">Cross-section of abdominal wall</text>{ghost&&<ellipse cx="240" cy="169" rx="142" ry="98" fill="none" stroke={C.bone} strokeDasharray="6 6" opacity=".6" strokeWidth="2"/>}<ellipse cx="240" cy="169" rx={rx} ry={ry} fill={C.gold}/><ellipse cx="240" cy="169" rx={rx-18} ry={ry-18} fill="#0D1F3C"/>{Array.from({length:32},(_,i)=>{const a=rad(i*360/32);return <path key={i} d={`M${240+(rx-4)*Math.cos(a)},${169+(ry-4)*Math.sin(a)}l${-Math.cos(a)*10},${-Math.sin(a)*10}`} stroke={C.navy} strokeWidth="1.5" opacity=".45"/>;})}<circle cx="240" cy="225" r="16" fill={C.bone}/><text x="240" y="160" textAnchor="middle" className="ma-svg-label">Abdominal</text><text x="240" y="180" textAnchor="middle" className="ma-svg-label">contents</text>{[[45,169,100+30*t,169],[435,169,380-30*t,169],[240,39,240,69+13*t]].map(([x,y,x2,y2],i)=><path key={i} d={`M${x} ${y}L${x2} ${y2}`} stroke={C.blue} strokeWidth="4" markerEnd={arrow}/>)}<text x="18" y="339" className="ma-svg-label">Muscle tightens circumferentially · no limb moves</text></>;
}
function BreathScene({t,ghost,arrow}){
 const dome=128+62*t,edge=235+8*t;
 return <><text x="18" y="27" className="ma-svg-label">Anterior view · thoracic cavity</text><path d="M240 42 L240 99 M240 99 L185 137 M240 99 L295 137" stroke={C.bone} fill="none" strokeWidth="9" strokeLinecap="round"/>
 {[0,1,2,3].map(i=><path key={i} d={`M155 ${72+i*31} Q${81-8*t} ${78+i*31} 82 ${116+i*26} M325 ${72+i*31} Q${399+8*t} ${78+i*31} 398 ${116+i*26}`} fill="none" stroke={C.bone} strokeWidth="7" strokeLinecap="round"/>)}
 <path d={`M221 98 Q137 59 124 167 Q113 ${edge-10} 132 ${edge-8} Q204 ${dome+12} 221 164Z M259 98 Q343 59 356 167 Q367 ${edge-10} 348 ${edge-8} Q276 ${dome+12} 259 164Z`} fill={C.blue} opacity=".68" stroke={C.bone} strokeWidth="1.5"/>
 {ghost&&<path d="M90 235 Q240 128 390 235" stroke={C.bone} opacity=".65" strokeDasharray="5 5" strokeWidth="2" fill="none"/>}
 <path d={`M90 ${edge} Q240 ${dome} 390 ${edge}`} fill="none" stroke={C.gold} strokeWidth="17" strokeLinecap="round"/>
 <path d="M240 200 L240 265" stroke={C.blue} strokeWidth="4" markerEnd={arrow}/><text x="240" y="293" textAnchor="middle" className="ma-svg-label">Diaphragm descends</text><text x="18" y="339" className="ma-svg-label">Thoracic volume increases during inspiration</text></>;
}
function RibScene({t,ghost,arrow}){
 const theta=-22*t,j1=[115,108],j2=[115,192],e1=rot([350,168],j1,theta),e2=rot([350,252],j2,theta*1.34);
 return <><text x="18" y="27" className="ma-svg-label">Side view · simplified rib elevation</text><Bone a={[115,70]} b={[115,274]} width={32}/>{ghost&&<g opacity=".35" stroke={C.bone} strokeWidth="7" strokeDasharray="5 5"><path d="M115 108L350 168M115 192L350 252"/></g>}
 <Bone a={j1} b={e1} width={12}/><Bone a={j2} b={e2} width={12}/>{[.25,.4,.55,.7,.85].map((f,i)=><Muscle key={i} a={mix(j1,e1,f-.12)} b={mix(j2,e2,f)} t={t} scale={.45} show={false}/>)}<path d="M395 260 L395 140" stroke={C.blue} fill="none" strokeWidth="4" markerEnd={arrow}/><text x="18" y="339" className="ma-svg-label">Ribs elevate as the thoracic cage expands</text></>;
}
export function MuscleScene({muscle,t=0,ghost=true,show=true}){
 const id="ma-arrow-"+useId().replace(/[^a-zA-Z0-9_-]/g,""),arrow=`url(#${id})`,props={m:muscle,t,ghost,show,arrow};
 return <svg className="ma-svg" viewBox="0 0 480 360" role="img" aria-label={muscle.name+": "+muscle.action+"; gold highlights active muscle and blue shows direction of action."}><defs><marker id={id} markerWidth="7" markerHeight="7" refX="5.5" refY="3.5" orient="auto"><path d="M0 0L7 3.5L0 7Z" fill={C.blue}/></marker></defs><rect width="480" height="360" rx="14" fill={C.navy}/><g opacity=".13" stroke={C.edge}>{[60,120,180,240,300,360,420].map(x=><path key={x} d={`M${x} 43V320`}/>)}{[60,120,180,240,300].map(y=><path key={y} d={`M20 ${y}H460`}/>)}</g>
 {limbRigs[muscle.rig]?<LimbScene {...props}/>:muscle.rig==="trunk"||muscle.rig==="sidebend"?<TrunkScene {...props}/>:muscle.rig.startsWith("rotate")?<RotationScene {...props}/>:muscle.rig==="compress"?<CompressionScene {...props}/>:muscle.rig==="breath"?<BreathScene {...props}/>:<RibScene {...props}/>}</svg>;
}
const styles=`
.ma-lab{padding:clamp(12px,2vw,24px);min-width:0}.ma-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap}.ma-head h2{margin:4px 0}.ma-head p{margin:4px 0 12px}.ma-regions,.ma-controls,.ma-legend{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.ma-regions{margin:12px 0}.ma-regions button[aria-pressed=true]{background:#F5B93F;color:#0A0F1A;border-color:#F5B93F}.ma-layout{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:18px;align-items:start}.ma-layout>*{min-width:0}.ma-stage{background:#0A0F1A;color:#fff;border:1px solid #5FA8FF;border-radius:16px;padding:10px}.ma-svg{display:block;width:100%;height:auto;max-height:510px}.ma-svg-label{font:500 14px system-ui,sans-serif;fill:#EAF0FA}.ma-controls{margin:10px 0}.ma-stage button,.ma-stage select{font:inherit;border:1px solid #4B5A70;border-radius:8px;background:#0D1F3C;color:#fff;padding:8px 12px;cursor:pointer}.ma-stage .ma-play{background:#F5B93F;color:#0A0F1A;border-color:#F5B93F;font-weight:700}.ma-slider{display:grid;gap:4px;font-size:13px}.ma-slider input{width:100%;accent-color:#F5B93F}.ma-legend{font-size:12px;gap:10px;margin:8px 0;color:#EAF0FA}.ma-dot{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:4px}.ma-info{display:grid;gap:10px}.ma-picker{grid-template-columns:repeat(2,minmax(0,1fr));margin-bottom:12px}.ma-info h3{margin:0}.ma-info dl{margin:0;display:grid;gap:9px}.ma-info dt{font-weight:750;color:inherit}.ma-info dd{margin:3px 0 0;line-height:1.55}.ma-info select,.ma-info input[type=search]{width:100%;max-width:100%;padding:10px;border:1px solid currentColor;border-radius:8px;background:transparent;color:inherit;font:inherit}.ma-info select option{background:#0A0F1A;color:#fff}.ma-info label{font-size:13px;font-weight:650;display:grid;gap:5px}.ma-phase{font-weight:700;color:#F5B93F;font-size:14px;margin:0}.ma-note{font-size:12px;line-height:1.5;opacity:.8}.ma-source{display:flex;flex-wrap:wrap;gap:7px 15px;font-size:12px}.ma-source a{color:inherit;text-decoration:underline}.ma-check{font-size:12px;display:flex;gap:6px;align-items:center}.ma-check input{accent-color:#F5B93F}@media(max-width:760px){.ma-layout{grid-template-columns:minmax(0,1fr)}.ma-stage{padding:7px}.ma-regions{gap:5px}.ma-regions button{font-size:12px;white-space:normal}.ma-info{grid-row:auto}.ma-info dl{grid-template-columns:1fr}.ma-picker{grid-template-columns:1fr}.ma-svg-label{font-size:15px}}@media(prefers-reduced-motion:reduce){.ma-lab *{scroll-behavior:auto!important;transition:none!important;animation:none!important}}`;
export default function MuscleActionLab({initialId}){
 const initial=MUSCLE_ACTIONS.find(m=>m.id===initialId)||MUSCLE_ACTIONS[0];
 const [id,setId]=useState(initial.id),[region,setRegion]=useState(initial.region),[query,setQuery]=useState(""),[phase,setPhase]=useState(0),[playing,setPlaying]=useState(false),[speed,setSpeed]=useState(1),[ghost,setGhost]=useState(true),[show,setShow]=useState(true);
 const frame=useRef(0),m=MUSCLE_ACTIONS.find(x=>x.id===id)||MUSCLE_ACTIONS[0];
 const regions=["All",...new Set(MUSCLE_ACTIONS.map(x=>x.region))];
 const filtered=MUSCLE_ACTIONS.filter(x=>(region==="All"||x.region===region)&&[x.name,x.action,...x.aliases].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
 const choose=x=>{setId(x.id);setPhase(0);setPlaying(false);};
 const changeRegion=r=>{setRegion(r);setQuery("");const first=MUSCLE_ACTIONS.find(x=>r==="All"||x.region===r);if(first&&r!=="All"&&m.region!==r)choose(first);};
 useEffect(()=>{if(!playing)return;let prev=null;const step=now=>{if(prev!==null){const dt=Math.min(now-prev,100);setPhase(p=>(p+dt*speed/3000)%2);}prev=now;frame.current=requestAnimationFrame(step);};frame.current=requestAnimationFrame(step);return()=>cancelAnimationFrame(frame.current);},[playing,speed]);
 const t=phase<=1?phase:2-phase,label=phase<.02?"Resting position":phase>1?"Return to start":phase>.98?"End of action":"Contraction / movement";
 return <section className="card ma-lab"><style>{styles}</style><div className="ma-head"><div><h2>Muscle Action Lab</h2><p>Find a muscle. Watch it shorten, trace its attachments and see what moves.</p></div><span className="am-pill">{MUSCLE_ACTIONS.length} guided actions</span></div>
 <div className="ma-regions" role="group" aria-label="Muscle regions">{regions.map(r=><button key={r} type="button" className="btn btn-g btn-sm" aria-pressed={r===region} onClick={()=>changeRegion(r)}>{r}</button>)}</div>
 <div className="ma-picker ma-info"><label>Find muscle or action<input type="search" value={query} placeholder="e.g. psoas, flexion" onChange={e=>setQuery(e.target.value)}/></label><label>Choose muscle<select value={filtered.some(x=>x.id===id)?id:""} onChange={e=>{const selected=MUSCLE_ACTIONS.find(x=>x.id===e.target.value);if(selected)choose(selected);}}>{!filtered.some(x=>x.id===id)&&<option value="" disabled>{filtered.length?"Choose a matching muscle":"No matching muscles"}</option>}{filtered.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select></label></div><div className="ma-layout"><div className="ma-stage"><MuscleScene muscle={m} t={t} ghost={ghost} show={show}/><p className="ma-phase">{label}</p><div className="ma-legend"><span><i className="ma-dot" style={{background:C.gold}}/>Active muscle / origin</span><span><i className="ma-dot" style={{background:C.blue}}/>Movement / insertion</span><span><i className="ma-dot" style={{background:C.bone}}/>Bone / tendon</span></div>
 <div className="ma-controls"><button className="ma-play" type="button" onClick={()=>setPlaying(v=>!v)}>{playing?"Pause":"Play action"}</button><button type="button" onClick={()=>{setPlaying(false);setPhase(0);}}>Reset</button><label className="ma-check">Speed <select aria-label="Animation speed" value={speed} onChange={e=>setSpeed(Number(e.target.value))}><option value=".5">0.5×</option><option value="1">1×</option><option value="1.5">1.5×</option></select></label></div>
 <label className="ma-slider">Movement progress (illustrative) · {Math.round(t*100)}%<input type="range" min="0" max="100" value={Math.round(t*100)} onChange={e=>{setPlaying(false);setPhase(Number(e.target.value)/100);}}/></label>
 <div className="ma-controls"><label className="ma-check"><input type="checkbox" checked={ghost} onChange={e=>setGhost(e.target.checked)}/>Resting outline</label>{!["compress","breath","ribs"].includes(m.rig)&&<label className="ma-check"><input type="checkbox" checked={show} onChange={e=>setShow(e.target.checked)}/>Attachment markers</label>}</div></div>
 <div className="ma-info"><h3>{m.name}</h3><dl><div><dt>Action</dt><dd>{m.action}</dd></div><div><dt>Origin / proximal attachment</dt><dd>{m.origin}</dd></div><div><dt>Insertion / distal attachment</dt><dd>{m.insertion}</dd></div><div><dt>Why the movement happens</dt><dd>{m.why}</dd></div><div><dt>Opposing or coordinating muscle</dt><dd>{m.partner}</dd></div></dl></div></div>
 <p className="ma-note">These are original simplified movement diagrams, not a rigged cadaver or measured joint ranges. Attachment points are illustrative. The playback demonstrates a selected active shortening or coordinated action followed by a return; it does not imply that the same muscle actively produces the reverse movement. Muscles can also generate force without shortening (isometric) or while lengthening (eccentric).</p><div className="ma-source">{MUSCLE_SOURCES.map(([title,url])=><a key={url} href={url} target="_blank" rel="noreferrer">OpenStax · {title}</a>)}</div></section>;
}
