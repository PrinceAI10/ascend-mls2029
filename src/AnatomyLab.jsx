import {muscleActionForName} from "./muscleActionData";
import React,{useState,useEffect,useRef} from "react";

// Each mesh is a decimated, registered BodyParts3D surface; names and
// anatomical sides are taken from the source's FMA index, not guessed.
const pair=(right,left,name,group,detail)=>[{id:right,name:"Right "+name,group,detail},{id:left,name:"Left "+name,group,detail}];
const single=(id,name,group,detail)=>({id,name,group,detail});
export const PARTS=[
 ...pair("FMA13336","FMA13337","external oblique","superficial","Superficial flat muscle; fibres descend medially from ribs 5–12. Its aponeurosis contributes to the anterior rectus sheath and its lower edge forms the inguinal ligament. Compresses abdominal contents and rotates the trunk to the opposite side."),
 ...pair("FMA13377","FMA13378","rectus abdominis","rectus","Vertical muscle between pubis and xiphoid process/costal cartilages 5–7. Flexes the trunk and compresses abdominal contents. Lies inside the rectus sheath; the linea alba separates the sides."),
 ...pair("FMA13892","FMA13893","internal oblique","middle","Deep to the external oblique; fibres generally ascend medially. Arises from thoracolumbar fascia, iliac crest and lateral inguinal ligament. Compresses abdominal contents and rotates the trunk toward the same side."),
 ...pair("FMA22344","FMA22345","transversus abdominis","deep","Deepest flat anterolateral muscle; fibres run predominantly transversely. Its aponeurosis contributes to the rectus sheath. Compresses abdominal contents and supports the abdominal wall."),
 ...pair("FMA22342","FMA22343","psoas major","posterior","Lies beside the lumbar vertebral bodies. Arises from T12–L5 vertebral region and lumbar transverse processes; joins iliacus at the lesser trochanter of the femur. Flexes the hip; supplied by anterior rami of lumbar nerves, chiefly L1–L3."),
 ...pair("FMA22348","FMA22349","quadratus lumborum","posterior","Lateral to psoas major; extends from iliac crest/iliolumbar ligament to rib 12 and lumbar transverse processes. Laterally flexes the trunk and fixes rib 12 during respiration. Innervation is mainly T12–L4."),
 ...pair("FMA22322","FMA22323","iliacus","posterior","Fan-shaped muscle occupying the iliac fossa; combines with psoas major to insert on the lesser trochanter. Flexes the hip; femoral nerve (L2–L4)."),
 ...pair("FMA21964","FMA21965","inguinal ligament","landmarks","Inferior rolled edge of the external oblique aponeurosis between anterior superior iliac spine and pubic tubercle. Important boundary of the groin."),
 ...pair("FMA22346","FMA22347","pyramidalis","rectus","Small triangular muscle anterior to the lower rectus abdominis, within the sheath. Tenses the linea alba; it may be absent."),
 single("FMA11336","Linea alba","landmarks","Midline fibrous raphe formed by interlacing abdominal-wall aponeuroses, extending from the xiphoid to the pubic symphysis."),
 ...[1,2,3,4,5].map((n,i)=>single("FMA1307"+(i+2),"Lumbar vertebra L"+n,"bones","Bony support of the posterior abdominal wall. The lumbar vertebrae provide attachment sites for psoas major and posterior wall muscles.")),
 single("FMA10081","Thoracic vertebra T12","bones","Transitional thoracic vertebra at the upper boundary of the lumbar region. Related to floating rib 12 and upper psoas major attachment."),
 single("FMA7488","Xiphoid process","bones","Inferior part of the sternum and upper attachment of rectus abdominis."),
 ...pair("BP28","BP24","costal cartilage group","bones","Cartilage connecting the ribs to the anterior thoracic cage. Lower costal cartilages contribute attachment sites for abdominal-wall muscles."),
 single("FMA16202","Sacrum","bones","Wedge-shaped bone at the base of the vertebral column, articulating with the hip bones."),
 ...pair("FMA16586","FMA16587","hip bone","bones","Ilium, ischium and pubis form the pelvic bone. Identify iliac crest, iliac fossa and anterior superior iliac spine."),
 ...pair("FMA24474","FMA24475","proximal femur","bones","Cropped proximal femur shows the hip region and the lesser trochanter, the iliopsoas insertion site."),
 ...pair("FMA8445","FMA8472","tenth rib","bones","Lower thoracic cage."),
 ...pair("FMA8531","FMA8532","eleventh rib","bones","Floating rib along the superior posterior abdominal wall."),
 ...pair("FMA8533","FMA8534","twelfth rib","bones","Floating rib and superior attachment of quadratus lumborum."),
 single("FMA13295","Diaphragm","diaphragm","Musculotendinous partition separating thorax and abdomen; its crura attach to the upper lumbar region. The major inspiratory muscle."),
 single("FMA7197","Liver","organs","Predominantly right upper quadrant beneath the diaphragm. Related to stomach, duodenum and right kidney."),
 single("FMA7148","Stomach","organs","Upper abdominal hollow organ, largely left of midline. Related anteriorly to the liver and posteriorly to pancreas."),
 ...pair("FMA7204","FMA7205","kidney","organs","Retroperitoneal organ anterior to posterior abdominal-wall muscles. The right kidney commonly lies lower than the left."),
 single("FMA7196","Spleen","organs","Left upper quadrant organ, adjacent to the stomach and left diaphragm."),
 single("FMA7198nsn","Pancreas","organs","Extends across the posterior upper abdomen; most of the pancreas is retroperitoneal."),
 single("FMA14543nsn","Colon","organs","Large intestine surrounding the central small-bowel region. Ascending and descending colon are usually secondarily retroperitoneal."),
 single("FMA7206","Duodenum","organs","First part of the small intestine, curves around the pancreatic head; mostly retroperitoneal."),
 single("FMA7207","Jejunum","organs","Proximal part of the mobile small intestine after the duodenum; suspended by the mesentery."),
 single("FMA7208","Ileum","organs","Distal mobile small intestine terminating at the ileocecal junction."),
 single("FMA7202","Gallbladder","organs","Bile-storage organ attached to the visceral surface of the liver."),
 single("FMA10951","Inferior vena cava (regional)","vessels","Right of the abdominal aorta; returns venous blood from the lower body."),
 single("FMA3784","Descending aorta (regional)","vessels","Major artery descending anterior to the vertebral column; divides into common iliac arteries."),
 ...pair("FMA14765","FMA14766","common iliac artery","vessels","Arises from the aortic bifurcation and supplies pelvic/lower-limb circulation through its branches.")
];
export const PRESETS={
 superficial:["bones","superficial","rectus","landmarks"],
 middle:["bones","middle","rectus","landmarks"],
 deep:["bones","deep","landmarks"],
 posterior:["bones","posterior","landmarks"],
 organs:["bones","posterior","diaphragm","organs"],
 vessels:["bones","posterior","vessels"],
 skeleton:["bones"]
};
const PRESET_NAMES={superficial:"Superficial wall",middle:"Internal oblique",deep:"Transversus layer",posterior:"Posterior wall",organs:"Visceral relations",vessels:"Great vessels",skeleton:"Skeleton only"};
const GROUP_NAMES={bones:"Bones",superficial:"External oblique",rectus:"Rectus abdominis",middle:"Internal oblique",deep:"Transversus abdominis",posterior:"Posterior muscles",diaphragm:"Diaphragm",landmarks:"Landmarks",organs:"Viscera",vessels:"Great vessels"};

