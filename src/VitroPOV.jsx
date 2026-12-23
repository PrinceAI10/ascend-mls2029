import React,{useEffect,useId,useRef,useState} from "react";
import {Instrument,SampleRack,TOOL_NAMES} from "./VitroScene";
const G="var(--amber)",B="var(--live)",white="#F4F6FA",steel="#A4B0BE",ash="#C3CCD6",dark="#33475C",navy="#0B2343";
const veins=[
 {id:"cephalic",label:"Cephalic vein",d:"M285 207C338 205 383 214 420 224S481 246 528 267S657 322 750 346",x:270,y:188},
 {id:"basilic",label:"Basilic vein",d:"M285 267C343 257 386 251 430 254S493 272 540 300S651 347 749 377",x:529,y:159},
 {id:"median",label:"Median cubital vein",d:"M417 223Q442 242 478 269",x:335,y:326}
];
function useReach(command){
 const [reach,setReach]=useState(0),frame=useRef(0);
 useEffect(()=>{if(!command){setReach(0);return;}if(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches){setReach(1);return;}let start;const tick=now=>{if(start===undefined)start=now;let t=Math.min(1,(now-start)/1000);setReach(t<.45?Math.sin(t/.45*Math.PI/2):t<.8?1:1-(t-.8)*3.5);if(t<1)frame.current=requestAnimationFrame(tick);};frame.current=requestAnimationFrame(tick);return()=>cancelAnimationFrame(frame.current);},[command]);
 return reach;
}
export function LabGate({open=false,exit=false}){
 const id=useId().replace(/:/g,"");return <svg className="vt-pov-scene" viewBox="0 0 1000 520" role="img" aria-label={exit?"Virtual laboratory exit":"Virtual laboratory entrance"}>
 <defs><linearGradient id={id+"wall"} x1="0" y1="0" x2="0" y2="1"><stop stopColor={white}/><stop offset="1" stopColor={ash}/></linearGradient></defs>
 <rect width="1000" height="520" fill={`url(#${id}wall)`}/><path d="M0 400H1000V520H0Z" fill="#8998A9"/><path d="M0 520L374 400M240 520L458 400M760 520L550 400M1000 520L630 400M0 458H1000" fill="none" stroke={white} opacity=".55"/>
 <rect x="266" y="74" width="468" height="345" rx="12" fill={dark}/><rect x="284" y="90" width="432" height="313" fill={navy}/><rect x="311" y="123" width="378" height="248" rx="4" fill={ash}/><path d="M311 275H689V371H311Z" fill={white}/><path d="M333 282H453V355H333Z M548 282H664V355H548Z" fill={steel} stroke={dark}/><rect x="295" y="98" width="410" height="300" fill={navy} opacity=".1"/>
 <g className={open?"vt-door-left vt-door-open":"vt-door-left"}><rect x="283" y="90" width="217" height="313" rx="4" fill={steel} stroke={dark} strokeWidth="3"/><rect x="306" y="113" width="169" height="180" rx="4" fill="#DCE7F1" stroke={dark}/><path d="M312 280L465 121" stroke={white} strokeWidth="8" opacity=".7"/><path d="M466 320v30" stroke={dark} strokeWidth="7" strokeLinecap="round"/></g>
 <g className={open?"vt-door-right vt-door-open":"vt-door-right"}><rect x="500" y="90" width="217" height="313" rx="4" fill={steel} stroke={dark} strokeWidth="3"/><rect x="524" y="113" width="169" height="180" rx="4" fill="#DCE7F1" stroke={dark}/><path d="M530 280L683 121" stroke={white} strokeWidth="8" opacity=".7"/><path d="M534 320v30" stroke={dark} strokeWidth="7" strokeLinecap="round"/></g>
 <rect x="310" y="26" width="380" height="35" rx="6" fill={navy}/><text x="500" y="49" textAnchor="middle" fontSize="17" fontWeight="800" letterSpacing="3" fill={G}>VITRO · {exit?"EXIT":"CLINICAL LAB"}</text>
 <rect x="760" y="161" width="111" height="76" rx="7" fill={white} stroke={dark}/><circle cx="782" cy="181" r="7" fill={open?B:G}/><text x="801" y="184" fontSize="12" fill={dark} fontWeight="700">{open?"OPEN":"READY"}</text><path d="M778 199h76M778 214h50" stroke={steel} strokeWidth="3"/>
 <rect x="107" y="190" width="97" height="44" rx="6" fill={white} stroke={steel}/><text x="155" y="217" textAnchor="middle" fontSize="11" fill={dark} fontWeight="700">{exit?"EXIT AREA":"PPE CHECK"}</text>
 </svg>;
}
function GlovedHand({x,y,angle=0,gloved=true,skin="#6B4226"}){
 const hand=gloved?B:skin;
 return <g transform={`translate(${x} ${y}) rotate(${angle})`}>
   <path d="M-30 86L-34 38Q-38 13-24 4L-19 -32Q-17 -42 -10 -37L-7 -4L-2 -50Q0 -59 8 -55L12 -8L17 -48Q20 -56 27 -50L28 -1L34 -32Q38 -38 44 -32L41 5Q60 21 45 41L32 87Z" fill={hand} stroke={dark} strokeWidth="2.5" strokeLinejoin="round"/>
   <path d="M-24 8L-14 19M-8 -1L-4 16M12 -1L14 16M29 2L29 20M-19 42Q8 53 33 42" fill="none" stroke={dark} strokeOpacity=".45" strokeWidth="2" strokeLinecap="round"/>
   <path d="M-37 77L36 77L55 178H-60Z" fill={white} stroke={dark} strokeWidth="2.5"/><path d="M-38 88L39 88" stroke={steel} strokeWidth="5"/>
 </g>;
}
function TrainingArm({active,phase,showVeins,selected}){
 return <g>
  <path d="M219 191Q230 156 281 157L414 184Q456 187 483 166L530 136Q563 117 589 147L652 215Q670 237 701 250L801 306Q823 318 845 313L865 310Q876 310 879 317L869 325L904 328Q915 331 912 339L882 344L920 350Q931 355 924 363L884 362L918 372Q925 376 921 384L878 379L905 390Q911 398 902 402L854 391Q822 392 809 389L773 399L650 357Q599 345 566 323L504 283Q467 266 434 278L293 298Q248 302 219 269Q198 237 219 191Z" fill="#BF875D" stroke={dark} strokeWidth="2.8"/>
  <path d="M419 184Q462 226 434 278M493 172Q507 221 504 283" fill="none" stroke="#6B4226" opacity=".35" strokeWidth="3"/>
  <ellipse cx="463" cy="244" rx="86" ry="79" fill={white} opacity=".13" stroke={dark} strokeDasharray="7 6"/>
  <rect x="352" y="83" width="282" height="28" rx="7" fill={white} stroke={steel}/><text x="493" y="102" fontSize="13" fontWeight="800" fill={dark} textAnchor="middle">CUBITAL FOSSA · TRAINING ARM</text>
  {showVeins&&veins.map(v=><path key={v.id} d={v.d} stroke={selected===v.id?G:B} strokeWidth={selected===v.id?8:5} strokeLinecap="round" fill="none" strokeOpacity=".82"/>)}
  {showVeins&&<><path d="M342 198L355 209M568 169L534 290M422 316L449 248" stroke={dark} strokeWidth="1.6" strokeDasharray="4 3" fill="none"/>{veins.map(v=><g key={v.id}><rect x={v.x-6} y={v.y-18} width={v.id==="median"?150:112} height="24" rx="6" fill={white} opacity=".92"/><text x={v.x} y={v.y-2} fill={dark} fontSize="12" fontWeight="700">{v.label}</text></g>)}</>}
  <g transform={`translate(${active?0:35} ${active?-8:18})`} style={{transition:"transform .45s ease"}}><rect x="756" y="177" width="28" height="94" rx="10" fill={white} stroke={dark} strokeWidth="2"/><path d="M762 237H778V260Q770 269 762 260Z" fill={active?"#8C3744":steel} opacity=".8"/><rect x="753" y="171" width="34" height="13" rx="4" fill={G} stroke={dark}/><rect x="761" y="197" width="18" height="17" rx="2" fill={white} stroke={steel}/>{active&&phase>=1&&<text x="771" y="290" textAnchor="middle" fill={dark} fontSize="11" fontWeight="700">VIRTUAL SAMPLE</text>}</g>
  <rect x="100" y="320" width="179" height="85" rx="8" fill={white} stroke={dark}/><path d="M120 342H254M120 357H235M120 372H216" stroke={steel} strokeWidth="3"/><text x="120" y="394" fill={dark} fontSize="11">FICTIONAL REQUEST</text>
 </g>;
}
export default function VitroPOV({tool,gear,avatar,command,action,active,report,variant,phase,evidence}){
 const id=useId().replace(/:/g,""),reach=useReach(command),[showVeins,setShowVeins]=useState(true),[selected,setSelected]=useState("median");
 const armCase=variant==="hemp:6"||variant==="bc2p:1",target=armCase?(action==="report"?[230,350]:action==="inspect"?[460,276]:[760,240]):action==="report"?[365,382]:action==="inspect"?[248,327]:[620,310];
 const handX=790+(target[0]-790)*reach,handY=450+(target[1]-450)*reach;
 return <><svg className="vt-pov-scene" viewBox="0 0 1000 560" role="img" aria-label={armCase?"First-person schematic venous collection training model":`First-person virtual ${TOOL_NAMES[tool]||"laboratory"} bench`}>
 <defs><linearGradient id={id+"room"} x1="0" y1="0" x2="0" y2="1"><stop stopColor={white}/><stop offset="1" stopColor={ash}/></linearGradient><linearGradient id={id+"desk"} x1="0" y1="0" x2="0" y2="1"><stop stopColor={steel}/><stop offset="1" stopColor={white}/></linearGradient></defs>
 <rect width="1000" height="560" fill={`url(#${id}room)`}/><rect x="35" y="26" width="306" height="150" rx="8" fill={dark}/><rect x="43" y="34" width="290" height="134" rx="4" fill="#DCE7F1"/><path d="M188 34V168M43 101H333" stroke={steel} strokeWidth="5"/><path d="M52 156L174 44M205 156L324 44" stroke={white} strokeWidth="7" opacity=".85"/>
 <rect x="660" y="27" width="305" height="125" rx="5" fill={dark}/>{[674,770,866].map(x=><g key={x}><rect x={x} y="38" width="87" height="103" rx="4" fill={white} stroke={steel}/><path d={`M${x+9} 117v13`} stroke={dark} strokeWidth="4" strokeLinecap="round"/></g>)}
 <rect x="388" y="23" width="230" height="31" rx="6" fill={navy}/><text x="503" y="44" textAnchor="middle" fontSize="14" letterSpacing="2" fontWeight="800" fill={G}>ASCEND · VITRO</text>
 <path d="M0 466L164 218H836L1000 466V560H0Z" fill={`url(#${id}desk)`} stroke={dark} strokeWidth="2"/><path d="M0 464H1000V481H0Z" fill={dark}/><path d="M29 499H971V560H29Z" fill={steel}/>
 {armCase?<TrainingArm active={(active&&action==="operate")||report} phase={phase} showVeins={showVeins} selected={selected}/>:<><g transform="translate(-721 -145) scale(2.02)"><Instrument tool={tool} active={active&&action==="operate"||report} report={report} variant={variant} phase={phase}/></g><g transform="translate(-695 -124) scale(2.08)"><SampleRack active={active&&action==="inspect"}/></g><g transform="translate(105 337) rotate(-5)"><rect width="180" height="93" rx="8" fill={white} stroke={dark} strokeWidth="2"/><path d="M16 24H162M16 41H152M16 58H139" stroke={steel} strokeWidth="3"/><text x="16" y="80" fontSize="11" fill={dark}>REQUEST / OBSERVATION</text></g></>}
 <GlovedHand x={138} y={449} angle={-32} gloved={gear.gloves} skin={avatar==="female"?"#C68642":"#6B4226"}/>
 <GlovedHand x={handX} y={handY} angle={action==="report"?25:action==="inspect"?-26:10} gloved={gear.gloves} skin={avatar==="female"?"#C68642":"#6B4226"}/>
 <rect x="25" y="17" width="143" height="23" rx="7" fill={navy}/><text x="96" y="32" textAnchor="middle" fill={white} fontSize="11" fontWeight="700">FIRST-PERSON VIEW</text>
 <rect x="348" y="512" width="304" height="29" rx="7" fill={navy} opacity=".9"/><text x="500" y="532" textAnchor="middle" fill={G} fontSize="13" fontWeight="700">{armCase?"VIRTUAL ANATOMY TRAINER":TOOL_NAMES[tool]||"LAB BENCH"}</text>
 </svg>
 {armCase&&<div className="vt-vein-controls"><button type="button" className="btn btn-g btn-sm" aria-pressed={showVeins} onClick={()=>setShowVeins(v=>!v)}>{showVeins?"Hide vein overlay":"Show vein overlay"}</button>{showVeins&&veins.map(v=><button type="button" className="btn btn-g btn-sm" key={v.id} aria-pressed={selected===v.id} onClick={()=>setSelected(v.id)}>{v.label}</button>)}<p className="vt-note">Schematic superficial vein anatomy; individuals vary. The model illustrates sample collection concepts, not needle insertion technique. Actual collection requires supervised training.</p></div>}
 {evidence&&<span className="vt-pov-sr" aria-live="polite">{evidence}</span>}
 </>;
}
