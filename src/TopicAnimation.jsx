import React,{useState,useEffect,useRef,useId} from "react";
import {TOPIC_ANIMATIONS} from "./topicAnimationData";
// Original vector art. All semantic colours come from ASCEND's existing tokens.
const G="var(--amber)", B="var(--live)", T="var(--text)", BG="var(--bg-2)", NEUTRAL="var(--text-3)";
function Glyph({name,x=0,y=0,size=74,active=false}){
 const c=active?G:B, base={stroke:c,strokeWidth:2.6,strokeLinecap:"round",strokeLinejoin:"round",fill:"none"};
 const fill={fill:c,fillOpacity:.16,stroke:c,strokeWidth:2.4};
 const circle=(x,y,r=4)=> <circle key={x+":"+y} cx={x} cy={y} r={r} fill={c}/>;
 let art;
 switch(name){
 case "heart":art=<><path {...fill} d="M48 23C31 5 8 21 12 42C17 61 48 84 48 84C48 84 80 63 85 43C89 22 66 7 48 23Z"/><path {...base} d="M48 23L48 72M20 43L76 43M32 20V7M63 18V6M10 61H29L37 49L46 68L55 57H82"/></>;break;
 case "lung":art=<><path {...fill} d="M43 23C30 16 16 27 8 50C-1 82 20 88 43 75Z M57 23C70 16 84 27 92 50C101 82 80 88 57 75Z"/><path {...base} d="M50 5V33L27 52M50 33L73 52M27 52L15 64M27 52L39 66M73 52L61 65M73 52L85 64"/><path d="M13 88Q50 76 87 88" stroke={G} strokeWidth="3" fill="none"/></>;break;
 case "cell":art=<><path {...fill} d="M50 9C78 5 94 27 90 54C87 77 72 91 45 91C19 92 7 74 8 50C5 25 26 11 50 9Z"/><ellipse cx="48" cy="49" rx="18" ry="23" fill={c} fillOpacity=".35" stroke={c} strokeWidth="2"/><circle cx="52" cy="47" r="8" fill={c} fillOpacity=".7"/>{[[24,30],[74,31],[25,66],[72,68],[38,76]].map(([x,y])=>circle(x,y,3))}</>;break;
 case "rbc":art=<><ellipse cx="50" cy="50" rx="38" ry="28" {...fill} strokeWidth="4"/><ellipse cx="50" cy="50" rx="20" ry="12" fill={BG} stroke={c} strokeWidth="2"/><path {...base} d="M19 42Q50 22 81 42M19 58Q50 78 81 58" opacity=".55"/></>;break;
 case "cluster":art=<>{[[32,31],[59,29],[73,52],[45,58],[20,58],[49,82]].map(([x,y])=><g key={x+":"+y}><circle cx={x} cy={y} r="14" {...fill}/><circle cx={x} cy={y} r="5" fill={c} opacity=".7"/></g>)}</>;break;
 case "bacteria":art=<>{[[25,23,30],[65,33,-22],[36,72,-35]].map(([x,y,r])=><g key={x} transform={`translate(${x} ${y}) rotate(${r})`}><rect x="-17" y="-9" width="34" height="18" rx="9" {...fill}/><path d="M-10 0Q0 -7 10 0M-17 0Q-31 5 -24 17" {...base}/><circle cx="6" cy="-2" r="2.5" fill={c}/></g>)}</>;break;
 case "spore":art=<><rect x="12" y="27" width="76" height="46" rx="23" {...fill}/><ellipse cx="64" cy="50" rx="19" ry="15" stroke={c} strokeWidth="3" fill={BG}/><ellipse cx="64" cy="50" rx="9" ry="7" fill={c} opacity=".5"/><path d="M19 46Q29 35 39 47T45 59" {...base}/></>;break;
 case "virus":art=<><path d="M50 9L70 21V42L50 54L30 42V21Z" {...fill}/><path {...base} d="M50 54V76M40 76H60M40 76L24 90M60 76L76 90M50 76V88M38 26L61 35M42 36L56 24"/></>;break;
 case "dna":art=<><path {...base} strokeWidth="4" d="M24 7C94 28 94 69 24 93M76 7C6 28 6 69 76 93"/>{[16,28,40,50,60,72,84].map((v,i)=><path key={v} d={`M${i===0||i===6?39:i===1||i===5?24:31} ${v}H${i===0||i===6?61:i===1||i===5?76:69}`} stroke={i%2?G:c} strokeWidth="2.4"/>)}</>;break;
 case "protein":art=<><path {...base} strokeWidth="7" d="M14 73C-1 41 42 22 38 48S65 87 82 53S49 14 27 17S3 37 14 44"/>{[[14,73],[38,48],[82,53],[27,17]].map(([x,y])=>circle(x,y,5))}</>;break;
 case "molecule":art=<><path {...base} strokeWidth="4" d="M14 60L34 48L52 64L75 48L90 62M34 48L33 21M52 64L52 86M75 48L74 21"/>{[[14,60],[34,48],[52,64],[75,48],[90,62],[33,21],[52,86],[74,21]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r={i%2?7:5} fill={BG} stroke={c} strokeWidth="3"/>)}</>;break;
 case "antibody":art=<>{[[30,28],[70,57]].map(([x,y])=><g key={x} transform={`translate(${x} ${y})`}><path stroke={c} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" fill="none" d="M0 24V0L-15 -15M0 0L15 -15"/><path d="M-15 -15L-21 -21M15 -15L21 -21" stroke={G} strokeWidth="5" strokeLinecap="round"/></g>)}</>;break;
 case "membrane":art=<><path d="M9 40H91M9 60H91" stroke={c} strokeWidth="2" opacity=".55"/>{Array.from({length:8},(_,i)=><g key={i} stroke={c} fill={BG}><circle cx={12+i*11} cy="36" r="5"/><circle cx={12+i*11} cy="64" r="5"/><path d={`M${10+i*11} 41v8M${14+i*11} 41v8M${10+i*11} 59v-8M${14+i*11} 59v-8`}/></g>)}<path d="M43 30Q50 21 57 30V70Q50 79 43 70Z" stroke={G} fill={BG} strokeWidth="3"/><path d="M50 13V87M44 80L50 87L56 80" stroke={G} fill="none" strokeWidth="2.8"/></>;break;
 case "receptor":art=<><path d="M8 50H92M8 67H92" stroke={B} strokeWidth="3"/><path {...base} d="M37 82V48Q37 35 46 33V22M63 82V48Q63 35 54 33V22"/><path d="M43 10L57 10L64 24L50 31L36 24Z" fill={G} fillOpacity=".7"/><path {...base} d="M50 76V90"/></>;break;
 case "vessel":art=<><path d="M5 22Q48 37 95 22V78Q48 63 5 78Z" {...fill}/><path d="M5 32Q48 47 95 32M5 68Q48 53 95 68" stroke={c} strokeWidth="2" fill="none"/>{[20,44,69].map(i=><ellipse key={i} cx={i} cy="50" rx="10" ry="6" fill={G} fillOpacity=".55" stroke={G}/>)}</>;break;
 case "muscle":art=<><path {...fill} d="M7 50Q24 13 55 18Q80 20 93 50Q80 81 55 82Q24 87 7 50Z"/>{[31,42,53,64,75].map(x=><path key={x} d={`M${x-12} 28L${x+12} 72`} stroke={c} strokeWidth="3" opacity=".7"/>)}<path d="M1 50H11M89 50H99" stroke={G} strokeWidth="5"/></>;break;
 case "tissue":art=<>{[15,39,63,87].flatMap((x,i)=>[25,50,75].map((y,j)=><g key={i+":"+j}><rect x={x-10} y={y-10} width="20" height="20" rx="6" {...fill}/><circle cx={x} cy={y} r="4" fill={c}/></g>))}</>;break;
 case "bone":art=<><path {...fill} strokeWidth="4" d="M23 13C7 2 2 22 15 30L30 42L70 75C64 91 86 101 90 84C103 75 93 58 78 65L40 30C45 14 28 2 23 13Z"/><path {...base} d="M31 31L77 72"/></>;break;
 case "mitochondria":art=<><ellipse cx="50" cy="50" rx="43" ry="28" {...fill}/><path {...base} d="M12 50Q23 26 32 50T53 50T74 50T88 50M18 63Q30 41 41 62T62 62T83 62"/></>;break;
 case "liver":art=<><path {...fill} d="M8 18Q60 3 90 31L86 57Q65 76 12 72Q2 48 8 18Z"/><path {...base} d="M49 20Q47 48 62 65M62 65V85M62 65L78 51"/><ellipse cx="64" cy="75" rx="9" ry="16" stroke={G} fill={G} fillOpacity=".25"/></>;break;
 case "gland":art=<><path {...fill} d="M18 22Q34 8 48 24Q66 5 82 24Q90 45 71 54Q83 76 61 81Q43 99 30 79Q7 73 18 50Q3 36 18 22Z"/><path {...base} d="M50 27V87M50 49L27 33M50 62L75 39M50 72L33 71"/><circle cx="50" cy="90" r="5" fill={G}/></>;break;
 case "nephron":art=<><ellipse cx="26" cy="25" rx="20" ry="19" {...fill}/><path {...base} d="M15 20Q17 7 30 20T25 37T15 20M46 25Q62 3 68 25T57 47V82Q57 94 69 94T81 82V43Q81 25 91 25V94"/><path d="M3 26H10M26 4V0" stroke={G} strokeWidth="4"/></>;break;
 case "tube":art=<><path {...fill} d="M30 10H70L67 78Q50 94 33 78Z"/><path d="M33 55Q50 60 67 55L66 77Q50 87 34 77Z" fill={c} opacity=".38"/><path {...base} d="M25 10H75M37 20V47"/></>;break;
 case "column":art=<><rect x="34" y="7" width="32" height="86" rx="5" {...fill}/><path d="M36 10H64V43H36Z" fill={G} opacity=".8"/><path d="M36 43H64V48H36Z" fill={T}/><path d="M36 48H64V90H36Z" fill={c} opacity=".75"/>{[20,39,58,77,90].map(y=><path d={`M70 ${y}H80`} key={y} stroke={c} strokeWidth="2"/>)}</>;break;
 case "lipoprotein":art=<><circle cx="50" cy="50" r="36" {...fill}/><circle cx="50" cy="50" r="26" stroke={G} strokeDasharray="5 4" strokeWidth="3" fill={G} fillOpacity=".14"/>{Array.from({length:12},(_,i)=>{const a=i*Math.PI/6;return circle(50+35*Math.cos(a),50+35*Math.sin(a),3.5);})}<path {...base} d="M39 51L48 42L59 52L68 43"/></>;break;
 case "plate":art=<><ellipse cx="50" cy="54" rx="42" ry="30" {...fill}/><ellipse cx="50" cy="48" rx="39" ry="24" {...base}/>{[[25,42],[40,37],[71,49],[31,60],[60,34],[55,59],[77,56],[43,51]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r={i%3===0?4:2.5} fill={i%2?G:c}/>)}</>;break;
 case "slide":art=<><rect x="10" y="30" width="80" height="40" rx="5" {...fill}/><path d="M18 35H37V65H18Z" fill={c} opacity=".35"/><path d="M42 38Q62 35 84 50Q68 66 42 62Z" fill={G} opacity=".45"/><circle cx="63" cy="51" r="8" stroke={c} fill="none" strokeDasharray="3 2"/></>;break;
 case "microscope":art=<><path {...base} strokeWidth="7" d="M70 30Q90 61 67 79H29M31 81H80M58 20L37 45M33 54H69M49 65H60"/><rect x="48" y="8" width="22" height="22" rx="4" transform="rotate(42 59 19)" {...fill}/><path stroke={G} strokeWidth="4" d="M37 46L31 52M18 58H54" strokeLinecap="round"/></>;break;
 case "instrument":case "centrifuge":art=<><rect x="10" y="21" width="80" height="60" rx="12" {...fill}/><rect x="18" y="28" width="64" height="25" rx="4" fill={BG} stroke={c}/>{name==="centrifuge"?<><circle cx="50" cy="41" r="10" {...base}/><path {...base} d="M40 41H60M50 31V51"/></>:<path d="M23 44L34 44L39 34L46 47L54 39H75" {...base}/>}<circle cx="26" cy="67" r="5" fill={G}/><circle cx="44" cy="67" r="5" fill={c}/><path {...base} d="M65 67H80"/></>;break;
 case "grid":art=<><rect x="17" y="17" width="66" height="66" {...fill}/>{[30,43,56,69].map(v=><g key={v}><path d={`M${v} 17V83M17 ${v}H83`} stroke={c} opacity=".7"/></g>)}{[[24,24],[37,50],[63,63],[76,37]].map(([x,y])=>circle(x,y,4))}</>;break;
 case "graph":art=<><path {...base} d="M14 9V86H92M14 69H17M14 51H17M14 33H17M30 86V82M48 86V82M66 86V82M84 86V82"/><path d="M20 77Q34 72 42 49T63 28T89 24" stroke={G} strokeWidth="4" fill="none" strokeLinecap="round"/>{[[20,77],[42,49],[63,28],[89,24]].map(([x,y])=>circle(x,y,3.5))}</>;break;
 case "wave":art=<><path {...base} d="M9 51H91M9 23H91M9 79H91" opacity=".35"/><path d="M6 52H22L30 39L36 64L45 15L55 83L63 40L72 52H94" stroke={G} fill="none" strokeWidth="3.5" strokeLinecap="round"/></>;break;
 case "cuff":art=<><rect x="9" y="25" width="62" height="35" rx="11" {...fill}/><path {...base} d="M17 42H65M71 43Q93 44 84 72"/><circle cx="84" cy="80" r="13" fill={BG} stroke={c} strokeWidth="3"/><path d="M84 80L92 73" stroke={G} strokeWidth="3"/></>;break;
 case "strip":art=<><rect x="42" y="9" width="16" height="82" rx="4" {...fill}/>{[20,33,46,59,72].map((y,i)=><rect key={i} x="44" y={y} width="12" height="9" rx="2" fill={i%2?G:c} opacity={.45+i*.1}/>)}</>;break;
 case "light":art=<><path {...fill} d="M50 10C18 10 15 45 31 60L37 73H63L69 60C85 45 82 10 50 10Z"/><path {...base} d="M39 80H61M44 88H56M10 12L21 22M80 22L90 12M6 42H18M82 42H94"/><path d="M41 39L50 52L59 39" stroke={G} strokeWidth="3" fill="none"/></>;break;
 case "eye":art=<><path {...fill} d="M6 50Q50 10 94 50Q50 90 6 50Z"/><circle cx="50" cy="50" r="16" stroke={c} strokeWidth="3" fill={BG}/><circle cx="50" cy="50" r="7" fill={c}/></>;break;
 case "clipboard":art=<><rect x="20" y="18" width="60" height="72" rx="8" {...fill}/><rect x="35" y="9" width="30" height="17" rx="4" fill={BG} stroke={c} strokeWidth="2.5"/>{[40,56,72].map(y=><g key={y}><path d={`M29 ${y}l4 4l7 -8`} stroke={G} fill="none" strokeWidth="3"/><path d={`M45 ${y}H70`} stroke={c} strokeWidth="2.5"/></g>)}</>;break;
 default:art=<><circle cx="50" cy="50" r="30" {...fill}/><path {...base} d="M33 50H67M50 33V67"/></>;
 }
 return <g transform={`translate(${x} ${y}) scale(${size/100})`} aria-hidden="true">{art}</g>;
}
export function diagramLayout(layout){
 const flow=[[120,78],[400,78],[400,220],[120,220]], cycle=[[260,63],[440,150],[260,238],[80,150]], branch=[[86,150],[324,50],[324,150],[324,250]], layers=[[95,45],[95,119],[95,193],[95,267]];
 const fork=[[75,150],[230,150],[418,65],[418,235]],merge=[[75,70],[236,70],[236,230],[430,150]];
 const pts=layout==="cycle"?cycle:layout==="branch"?branch:layout==="layers"?layers:layout==="fork"?fork:layout==="merge"?merge:flow;
 const edges=layout==="compare"?[]:layout==="fork"?[[0,1],[1,2],[1,3]]:layout==="merge"?[[0,1],[1,3],[2,3]]:layout==="branch"?[[0,1],[0,2],[0,3]]:layout==="cycle"?[[0,1],[1,2],[2,3],[3,0]]:[[0,1],[1,2],[2,3]];
 return {pts,edges};
}
const wrapLabel=(s,max=24)=>{let result=[],line="";for(const word of s.split(" ")){if(line&&line.length+word.length>max){result.push(line);line=word;}else line+=(line?" ":"")+word;}if(line)result.push(line);return result;};
function linkPath(a,b,layout){const [x,y]=a,[u,v]=b;if(layout==="layers")return `M 95 ${y+30} V ${v-30}`;if(layout==="branch")return `M ${x+48} ${y} C 250 ${y}, 250 ${v}, ${u-50} ${v}`;const dx=u-x,dy=v-y,len=Math.hypot(dx,dy)||1,ax=x+dx/len*52,ay=y+dy/len*38,bx=u-dx/len*52,by=v-dy/len*38;return `M ${ax} ${ay} L ${bx} ${by}`;}
function SequenceScene({data,step,playing,select,motion}){
 const {pts,edges}=diagramLayout(data.layout),id=useId().replace(/:/g,""),marker="arrow"+id,selected=step;
 const activeEdges=edges.filter(([from,to])=>data.layout==="branch"?selected===from||selected===to:selected===from);
 return <svg className="ta-scene" viewBox="0 0 520 330" role="group" aria-label={data.title+" diagram"}>
  <defs><marker id={marker} markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto" markerUnits="strokeWidth"><path d="M0 0L6 3.5L0 7Z" fill={B}/></marker></defs>
  {data.layout==="layers"&&data.stages.map((s,i)=><rect key={s.label} x="143" y={pts[i][1]-30} width="360" height="60" rx="8" fill={i===step?G:B} fillOpacity={i===step?.15:.07} stroke={i===step?G:B} strokeOpacity={i===step?.85:.35}/>)}
  {data.layout==="cycle"&&<text x="260" y="157" fill={NEUTRAL} textAnchor="middle" fontSize="11" fontWeight="700">CYCLE</text>}
  {edges.map(([i,j])=>{const d=linkPath(pts[i],pts[j],data.layout),active=activeEdges.some(([a,b])=>a===i&&b===j);return <g key={i+":"+j}><path d={d} stroke={active?G:B} strokeWidth={active?3:1.7} fill="none" opacity={active?1:.38} markerEnd={`url(#${marker})`}/>{active&&playing&&motion&&<circle r="4.5" fill={G} stroke={BG} strokeWidth="1.5"><animateMotion dur="1.8s" path={d} repeatCount="indefinite"/></circle>}</g>})}
  {data.stages.map((item,i)=>{
   const [x,y]=pts[i],current=i===selected,layer=data.layout==="layers",nodeX=layer?x:x,nodeY=y;
   const sideLabel=data.layout==="branch"&&i>0;const label=wrapLabel(item.label,sideLabel?18:24);
   return <g key={i} role="button" tabIndex={0} aria-label={item.label} aria-pressed={current} onClick={()=>select(i)} onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();select(i)}}} className="ta-svg-node">
    {current&&playing&&motion&&<circle cx={nodeX} cy={nodeY} r={layer?26:40} fill="none" stroke={G} strokeWidth="2" className="ta-pulse"/>}
    <rect x={nodeX-(layer?32:46)} y={nodeY-(layer?30:39)} width={layer?64:92} height={layer?60:78} rx={layer?14:19} fill={BG} stroke={current?G:B} strokeWidth={current?2.8:1.6} strokeOpacity={current?1:.62}/>
    <Glyph name={item.symbol} x={nodeX-(layer?24:32)} y={nodeY-(layer?25:33)} size={layer?48:64} active={current}/>
    {!layer&&<g><rect x={x-44} y={y+18} width="17" height="17" rx="8.5" fill={current?G:B}/><text x={x-35.5} y={y+27} fontSize="10" textAnchor="middle" dominantBaseline="middle" fill="var(--bg)" fontWeight="900">{i+1}</text></g>}
    <text x={layer?159:sideLabel?x+56:x} y={layer||sideLabel?y-(label.length-1)*7:y+53} textAnchor={layer||sideLabel?"start":"middle"} fontSize={layer?14:12} fill={T} fontWeight={current?800:600}>{label.map((line,k)=><tspan key={k} x={layer?159:sideLabel?x+56:x} dy={k?14:0}>{line}</tspan>)}</text>
   </g>
  })}
 </svg>;
}
function useMotion(){
 const [reduce,setReduce]=useState(()=>typeof window!=="undefined"&&!!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
 useEffect(()=>{const q=window.matchMedia?.("(prefers-reduced-motion: reduce)");if(!q)return;const listen=e=>setReduce(e.matches);q.addEventListener?.("change",listen);return()=>q.removeEventListener?.("change",listen)},[]);return !reduce;
}
function usePlayer(id,count){
 const [step,setStep]=useState(0),[playing,setPlaying]=useState(false),[speed,setSpeed]=useState(1),[visible,setVisible]=useState(true),root=useRef(null),motion=useMotion();
 useEffect(()=>{setStep(0);setPlaying(false);},[id]);
 useEffect(()=>{if(!root.current||typeof IntersectionObserver==="undefined")return;const observer=new IntersectionObserver(e=>{setVisible(e[0].isIntersecting);if(!e[0].isIntersecting)setPlaying(false)});observer.observe(root.current);return()=>observer.disconnect();},[id]);
 useEffect(()=>{const pause=()=>{if(document.hidden)setPlaying(false)};document.addEventListener("visibilitychange",pause);return()=>document.removeEventListener("visibilitychange",pause)},[]);
 useEffect(()=>{if(!motion)setPlaying(false)},[motion]);
 useEffect(()=>{if(!playing||!visible||!motion)return;const timer=setTimeout(()=>{if(step>=count-1)setPlaying(false);else setStep(v=>v+1)},5200/speed);return()=>clearTimeout(timer);},[step,playing,visible,motion,count,speed]);
 const seek=i=>{setPlaying(false);setStep(Math.max(0,Math.min(count-1,i)))};
 return {step:Math.min(step,count-1),playing,speed,setSpeed,seek,root,motion,play:()=>{if(playing)setPlaying(false);else{if(step===count-1)setStep(0);setPlaying(true)}}};
}
function PlayerControls({p,count}){
 return <div className="ta-controls"><button type="button" className="btn btn-g btn-sm" onClick={()=>p.seek(p.step-1)} disabled={p.step===0}>Previous</button>{p.motion&&<button type="button" className="btn btn-a btn-sm" onClick={p.play}>{p.playing?"Pause":p.step===count-1?"Replay":"Play"}</button>}<button type="button" className="btn btn-g btn-sm" disabled={p.step===count-1} onClick={()=>p.seek(p.step+1)}>Next</button><button type="button" className="btn btn-g btn-sm" onClick={()=>p.seek(0)}>Reset</button>{p.motion&&<label>Speed <select value={p.speed} onChange={e=>p.setSpeed(+e.target.value)}><option value={.75}>0.75×</option><option value={1}>1×</option><option value={1.5}>1.5×</option></select></label>}</div>;
}
export default function TopicAnimation({data,id}){
 const p=usePlayer(id,data.stages.length),current=data.stages[p.step];
 return <section className="card ta-card" ref={p.root} aria-label={data.title+" interactive animation"}><header className="ta-heading"><div><h3>{data.title}</h3><span>Interactive illustrated mechanism</span></div><span className="ta-count">{p.step+1}/{data.stages.length}</span></header>
 <SequenceScene data={data} step={p.step} playing={p.playing} motion={p.motion} select={p.seek}/>
 <div className="ta-step-grid" role="group" aria-label="Select animation stage">{data.stages.map((s,i)=><button key={i} type="button" aria-pressed={p.step===i} onClick={()=>p.seek(i)}><span>{i+1}</span>{s.label}</button>)}</div>
 <div className="ta-explain" aria-live="polite"><h4>{current.label}</h4><p>{current.explain}</p></div><PlayerControls p={p} count={data.stages.length}/><p className="ta-note">Conceptual educational illustration; not a quantitative or clinical procedure simulation.</p></section>;
}
export function InlineAtlasAnimation({diagram,app,courseId,topicId}){
 const count=Math.max(1,diagram.narration?.length||diagram.stepFocus?.length||1),p=usePlayer(diagram.id,count),[selected,setSelected]=useState(null);
 const label=diagram.labels?.find(l=>l.id===selected),svgRef=useRef(null);
 const vb=String(diagram.viewBox||"0 0 900 520").trim().split(/\s+/).map(Number);
 const ratio=vb[2]>0&&vb[3]>0?vb[2]/vb[3]:900/520;
 useEffect(()=>{const svg=svgRef.current?.querySelector("svg");if(!svg)return;if(p.playing&&p.motion)svg.unpauseAnimations?.();else svg.pauseAnimations?.();},[p.playing,p.motion,p.step,diagram.id]);
 useEffect(()=>setSelected(null),[diagram.id]);
 const chooseLabel=id=>{const key=typeof id==="string"?id:id?.id;setSelected(key||null);const i=diagram.stepFocus?.findIndex(list=>Array.isArray(list)&&list.includes(key));if(i>=0)p.seek(i);};
 const open=()=>app.go("atlas",{courseId,topicId,atlasMode:"detailed"});
 return <section ref={p.root} className="card ta-card ta-atlas" aria-label={diagram.title+" interactive illustration"}><header className="ta-heading"><div><h3>{diagram.title}</h3><span>Original ASCEND Atlas · interactive</span></div><span className="ta-count">{p.step+1}/{count}</span></header>
 <div className={"ta-atlas-image"+(p.playing&&p.motion?" ta-playing":"")}><div ref={svgRef} className="ta-atlas-stage" style={{aspectRatio:ratio}}>{diagram.render({onLabelClick:chooseLabel,activeLabelId:selected,activeStep:p.step,onOpenDrill:open,preview:false})}</div></div>
 {diagram.narration?.[p.step]&&<p className="ta-explain" aria-live="polite">{diagram.narration[p.step]}</p>}
 {label&&<div className="ta-explain"><strong>{label.name}</strong><p>{label.desc}</p></div>}
 {diagram.labels?.length>0&&<label className="ta-label">Explore label<select value={selected||""} onChange={e=>chooseLabel(e.target.value)}><option value="">Select a structure</option>{diagram.labels.map(l=><option key={l.id} value={l.id}>{l.name}</option>)}</select></label>}
 <PlayerControls p={p} count={count}/><button className="btn btn-g btn-sm" type="button" onClick={open}>Open full Atlas</button></section>;
}
export function TopicAnimationLibrary({app,courses,topics}){
 const all=Object.keys(TOPIC_ANIMATIONS),[scope,setScope]=useState(()=>all.some(k=>k.startsWith(app.courseId+":"))?app.courseId:"all"),[query,setQuery]=useState(""),[selected,setSelected]=useState(()=>all.includes(app.courseId+":"+app.topicId)?app.courseId+":"+app.topicId:null);
 const titles=key=>{const [cid,i]=key.split(":");return topics[cid]?.[+i]||TOPIC_ANIMATIONS[key].title};
 const filtered=all.filter(k=>(scope==="all"||k.startsWith(scope+":"))&&((titles(k)+" "+TOPIC_ANIMATIONS[k].title).toLowerCase().includes(query.toLowerCase())));
 const key=filtered.includes(selected)?selected:filtered[0],data=key?TOPIC_ANIMATIONS[key]:null;
 return <section className="ta-library"><div className="ta-controls"><label>Course<select value={scope} onChange={e=>{setScope(e.target.value);setSelected(null)}}><option value="all">All courses</option>{courses.filter(c=>all.some(k=>k.startsWith(c.id+":"))).map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label><label>Search<input type="search" value={query} onChange={e=>{setQuery(e.target.value);setSelected(null)}} placeholder="Find an animation"/></label></div>{filtered.length?<label className="ta-label">Topic<select value={key} onChange={e=>setSelected(e.target.value)}>{filtered.map(k=><option key={k} value={k}>{titles(k)} — {TOPIC_ANIMATIONS[k].title}</option>)}</select></label>:<p>No matching animation.</p>}{data&&<><TopicAnimation key={key} id={key} data={data}/><button type="button" className="btn btn-g" onClick={()=>{const [courseId,i]=key.split(":");app.go("topic",{courseId,topicId:+i})}}>Open lesson</button></>}</section>;
}