// Binary format: file count; [16 ASCII bytes FMA id, uint32 length, binary
// indexed positions/normals/triangles] per record. No remote script or model loader.
export function parseAnatomyPack(buffer){
 const v=new DataView(buffer);if(buffer.byteLength<4)throw new Error("Empty mesh package");
 const count=v.getUint32(0,true);if(count>512)throw new Error("Invalid mesh count");
 const result=[];let off=4;
 for(let i=0;i<count;i++){
  if(off+20>buffer.byteLength)throw new Error("Truncated mesh header");
  const id=new TextDecoder().decode(new Uint8Array(buffer,off,16)).replace(/\0/g,"");off+=16;
  const size=v.getUint32(off,true);off+=4;
  if(size<8||off+size>buffer.byteLength)throw new Error("Truncated mesh "+id);
  const sub=buffer.slice(off,off+size);off+=size;
  const view=new DataView(sub),nv=view.getUint32(0,true),ni=view.getUint32(4,true);
  if(nv<3||nv>65535||ni%3||8+nv*24+ni*2!==size)throw new Error("Invalid mesh "+id);
  result.push({id,vertices:new Float32Array(sub,8,nv*6),indices:new Uint16Array(sub,8+nv*24,ni)});
 }
 if(off!==buffer.byteLength)throw new Error("Unexpected mesh bytes");
 return result;
}
export function rotationMatrix(yaw,pitch){
 const y=yaw*Math.PI/180,p=pitch*Math.PI/180,cy=Math.cos(y),sy=Math.sin(y),cp=Math.cos(p),sp=Math.sin(p);
 // Column-major Rx * Ry, WebGL expects column-major matrices.
 return new Float32Array([cy,sp*sy,-cp*sy,0,cp,sp,sy,-sp*cy,cp*cy]);
}
// A separate semantic selection accent: keep the existing anatomical palette.
export const HUMAN_LAB_SELECTION = "#26D889";
export function SelectionLegend() {
 return <span style={{display:"inline-flex",alignItems:"center",gap:6,flexWrap:"wrap",fontSize:12,fontWeight:600}}><span aria-hidden="true" style={{width:12,height:12,borderRadius:3,background:HUMAN_LAB_SELECTION,border:"1px solid #146445",flexShrink:0}}/>Highlighted structure</span>;
}
function rgb(v){const s=v.trim();if(/^#[0-9a-f]{6}$/i.test(s))return [1,3,5].map(i=>parseInt(s.slice(i,i+2),16)/255);return [.64,.68,.75];}
const VS=`attribute vec3 aPos;attribute vec3 aNorm;uniform mat3 uRot;uniform float uScale;uniform float uAspect;uniform vec3 uCenter;uniform float uDepth;varying vec3 n;varying vec3 p;void main(){p=uRot*(aPos-uCenter);n=normalize(uRot*aNorm);gl_Position=vec4(p.x*uScale/uAspect,p.y*uScale,-p.z*uDepth,1.);}`;
const FS=`precision mediump float;varying vec3 n;varying vec3 p;uniform vec3 uColor;uniform bool uPick;void main(){if(uPick){gl_FragColor=vec4(uColor,1.);return;}vec3 normal=normalize(n);if(!gl_FrontFacing)normal=-normal;vec3 light=normalize(vec3(-.45,.65,1.));float diffuse=max(dot(normal,light),0.);float rim=pow(1.-abs(normal.z),2.);float shine=pow(max(dot(normal,normalize(light+vec3(0.,0.,1.))),0.),24.);gl_FragColor=vec4(uColor*(.56+.38*diffuse)+vec3(.07)*rim+vec3(.13)*shine,1.);}`;
export const encodePick=n=>[(n%256)/255,Math.floor(n/256)/255,0];
export const decodePick=pixel=>pixel[0]+256*pixel[1]-1;
export function createRenderer(canvas,models,parts=PARTS,framing=null){
 const gl=canvas.getContext("webgl",{antialias:true,alpha:true,preserveDrawingBuffer:true});
 if(!gl)throw new Error("WebGL is unavailable on this device.");
 const shader=(type,source)=>{const sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(sh));return sh;};
 const v=shader(gl.VERTEX_SHADER,VS),f=shader(gl.FRAGMENT_SHADER,FS),program=gl.createProgram();gl.attachShader(program,v);gl.attachShader(program,f);gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));
 const aPos=gl.getAttribLocation(program,"aPos"),aNorm=gl.getAttribLocation(program,"aNorm");
 const uniforms=Object.fromEntries(["uRot","uScale","uAspect","uColor","uPick","uCenter","uDepth"].map(n=>[n,gl.getUniformLocation(program,n)]));
 const byId=new Map(parts.map((p,i)=>[p.id,{...p,pick:i+1}]));
 const buffers=models.filter(m=>byId.has(m.id)).map(m=>{const vb=gl.createBuffer(),ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,m.vertices,gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,m.indices,gl.STATIC_DRAW);return {...byId.get(m.id),vb,ib,count:m.indices.length};});
 function draw(state,picking=false){
  if(gl.isContextLost())return;
  const rect=canvas.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,2);
  const w=Math.max(1,Math.round(rect.width*dpr)),h=Math.max(1,Math.round(rect.height*dpr));
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
  const css=getComputedStyle(canvas);
  const gold=rgb(css.getPropertyValue("--amber")),selection=rgb(HUMAN_LAB_SELECTION),blue=rgb(css.getPropertyValue("--live")),bone=rgb("#EAF0FA");
  gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);if(picking)gl.disable(gl.DITHER);else gl.enable(gl.DITHER);
  gl.useProgram(program);gl.uniformMatrix3fv(uniforms.uRot,false,rotationMatrix(state.yaw,state.pitch));
  const focus=state.focus&&byId.get(state.selected)?.center?byId.get(state.selected):framing;const scale=(focus?.scale||.00335)*state.zoom*Math.min(1,w/h*(framing?1:1.65));gl.uniform1f(uniforms.uScale,scale);gl.uniform3fv(uniforms.uCenter,focus?.center||[0,980,115]);gl.uniform1f(uniforms.uDepth,focus?.depth||scale*.65);gl.uniform1f(uniforms.uAspect,w/h);gl.uniform1i(uniforms.uPick,picking?1:0);
  gl.enableVertexAttribArray(aPos);gl.enableVertexAttribArray(aNorm);
  for(const b of buffers){
   if(!state.groups.includes(b.group)||state.hidden.includes(b.id)||state.isolated&&b.id!==state.selected)continue;
   const shade=picking?encodePick(b.pick):b.id===state.selected?selection:state.spotter?blue.map(v=>v*.72+.12):["bones","skull","spine","thorax","upper limb","lower limb","carpals","metacarpals","tarsals","metatarsals","phalanges"].includes(b.group)?bone:["vessels","organs","urinary","respiratory","cardiac","heart","coronary vessels","great vessels","digestive"].includes(b.group)?blue:gold;
   gl.uniform3fv(uniforms.uColor,shade);gl.bindBuffer(gl.ARRAY_BUFFER,b.vb);gl.vertexAttribPointer(aPos,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(aNorm,3,gl.FLOAT,false,24,12);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b.ib);gl.drawElements(gl.TRIANGLES,b.count,gl.UNSIGNED_SHORT,0);
  }
 }
 function pick(state,x,y){draw(state,true);const rect=canvas.getBoundingClientRect(),pixel=new Uint8Array(4);gl.readPixels(Math.max(0,Math.min(canvas.width-1,Math.floor((x-rect.left)*canvas.width/rect.width))),Math.max(0,Math.min(canvas.height-1,Math.floor((rect.bottom-y)*canvas.height/rect.height))),1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);draw(state);return parts[decodePick(pixel)]?.id;}
 return {draw,pick,dispose:()=>{for(const b of buffers){gl.deleteBuffer(b.vb);gl.deleteBuffer(b.ib);}gl.deleteProgram(program);gl.deleteShader(v);gl.deleteShader(f);}};
}
let cachedPack=null;
function loadPack(){
 if(!cachedPack)cachedPack=fetch((process.env.PUBLIC_URL||"")+"/anatomy/abdomen/abdomen.meshpack").then(r=>{if(!r.ok)throw new Error("Anatomy model file not found ("+r.status+").");return r.arrayBuffer();}).then(parseAnatomyPack).catch(e=>{cachedPack=null;throw e;});
 return cachedPack;
}
export function anatomyPresetForTopic(course,index){
 if(course!=="an2")return "posterior";
 return ({0:"superficial",1:"organs",2:"organs",3:"vessels",10:"organs",11:"organs"})[index]||"posterior";
}
const SPOTTERS=[
 ["FMA22342",["FMA22343","FMA22322","FMA22348"]],
 ["FMA22348",["FMA22342","FMA22322","FMA22343"]],
 ["FMA13377",["FMA13378","FMA13336","FMA13892"]],
 ["FMA22344",["FMA13336","FMA13892","FMA22345"]],
 ["FMA7196",["FMA7197","FMA7148","FMA7204"]],
 ["FMA7204",["FMA7205","FMA7148","FMA7196"]],
 ["FMA3784",["FMA10951","FMA14765","FMA16202"]],
 ["FMA13295",["FMA7197","FMA7148","FMA22342"]]
];
export default function AnatomyLab({app,onMuscleAction}){
 const initialPreset=anatomyPresetForTopic(app.courseId,app.topicId);
 const [spotter,setSpotter]=useState(null),[chosen,setChosen]=useState(null),[results,setResults]=useState({correct:0,total:0});
 const target=spotter===null?null:SPOTTERS[spotter];
 const options=target?[...target[1].slice(0,spotter%4),target[0],...target[1].slice(spotter%4)]:[];

 const [preset,setPreset]=useState(initialPreset),[groups,setGroups]=useState(PRESETS[initialPreset]),[selected,setSelected]=useState(()=>PARTS.find(p=>PRESETS[initialPreset].includes(p.group)&&p.group!=="bones")?.id||"FMA13072"),[hidden,setHidden]=useState([]),[isolated,setIsolated]=useState(false),[yaw,setYaw]=useState(0),[pitch,setPitch]=useState(0),[zoom,setZoom]=useState(1),[query,setQuery]=useState(""),[ready,setReady]=useState(false),[error,setError]=useState(""),[attempt,setAttempt]=useState(0);
 const canvas=useRef(null),renderer=useRef(null),stateRef=useRef(null),drag=useRef(null);
 const state={groups,selected,hidden,isolated,yaw,pitch,zoom,spotter:!!target};stateRef.current=state;
 useEffect(()=>{
  let cancelled=false,instance=null,ro=null,observer=null;
  setReady(false);setError("");
  const node=canvas.current;if(!node)return;
  const lost=e=>{e.preventDefault();setError("3D graphics context was lost. Retry to reload the model.");setReady(false);};
  node.addEventListener("webglcontextlost",lost);
  loadPack().then(models=>{if(cancelled)return;instance=createRenderer(node,models);renderer.current=instance;instance.draw(stateRef.current);setReady(true);
   if(typeof ResizeObserver!=="undefined"){ro=new ResizeObserver(()=>instance.draw(stateRef.current));ro.observe(node);}
   const root=node.closest(".ascend-root");if(root&&typeof MutationObserver!=="undefined"){observer=new MutationObserver(()=>instance.draw(stateRef.current));observer.observe(root,{attributes:true,attributeFilter:["class"]});}
  }).catch(e=>{if(!cancelled)setError(e.message||"Could not open anatomy model.");});
  return()=>{cancelled=true;ro?.disconnect();observer?.disconnect();node.removeEventListener("webglcontextlost",lost);instance?.dispose();renderer.current=null;};
 },[attempt]);
 useEffect(()=>{renderer.current?.draw(stateRef.current);},[groups,selected,hidden,isolated,yaw,pitch,zoom,ready,spotter]);
 const choosePreset=id=>{setSpotter(null);setChosen(null);setPreset(id);setGroups(PRESETS[id]);setHidden([]);setIsolated(false);setSelected(id==="posterior"?"FMA22342":PARTS.find(p=>PRESETS[id].includes(p.group)&&p.group!=="bones")?.id||"FMA13072");};
 const select=id=>{if(target)return;const part=PARTS.find(p=>p.id===id);if(!part)return;setSelected(id);setHidden(prev=>prev.filter(x=>x!==id));setGroups(prev=>prev.includes(part.group)?prev:[...prev,part.group]);};
 const startSpotter=index=>{const t=SPOTTERS[index],part=PARTS.find(p=>p.id===t[0]);setSpotter(index);setChosen(null);setSelected(t[0]);setHidden([]);setIsolated(false);setPreset("");setGroups([...new Set(["bones",part.group])]);setYaw(0);setPitch(0);setZoom(1);};
 const submitSpotter=id=>{if(chosen!==null)return;setChosen(id);setResults(v=>({correct:v.correct+(id===target[0]?1:0),total:v.total+1}));};
 const part=PARTS.find(p=>p.id===selected),listed=PARTS.filter(p=>p.name.toLowerCase().includes(query.toLowerCase().trim())&&(query.trim()||groups.includes(p.group)));
 const down=e=>{drag.current={x:e.clientX,y:e.clientY,yaw,pitch,moved:false};e.currentTarget.setPointerCapture?.(e.pointerId);};
 const move=e=>{const d=drag.current;if(!d)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;if(Math.hypot(dx,dy)>5)d.moved=true;if(d.moved){setYaw((d.yaw+dx*.6+3600)%360);setPitch(Math.max(-70,Math.min(70,d.pitch+dy*.35)));}};
 const up=e=>{const d=drag.current;drag.current=null;if(d&&!d.moved){const id=renderer.current?.pick(stateRef.current,e.clientX,e.clientY);if(id)select(id);}};
 return <section className="card am-lab">
  <div className="am-head"><div><p className="am-kicker">ANATOMY II · ABDOMINAL REGION</p><h2>Abdomen &amp; abdominal walls</h2><p>Dissect by layers, identify muscle attachments and inspect visceral relationships. This abdominal dataset does not model the peritoneal membrane or complete neurovasculature.</p></div><span className="am-pill">3D surface meshes</span></div>
  <div className="am-tabs" role="group" aria-label="Dissection preset"><button type="button" aria-pressed={!!target} onClick={()=>{if(target){setSpotter(null);setChosen(null);choosePreset(initialPreset);}else startSpotter(0);}}>{target?"Exit spotter":"Start anatomy spotter"}</button>{Object.entries(PRESET_NAMES).map(([id,name])=><button type="button" key={id} aria-pressed={preset===id} onClick={()=>choosePreset(id)}>{name}</button>)}</div>
  <div className="am-workspace">
   <div className="am-viewport">
    <div className="am-view-head"><span>{Math.round(yaw)}° · Tilt {Math.round(pitch)}°</span><span>{isolated?"Isolated":"Dissection view"}</span></div>
    <SelectionLegend/>
    <canvas key={attempt} ref={canvas} aria-label="Rotatable abdominal anatomy. Use structure buttons and rotation controls." onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={()=>{drag.current=null;}}/>
    {!ready&&<div className="am-loading" role="status">{error?<><p>{error}</p><button className="btn btn-a btn-sm" onClick={()=>setAttempt(n=>n+1)}>Retry</button><button className="btn btn-g btn-sm" onClick={()=>app.go("atlas",{courseId:"an2",topicId:0})}>Open illustrated Atlas</button></>:<p>Loading anatomical surface meshes…</p>}</div>}
    <div className="am-view-controls"><button className="btn btn-g btn-sm" onClick={()=>{setYaw(0);setPitch(0);}}>Anterior</button><button className="btn btn-g btn-sm" onClick={()=>{setYaw(180);setPitch(0);}}>Posterior</button><button className="btn btn-g btn-sm" onClick={()=>{setYaw(90);setPitch(0);}}>Lateral</button><button className="btn btn-g btn-sm" onClick={()=>{setYaw(0);setPitch(0);setZoom(1);setHidden([]);setIsolated(false);}}>Reset</button></div>
    <div className="am-range"><label>Rotation <input type="range" min="0" max="360" value={yaw} onChange={e=>setYaw(+e.target.value)}/></label><label>Tilt <input type="range" min="-70" max="70" value={pitch} onChange={e=>setPitch(+e.target.value)}/></label><label>Zoom <input type="range" min=".7" max="2.1" step=".05" value={zoom} onChange={e=>setZoom(+e.target.value)}/></label></div>
   </div>
   <aside className="am-inspector">
    {target?<div className="as-spotter"><h4>Identify the highlighted structure</h4><p>Rotate the model if needed. Select the matching anatomical name.</p><p>{results.correct}/{results.total} correct this session</p>{ready?<div className="as-answers">{options.map(id=><button type="button" className="btn btn-g btn-sm" key={id} disabled={chosen!==null} aria-pressed={chosen===id} onClick={()=>submitSpotter(id)}>{PARTS.find(p=>p.id===id)?.name}</button>)}</div>:<p>Wait for the 3D model before answering.</p>}{chosen!==null&&<><p role="status" className="as-feedback"><b>{chosen===target[0]?"Correct.":"Not quite."}</b> {part?.name}. {part?.detail}</p><button type="button" className="btn btn-a btn-sm" onClick={()=>startSpotter((spotter+1)%SPOTTERS.length)}>Next structure</button></>}</div>:<><h3>Dissection layers</h3><div className="am-checks">{Object.entries(GROUP_NAMES).map(([id,name])=><label key={id}><input type="checkbox" checked={groups.includes(id)} onChange={()=>{setPreset("");setGroups(prev=>prev.includes(id)?prev.filter(g=>g!==id):[...prev,id]);setIsolated(false);}}/>{name}</label>)}</div>
    <label className="am-search">Find a structure<input type="search" value={query} placeholder="e.g. psoas, vertebra, rectus" onChange={e=>setQuery(e.target.value)}/></label>
    <div className="am-structures" role="group" aria-label="Select anatomical structure">{listed.map(p=><button key={p.id} type="button" aria-pressed={selected===p.id} style={selected===p.id?{borderColor:HUMAN_LAB_SELECTION,boxShadow:"inset 3px 0 "+HUMAN_LAB_SELECTION}:undefined} onClick={()=>select(p.id)}>{p.name}{hidden.includes(p.id)?" (hidden)":""}</button>)}</div>
    {query.toLowerCase().includes("psoas")&&<p className="am-note">Psoas minor: reference below; no separate mesh in this dataset.</p>}
    <div className="am-detail"><h3>{part?.name||"Select a structure"}</h3><p>{part?.detail}</p>{onMuscleAction&&muscleActionForName(part?.name)&&<button type="button" className="btn btn-a btn-sm" onClick={()=>onMuscleAction(muscleActionForName(part.name))}>See muscle action</button>}{part&&<div className="am-view-controls"><button className="btn btn-a btn-sm" aria-pressed={isolated} onClick={()=>{setIsolated(v=>!v);setHidden(prev=>prev.filter(x=>x!==selected));setGroups(prev=>prev.includes(part.group)?prev:[...prev,part.group]);}}>{isolated?"Show layers":"Isolate"}</button><button className="btn btn-g btn-sm" onClick={()=>{setIsolated(false);setHidden(prev=>prev.includes(selected)?prev.filter(x=>x!==selected):[...prev,selected]);}}>{hidden.includes(selected)?"Show selected":"Hide selected"}</button></div>}</div></>}
   </aside>
  </div>
  {!target&&<div className="am-reference am-reference-figure"><figure><img loading="lazy" src={(process.env.PUBLIC_URL||"")+"/anatomy/abdomen/psoas-minor.png"} alt="Historical posterior abdominal wall illustration, with psoas minor highlighted in red anterior to psoas major."/><figcaption>Gray’s Anatomy (1918), annotated crop by Bemoeial, public domain via Wikimedia Commons.</figcaption></figure><div><h3>Psoas minor — identify the variation</h3>{onMuscleAction&&<button className="btn btn-a btn-sm" type="button" onClick={()=>onMuscleAction("psoas-minor")}>See muscle action</button>}<p>A slender, variably present muscle lying anterior to psoas major. It typically arises from the T12–L1 vertebral region and attaches to the iliopubic eminence/pectineal line and iliac fascia. It weakly flexes the lumbar spine and is usually supplied by the L1 anterior ramus. It does not insert on the femur. This source dataset has no separate psoas minor surface, so no invented mesh is displayed.</p><a href="https://teachmeanatomy.info/abdomen/muscles/posterior-wall/" target="_blank" rel="noreferrer">See illustrated posterior abdominal wall reference ↗</a></div></div>}
  <p className="am-note">Original anatomical surfaces from BodyParts3D, (c) The Database Center for Life Science, CC BY-SA 2.1 Japan. Meshes simplified for web use and regionally cropped; colour coding is ASCEND's learning palette, not natural tissue colour. One source anatomy model, not every anatomical variation.</p>
  <a className="am-note" href="https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en" target="_blank" rel="noreferrer">Model license</a> · <a className="am-note" href="https://github.com/Kevin-Mattheus-Moerman/BodyParts3D" target="_blank" rel="noreferrer">Source repository</a> · <a className="am-note" href={(process.env.PUBLIC_URL||"")+"/anatomy/abdomen/SOURCES.txt"} target="_blank" rel="noreferrer">Model attribution and modifications</a>
 </section>;
}
