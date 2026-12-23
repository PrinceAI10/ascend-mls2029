import {TopicAnimationLibrary} from "./TopicAnimation";
import {animationForTopic} from "./topicAnimationData";
import ReferencePlates from "./ReferencePlates";
import OfflineAtlas from "./OfflineAtlas";
import React, { useEffect, useRef, useState } from "react";
import AnatomyLab from "./AnatomyLab";
import RegionalAnatomy from "./RegionalAnatomy";
import HistologyLab, {micrographForTopic} from "./HistologyLab";
import InteractiveStations, {stationsForTopic} from "./InteractiveStations";

// Local, curated teaching sequences. No network calls, account data or XP.
export const MECHANISMS = [
  { id:"circulation", title:"Blood circulation", subject:"Cardiovascular physiology", match:/cardiovascular|blood circulation|circulatory system|blood vessels|heart anatomy|heart and circulation|pulmonary circulation|systemic circulation/i,
    stages:[
      ["Systemic veins","Deoxygenated blood returns from the tissues through systemic veins and the venae cavae.","Return"],
      ["Right heart","Blood enters the right atrium, crosses the tricuspid valve and is pumped by the right ventricle into pulmonary arteries.","Pump"],
      ["Lungs","Pulmonary capillaries exchange gases with alveoli: carbon dioxide leaves blood; oxygen enters.","Exchange"],
      ["Left heart","Oxygenated blood returns through pulmonary veins, crosses the mitral valve and enters the left ventricle.","Pump"],
      ["Systemic arteries","The left ventricle ejects blood into the aorta; arteries distribute it to the tissues.","Deliver"],
      ["Tissue capillaries","Oxygen and nutrients reach tissues; carbon dioxide enters blood, which returns to systemic veins.","Return"]
    ]},
  { id:"breathing", title:"Pulmonary ventilation", subject:"Respiratory physiology", match:/respiratory|ventilation|breathing|lung anatomy|lungs|pulmonary gas exchange/i,
    stages:[
      ["Diaphragm contracts","During quiet inspiration the diaphragm descends and the external intercostals help expand the thoracic cavity.","Expand"],
      ["Thoracic volume rises","Pleural coupling causes the lungs to expand as thoracic volume increases.","Volume ↑"],
      ["Alveolar pressure falls","Alveolar pressure becomes slightly lower than atmospheric pressure.","Pressure ↓"],
      ["Air flows inward","Air travels down the conducting airways into alveoli along the pressure gradient.","Inhale"],
      ["Muscles relax","During quiet expiration elastic recoil decreases lung volume.","Volume ↓"],
      ["Air flows outward","Alveolar pressure becomes greater than atmospheric pressure and air flows out until pressures equalise.","Exhale"]
    ]},
  { id:"nerve", title:"Chemical synaptic transmission", subject:"Neurophysiology", match:/synap|neuromuscular junction|neurotransmission|nervous system|neurotransmitter/i,
    stages:[
      ["Action potential arrives","Depolarisation reaches the presynaptic terminal.","Signal"],
      ["Calcium channels open","Voltage-gated calcium channels open and calcium ions enter the terminal.","Ca²⁺"],
      ["Vesicles fuse","Increased intracellular calcium triggers fusion of neurotransmitter-containing vesicles.","Release"],
      ["Transmitter crosses cleft","Neurotransmitter molecules diffuse through the synaptic cleft.","Diffuse"],
      ["Postsynaptic receptors bind","Binding changes postsynaptic ion conductance or signalling; effects depend on the receptor.","Respond"],
      ["Signal terminates","Reuptake, degradation or diffusion removes neurotransmitter from the cleft.","Reset"]
    ]},
  { id:"filtration", title:"Urine formation", subject:"Renal physiology", match:/renal physiology|urinary system|kidney function|nephron|glomerular filtration|urine formation/i,
    stages:[
      ["Glomerular blood arrives","Blood enters glomerular capillaries via the afferent arteriole.","Supply"],
      ["Glomerular filtration","Water and small solutes pass across the filtration barrier into Bowman’s space; cells and most proteins remain in blood.","Filter"],
      ["Tubular reabsorption","Useful solutes and water are returned from tubular fluid to the blood.","Reclaim"],
      ["Tubular secretion","Selected substances move from blood and tubular cells into tubular fluid.","Secrete"],
      ["Collecting duct","Hormonal control adjusts water reabsorption and the concentration of final urine.","Regulate"],
      ["Urine exits","Urine drains through collecting ducts to the renal pelvis, ureter and bladder.","Excrete"]
    ]},
  { id:"digestion", title:"Digestion and absorption", subject:"Gastrointestinal physiology", match:/digestive system|gastrointestinal tract and accessory organs|digestion and absorption|gastrointestinal physiology|alimentary canal|digestive physiology/i,
    stages:[
      ["Mouth","Chewing increases surface area; salivary amylase begins starch digestion.","Prepare"],
      ["Oesophagus","Peristalsis moves the bolus to the stomach.","Propel"],
      ["Stomach","Acid and pepsin promote protein digestion; mixing forms chyme.","Mix"],
      ["Small intestine","Bile emulsifies fats; pancreatic and brush-border enzymes digest nutrients.","Digest"],
      ["Intestinal villi","Many nutrients enter blood capillaries; long-chain lipid products commonly enter lymphatic lacteals.","Absorb"],
      ["Large intestine","Water and electrolytes are absorbed, and remaining waste is prepared for elimination.","Recover"]
    ]},
  { id:"bond", title:"Ionic and covalent bonding", subject:"Biological chemistry", match:/chemical bonding|types of bonds|ionic and covalent|covalent bond/i,
    stages:[
      ["Valence electrons","Outer-shell electrons determine how many simple main-group atoms interact chemically.","Start"],
      ["Electron transfer","In a simplified ionic model, sodium loses one electron and chlorine gains one.","Transfer"],
      ["Electrostatic attraction","Oppositely charged ions attract; ionic solids form extended lattices rather than isolated molecular pairs.","Ionic"],
      ["Electron sharing","Two hydrogen atoms can share a pair of electrons in a covalent bond.","Share"],
      ["Unequal sharing","When bonded atoms differ in electronegativity, electron density may be distributed unequally.","Polar"],
      ["Geometry and function","Bond direction and electron-pair geometry influence molecular shape and biological interactions.","Shape"]
    ]},
  {id:"inflammation",title:"Acute inflammation",subject:"General pathology",match:/acute inflammation|chemical mediators of inflammation/i,stages:[
   ["Tissue injury","Resident cells detect injury or microbes and release mediators.","Injury"],
   ["Vasodilation","Mediators such as histamine increase local blood flow.","Flow"],
   ["Permeability","Endothelial changes permit plasma proteins and fluid to enter tissue.","Leak"],
   ["Rolling & adhesion","Selectins support rolling; activated integrins support firm adhesion.","Adhere"],
   ["Migration","Leukocytes cross the endothelium and follow chemical gradients.","Move"],
   ["Clearance & repair","Phagocytes remove material; resolution or persistent injury determines the outcome.","Resolve"]]},
  {id:"haemostasis",title:"Haemostasis",subject:"Haematology & pathology",match:/haemostasis|hemostasis|haemodynamic disorders|thrombosis|blood coagulation/i,stages:[
   ["Vessel injury","Exposure of subendothelial matrix initiates haemostatic responses.","Injury"],
   ["Platelet adhesion","Von Willebrand factor helps platelets bind exposed collagen via GPIb.","Adhere"],
   ["Platelet activation","Activated platelets change shape and release signals including ADP.","Activate"],
   ["Platelet aggregation","Activated GPIIb/IIIa binds fibrinogen and bridges platelets.","Plug"],
   ["Fibrin formation","Thrombin converts fibrinogen to fibrin; factor XIII helps cross-link the clot.","Fibrin"],
   ["Regulation & repair","Anticoagulant pathways restrict coagulation; fibrinolysis helps remove fibrin.","Resolve"]]},
  {id:"fattyacid",title:"Fatty acid synthesis",subject:"Biochemistry II",match:/synthesis of fatty acids|de novo synthesis/i,stages:[
   ["Cytosolic acetyl-CoA","Citrate transfers acetyl units from mitochondria toward the cytosol.","Supply"],
   ["Malonyl-CoA formation","Acetyl-CoA carboxylase uses ATP and bicarbonate to generate malonyl-CoA.","ACC"],
   ["Loading","Acetyl and malonyl units load onto fatty acid synthase.","Load"],
   ["Condensation","Decarboxylative condensation extends the growing carbon chain.","Extend"],
   ["Reduction cycle","Reduction, dehydration and reduction use NADPH to produce a saturated chain.","NADPH"],
   ["Palmitate release","Repeated cycles produce a 16-carbon palmitate product.","C16"]]},
  {id:"pharmacokinetics",title:"Drug disposition",subject:"Pharmacology I",match:/pharmacokinetics/i,stages:[
   ["Administration","A drug reaches an administration site; route determines whether absorption is required.","Dose"],
   ["Absorption","Drug crosses barriers to reach systemic circulation; intravenous dosing bypasses absorption.","Absorb"],
   ["Distribution","Blood carries drug to tissues; permeability and binding influence distribution.","Deliver"],
   ["Metabolism","Enzymes in the liver and elsewhere transform some drug molecules.","Transform"],
   ["Excretion","Kidneys and other routes remove drug or metabolites from the body.","Remove"],
   ["Concentration over time","Absorption, distribution, metabolism and excretion can overlap and together shape exposure.","ADME"]]}

];

export function mechanismForTopic(title) {
  return MECHANISMS.find(m => m.match.test(String(title || ""))) || null;
}
export function inlineMechanismStep(notes, mechanism) {
  if (!mechanism || !Array.isArray(notes) || !notes.length) return -1;
  const i = notes.findIndex(n => mechanism.match.test(String(n.q || "")));
  return i < 0 ? -1 : i;
}

function useReducedMotion() {
  const [reduce, setReduce] = useState(() => typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const change = e => setReduce(e.matches);
    if (query.addEventListener) query.addEventListener("change", change);
    else if (query.addListener) query.addListener(change);
    return () => { if (query.removeEventListener) query.removeEventListener("change", change); else if (query.removeListener) query.removeListener(change); };
  }, []);
  return reduce;
}

// Draw a spatial schematic alongside the staged explanation. Motion is
// local to the active phase and stops when paused, offscreen or unmounted.
function MechanismScene({ id, step, playing, speed, reduced, stages }) {
  const canvas = useRef(null);
  useEffect(() => {
    const el=canvas.current;if(!el)return;
    const ctx=el.getContext("2d");if(!ctx)return;
    let frame=0, visible=true, started=performance.now();
    const render=now=>{
      const w=el.width,h=el.height;ctx.clearRect(0,0,w,h);
      ctx.save();ctx.scale(w/600,h/240);
      const css=getComputedStyle(el),blue=css.getPropertyValue("--live").trim(),gold=css.getPropertyValue("--amber").trim(),text=css.getPropertyValue("--text-2").trim(),bg=css.getPropertyValue("--bg-3").trim();
      const t=playing&&!reduced ? ((now-started)*speed/1800)%1 : .5;
      const shape=(x,y,rx,ry,c)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=bg;ctx.fill();ctx.strokeStyle=c;ctx.lineWidth=3;ctx.stroke();};
      const label=(v,x,y)=>{ctx.fillStyle=text;ctx.font="600 13px system-ui";ctx.textAlign="center";ctx.fillText(v,x,y);};
      const path=(pts,active)=>{ctx.beginPath();ctx.moveTo(...pts[0]);pts.slice(1).forEach(p=>ctx.lineTo(...p));ctx.strokeStyle=active?gold:blue;ctx.globalAlpha=active?1:.45;ctx.lineWidth=active?4:2;ctx.lineJoin="round";ctx.stroke();ctx.globalAlpha=1;
        if(active){const lengths=pts.slice(1).map((v,i)=>Math.hypot(v[0]-pts[i][0],v[1]-pts[i][1]));let d=t*lengths.reduce((a,b)=>a+b,0),i=0;while(i<lengths.length-1&&d>lengths[i]){d-=lengths[i];i++;}const k=d/(lengths[i]||1);ctx.beginPath();ctx.arc(pts[i][0]+(pts[i+1][0]-pts[i][0])*k,pts[i][1]+(pts[i+1][1]-pts[i][1])*k,6,0,Math.PI*2);ctx.fillStyle=gold;ctx.fill();}};
      if(id==="circulation"){
        const a=[[95,120],[215,120],[300,47],[385,120],[505,120],[300,198]];
        a.forEach((p,i)=>path([p,a[(i+1)%a.length]],i===step));
        ["Systemic veins","Right heart","Lungs","Left heart","Arteries","Tissues"].forEach((n,i)=>{shape(...a[i],i===2||i===5?55:40,24,i===step?gold:blue);label(n,a[i][0],a[i][1]+4);});
      }else if(id==="breathing"){
        const expanding=step<4, phase=playing&&!reduced?t:1;
        const size=expanding?1+phase*.22:1.22-phase*.22;
        path(step===5?[[220,95],[300,72],[300,16]]:[[300,16],[300,72],[220,95]],step===3||step===5);path(step===5?[[380,95],[300,72]]:[[300,72],[380,95]],step===3||step===5);
        shape(232,127,53*size,64*size,expanding?gold:blue);shape(368,127,53*size,64*size,expanding?gold:blue);
        ctx.beginPath();ctx.moveTo(145,205);ctx.quadraticCurveTo(300,expanding?205:165,455,205);ctx.lineWidth=5;ctx.strokeStyle=gold;ctx.stroke();label("Diaphragm",300,227);
        label(step<4?"Inspiration":"Expiration",300,20);
      }else if(id==="nerve"){
        shape(170,115,90,70,blue);shape(430,115,90,70,blue);
        label("Presynaptic",170,26);label("Postsynaptic",430,26);
        for(let i=0;i<5;i++){shape(150+i%3*30,92+Math.floor(i/3)*35,9,9,step>=2?gold:blue);}
        for(let i=0;i<5;i++){const x=265+(step>=2&&step<=4?((t+i/5)%1)*70:0);ctx.beginPath();ctx.arc(x,85+i*17,4,0,Math.PI*2);ctx.fillStyle=step>=2&&step<=4?gold:blue;ctx.globalAlpha=step>=2&&step<=4?1:.25;ctx.fill();}
        ctx.globalAlpha=1;path([[60,115],[105,115]],step===0);path([[340,115],[395,115]],step===4);label("Synaptic cleft",300,217);
      }else if(id==="bond"){
        shape(215,120,55,55,blue);shape(385,120,55,55,blue);label(step===2?"Na⁺":step<2?"Na":"H",215,124);label(step===2?"Cl⁻":step<2||step===4?"Cl":"H",385,124);
        if(step===1)path([[260,120],[340,120]],true);else if(step>=3){const center=step===4?325:300;shape(center,120,47,23,gold);ctx.fillStyle=gold;ctx.beginPath();ctx.arc(center-10+t*20,115,5,0,Math.PI*2);ctx.arc(center+10-t*20,126,5,0,Math.PI*2);ctx.fill();}
        else {label(step===2?"Na⁺     attraction     Cl⁻":"Valence electrons",300,210);}
      }else{
        const pts=[[54,70],[150,70],[250,70],[350,70],[450,70],[546,70]];
        const labels=id==="filtration"?["Blood","Glomerulus","Tubule","Secretion","Collecting duct","Urine"]:id==="digestion"?["Mouth","Oesophagus","Stomach","Small intestine","Villi","Colon"]:stages.map(x=>x[2]);
        pts.forEach((p,i)=>{if(i<pts.length-1)path([p,[p[0],145],[pts[i+1][0],145],pts[i+1]],i===step);});
        pts.forEach((p,i)=>{shape(...p,38,24,i===step?gold:blue);label(labels[i],p[0],p[1]+4);});
        label(id==="filtration"?"Filtrate pathway (simplified)":id==="digestion"?"Food and nutrient pathway (simplified)":"Mechanism sequence (simplified)",300,210);
      }
      ctx.restore();
    };
    const loop=now=>{render(now);if(playing&&!reduced&&visible&&!document.hidden)frame=requestAnimationFrame(loop);};
    const restart=()=>{cancelAnimationFrame(frame);loop(performance.now());};
    const resize=()=>{const r=el.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,2);el.width=Math.max(1,Math.round(r.width*dpr));el.height=Math.max(1,Math.round(r.height*dpr));restart();};
    resize();const ro=typeof ResizeObserver!=="undefined"?new ResizeObserver(resize):null;ro?.observe(el);
    const io=typeof IntersectionObserver!=="undefined"?new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;restart();}):null;io?.observe(el);
    document.addEventListener("visibilitychange",restart);
    return()=>{cancelAnimationFrame(frame);ro?.disconnect();io?.disconnect();document.removeEventListener("visibilitychange",restart);};
  },[id,step,playing,speed,reduced,stages]);
  return <canvas className="vl-scene" ref={canvas} aria-hidden="true"/>;
}

export function MechanismPlayer({ mechanism }) {
  const [step,setStep] = useState(0);
  const [playing,setPlaying] = useState(false);
  const [speed,setSpeed] = useState(1);
  const reduced = useReducedMotion();
  const stages = mechanism.stages;
  useEffect(() => { setStep(0); setPlaying(false); }, [mechanism.id]);
  useEffect(() => { if (reduced) setPlaying(false); }, [reduced]);
  useEffect(() => {
    if (!playing || reduced) return;
    const timer = setTimeout(() => {
      if (step >= stages.length - 1) setPlaying(false);
      else setStep(v => Math.min(v + 1, stages.length - 1));
    }, 5000 / speed);
    return () => clearTimeout(timer);
  }, [playing, reduced, step, speed, stages.length]);
  const current = stages[Math.min(step, stages.length - 1)];
  const seek = n => { setPlaying(false); setStep(Math.max(0, Math.min(stages.length - 1,n))); };
  return <section className="card vl-mechanism" aria-label={mechanism.title + " interactive sequence"}>
    <header className="vl-heading"><div><span className="vl-kicker">{mechanism.subject}</span><h3>{mechanism.title}</h3></div><span className="vl-count">Step {step + 1}/{stages.length}</span></header>
    <MechanismScene id={mechanism.id} step={step} playing={playing} speed={speed} reduced={reduced} stages={stages}/>
    <div className="vl-flow" role="group" aria-label="Mechanism stages">
      {stages.map(([name,,short],idx) => <React.Fragment key={name}>
        <button type="button" className={"vl-node"+(idx===step?" active":"")+(idx<step?" visited":"")} aria-current={idx===step?"step":undefined} onClick={()=>seek(idx)}><span className="vl-node-symbol">{short}</span><span>{name}</span></button>
        {idx < stages.length-1 && <div className={"vl-connector"+(playing && idx===step?" moving":"")} aria-hidden="true"><span>→</span><i/></div>}
      </React.Fragment>)}
    </div>
    <div key={step} className="vl-stage" aria-live="polite"><h4>{current[0]}</h4><p>{current[1]}</p></div>
    <div className="vl-controls">
      <button type="button" className="btn btn-g btn-sm" disabled={step===0} onClick={()=>seek(step-1)}>Previous</button>
      {!reduced && <button type="button" className="btn btn-a btn-sm" onClick={()=>{if(playing)setPlaying(false);else{if(step===stages.length-1)setStep(0);setPlaying(true);}}}>{playing?"Pause":step===stages.length-1?"Replay":"Play"}</button>}
      <button type="button" className="btn btn-g btn-sm" disabled={step===stages.length-1} onClick={()=>seek(step+1)}>Next</button>
      <button type="button" className="btn btn-g btn-sm" onClick={()=>seek(0)}>Reset</button>
      {!reduced && <label className="vl-speed">Speed <select value={speed} onChange={e=>setSpeed(Number(e.target.value))}><option value={0.75}>0.75×</option><option value={1}>1×</option><option value={1.5}>1.5×</option></select></label>}
    </div>
    <p className="vl-note">A simplified teaching sequence, not a quantitative simulation.</p>
  </section>;
}

// Each primitive is positioned in an actual 3D coordinate system (x,y,z).
// Orthographic rotation around the vertical axis preserves the schematic's
// orientation. It is intentionally not a patient-specific/anatomical mesh.
const sphere = (name,x,y,z,rx,ry,rz,description) => ({type:"sphere",name,x,y,z,rx,ry,rz,description});
const line = (name,a,b,r,description) => ({type:"line",name,a,b,r,description});
const BODY = [
  sphere("Head",0,82,0,12,14,11,""),sphere("Neck",0,64,0,6,8,6,""),
  sphere("Thorax",0,43,0,22,25,12,""),sphere("Abdomen",0,12,0,18,20,12,""),sphere("Pelvis",0,-10,0,19,12,11,""),
  ...[-1,1].flatMap(s=>[line("Upper arm",[s*20,54,0],[s*30,27,0],6,""),line("Forearm",[s*30,27,0],[s*36,0,2],4.8,""),sphere("Hand",s*37,-7,2,4,7,3,""),line("Thigh",[s*10,-18,0],[s*12,-55,0],8,""),line("Leg",[s*12,-55,0],[s*13,-90,0],5.5,""),sphere("Foot",s*13,-96,3,6,4,10,"")])
];
const skeleton = [
  sphere("Skull",0,83,0,10,12,9,"Protects the brain and supports the structures of the face."),
  line("Vertebral column",[0,66,-5],[0,-10,-6],2.8,"Supports the trunk and encloses and protects the spinal cord."),
  line("Sternum",[0,53,10],[0,28,10],2.5,"Anterior attachment for ribs via costal cartilage."),
  ...Array.from({length:6},(_,i)=>[-1,1].flatMap(s=>[
    line("Ribs",[0,52-i*5,-5],[s*(15+i*.6),49-i*5,0],1.5,"Form the thoracic cage and protect the heart and lungs."),
    line("Ribs",[s*(15+i*.6),49-i*5,0],[0,47-i*5,9],1.5,"Form the thoracic cage and protect the heart and lungs.")
  ])).flat(),
  ...[-1,1].flatMap(s=>[
    line("Clavicle",[s*2,60,4],[s*20,57,1],2,"Connects the sternum with the scapula."),
    sphere("Scapula",s*13,46,-8,7,11,2,"Provides attachment for upper-limb muscles and forms the shoulder joint socket."),
    line("Humerus",[s*22,53,0],[s*30,27,0],3.1,"Long bone of the arm."),
    line("Radius",[s*29,26,2],[s*37,0,3],1.7,"Lateral forearm bone in anatomical position."),
    line("Ulna",[s*31,26,-2],[s*35,0,-2],1.7,"Medial forearm bone in anatomical position."),
    line("Pelvic girdle",[0,-8,-5],[s*15,-17,0],4,"Transfers body weight to the lower limbs and protects pelvic organs."),
    line("Femur",[s*11,-18,0],[s*12,-54,0],4,"Main weight-bearing bone of the thigh."),
    sphere("Patella",s*12,-55,4,3,3,2,"Sesamoid bone within the quadriceps tendon."),
    line("Tibia",[s*11,-57,1],[s*12,-91,1],3,"Primary weight-bearing bone of the leg."),
    line("Fibula",[s*15,-57,-1],[s*16,-90,-1],1.5,"Lateral leg bone supporting the ankle.")
  ])
];
const organs = [
  sphere("Brain",0,84,1,9,9,8,"Integrates sensory information and coordinates movement, cognition and homeostasis."),
  sphere("Right lung",-10,42,2,8,15,8,"Exchanges oxygen and carbon dioxide with pulmonary blood."),
  sphere("Left lung",10,42,2,7,14,8,"Contains alveoli for gas exchange; accommodates the heart medially."),
  sphere("Heart",3,35,7,7,10,6,"Drives pulmonary and systemic blood flow. Apex points towards the left."),
  sphere("Liver",-9,18,4,12,7,8,"Processes nutrients, produces bile and carries out many metabolic functions."),
  sphere("Stomach",9,12,4,7,8,5,"Stores and mixes food and begins substantial protein digestion."),
  sphere("Right kidney",-10,8,-7,4,7,3,"Filters plasma and regulates water, electrolytes and acid–base balance."),
  sphere("Left kidney",10,10,-7,4,7,3,"Filters plasma and regulates water, electrolytes and acid–base balance."),
  sphere("Intestines",0,-4,4,13,11,7,"Digest and absorb nutrients and recover water; the model groups bowel loops."),
  sphere("Urinary bladder",0,-16,5,6,5,4,"Temporarily stores urine before voiding.")
];
const vascular = [
  organs.find(x=>x.name==="Heart"),
  line("Aorta",[3,39,5],[0,53,1],3,"Carries blood from the left ventricle."),
  line("Aorta",[0,53,1],[0,-10,1],2.7,"Distributes oxygenated blood through systemic branches."),
  line("Vena cava",[-5,-10,-2],[-5,36,-2],2.5,"Returns systemic venous blood toward the right atrium."),
  ...[-1,1].flatMap(s=>[
    line("Upper-limb vessels",[0,52,1],[s*23,53,0],1.6,"Supply and drain the upper limbs."),
    line("Upper-limb vessels",[s*23,53,0],[s*36,0,2],1.3,"Supply and drain the upper limbs."),
    line("Lower-limb vessels",[0,-10,1],[s*12,-55,0],1.9,"Supply and drain the lower limbs."),
    line("Lower-limb vessels",[s*12,-55,0],[s*13,-91,0],1.4,"Supply and drain the lower limbs.")
  ])
];
const nervous = [
  organs.find(x=>x.name==="Brain"),
  line("Spinal cord",[0,73,-5],[0,1,-5],2.2,"Conducts signals between the brain and body and mediates reflexes."),
  ...[-1,1].flatMap(s=>[
    line("Upper-limb nerves",[0,56,-5],[s*23,51,0],1.6,"Carry motor and sensory signals to and from the upper limb."),
    line("Upper-limb nerves",[s*23,51,0],[s*36,0,0],1.1,"Carry motor and sensory signals to and from the upper limb."),
    line("Lower-limb nerves",[0,0,-5],[s*12,-55,0],1.6,"Carry motor and sensory signals to and from the lower limb."),
    line("Lower-limb nerves",[s*12,-55,0],[s*13,-91,0],1.1,"Carry motor and sensory signals to and from the lower limb.")
  ])
];
const respiratory = [
  line("Trachea",[0,68,1],[0,50,3],3,"Conducts air from the larynx toward the main bronchi."),
  ...[-1,1].map(s=>line("Main bronchi",[0,50,3],[s*10,44,4],2,"Conduct air into each lung.")),
  ...organs.filter(x=>x.name.includes("lung"))
];
const digestive = [line("Oesophagus",[0,67,-2],[8,18,-1],2.1,"Moves swallowed material towards the stomach by peristalsis."),...organs.filter(x=>["Liver","Stomach","Intestines"].includes(x.name))];
const urinary = [...organs.filter(x=>x.name.includes("kidney")||x.name.includes("bladder")),...[-1,1].map(s=>line("Ureters",[s*10,4,-7],[0,-16,5],1.1,"Carry urine from the renal pelvis to the bladder."))];
export const SYSTEMS = {organs:{title:"Major organs",items:organs},skeletal:{title:"Skeleton",items:skeleton},cardiovascular:{title:"Cardiovascular",items:vascular,mechanism:"circulation"},respiratory:{title:"Respiratory",items:respiratory,mechanism:"breathing"},nervous:{title:"Nervous",items:nervous,mechanism:"nerve"},digestive:{title:"Digestive",items:digestive,mechanism:"digestion"},urinary:{title:"Urinary",items:urinary,mechanism:"filtration"}};

export function projectPoint(point,angle,scale,cx,cy) {
  const a = angle*Math.PI/180, [x,y,z] = point;
  return { x:cx+(x*Math.cos(a)+z*Math.sin(a))*scale, y:cy-y*scale, depth:-x*Math.sin(a)+z*Math.cos(a) };
}
function drawBody(canvas,system,angle,zoom,selected) {
  if (!canvas) return [];
  const ctx=canvas.getContext("2d"); if(!ctx) return [];
  const w=canvas.width,h=canvas.height,scale=Math.min(w/120,h/220)*zoom,cx=w/2,cy=h*.49;
  const css=getComputedStyle(canvas), color=name=>css.getPropertyValue(name).trim();
  const gold=color("--amber"), goldLight=color("--amber-2"), blue=color("--live"), body="#66788C", background="#A4B0BE";
  ctx.clearRect(0,0,w,h);
  const p = point => projectPoint(point,angle,scale,cx,cy);
  const all=[...BODY.map(item=>({...item,shell:true})),...SYSTEMS[system].items];
  const hits=[];
  const depth=item=>item.type==="sphere"?p([item.x,item.y,item.z]).depth:(p(item.a).depth+p(item.b).depth)/2;
  // Transparent outer body first, then depth-sorted internal structures.
  all.sort((a,b)=>Number(!!b.shell)-Number(!!a.shell)||depth(a)-depth(b));
  for(const item of all){
    const active=!item.shell && item.name===selected;
    const shade=item.shell?body:active?goldLight:system==="skeletal"?gold:blue;
    ctx.globalAlpha=item.shell ? .22 : active ? 1 : .96;
    ctx.lineCap="round";ctx.lineJoin="round";
    if(item.type==="line"){
      const a=p(item.a),b=p(item.b);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.lineWidth=item.r*scale*2;ctx.strokeStyle=shade;ctx.stroke();
      if (!item.shell) hits.push({name:item.name,a,b,r:Math.max(7,item.r*scale)});
    }else{
      const center=p([item.x,item.y,item.z]),a=angle*Math.PI/180;
      const rx=Math.sqrt(item.rx**2*Math.cos(a)**2+item.rz**2*Math.sin(a)**2)*scale,ry=item.ry*scale;
      ctx.beginPath();ctx.ellipse(center.x,center.y,rx,ry,0,0,Math.PI*2);
      const gradient=ctx.createRadialGradient(center.x-rx*.25,center.y-ry*.28,0,center.x,center.y,Math.max(rx,ry));
      gradient.addColorStop(0,shade);gradient.addColorStop(1,item.shell?body:active?gold:background);ctx.fillStyle=gradient;ctx.fill();ctx.strokeStyle=shade;ctx.lineWidth=active?2.5:1;ctx.stroke();
      if (!item.shell)hits.push({name:item.name,a:center,b:center,r:Math.max(7,Math.min(rx,ry))});
    }
  }
  ctx.globalAlpha=1; return hits;
}
function distance(p,a,b){const dx=b.x-a.x,dy=b.y-a.y,den=dx*dx+dy*dy;const t=den?Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/den)):0;return Math.hypot(p.x-a.x-t*dx,p.y-a.y-t*dy);}
export function HumanExplorer() {
  const [system,setSystem]=useState("organs"),[angle,setAngle]=useState(0),[zoom,setZoom]=useState(1),[selected,setSelected]=useState("Brain");
  const canvas=useRef(null),hit=useRef([]),drag=useRef(null);
  const current=SYSTEMS[system],structures=[...new Map(current.items.map(x=>[x.name,x])).values()];
  const detail=structures.find(x=>x.name===selected);
  useEffect(()=>{
    const node=canvas.current;if(!node)return;
    const render=()=>{const rect=node.getBoundingClientRect();const dpr=Math.min(window.devicePixelRatio||1,2);node.width=Math.max(1,Math.round(rect.width*dpr));node.height=Math.max(1,Math.round(rect.height*dpr));hit.current=drawBody(node,system,angle,zoom,selected);};
    render();const ro=typeof ResizeObserver!=="undefined"?new ResizeObserver(render):null;ro?.observe(node);
    // Redraw when the theme changes, even without a size change.
    const root=node.closest(".ascend-root");const mo=root&&typeof MutationObserver!=="undefined"?new MutationObserver(render):null;mo?.observe(root,{attributes:true,attributeFilter:["class"]});
    return()=>{ro?.disconnect();mo?.disconnect();};
  },[system,angle,zoom,selected]);
  const chooseSystem=id=>{setSystem(id);setSelected(SYSTEMS[id].items[0].name);};
  const pointerDown=e=>{drag.current={x:e.clientX,angle,moved:false};e.currentTarget.setPointerCapture?.(e.pointerId);};
  const pointerMove=e=>{if(!drag.current)return;const dx=e.clientX-drag.current.x;if(Math.abs(dx)>4)drag.current.moved=true;if(drag.current.moved)setAngle(((drag.current.angle+dx*.8)%360+360)%360);};
  const pointerUp=e=>{const d=drag.current;drag.current=null;if(!d||d.moved)return;const rect=e.currentTarget.getBoundingClientRect(),point={x:(e.clientX-rect.left)*e.currentTarget.width/rect.width,y:(e.clientY-rect.top)*e.currentTarget.height/rect.height};const target=[...hit.current].reverse().find(v=>distance(point,v.a,v.b)<=v.r);if(target)setSelected(target.name);};
  return <section className="card vl-explorer" aria-label="Schematic 3D human explorer">
    <div className="vl-heading"><div><span className="vl-kicker">Anatomy explorer</span><h2>Explore the human body</h2></div><span className="vl-count">Schematic 3D</span></div>
    <div className="vl-tabs" role="group" aria-label="Body systems">{Object.entries(SYSTEMS).map(([id,v])=><button type="button" key={id} aria-pressed={system===id} onClick={()=>chooseSystem(id)}>{v.title}</button>)}</div>
    <div className="vl-body-grid"><div className="vl-viewport">
      <div className="vl-orientation">{angle<45||angle>315?"Anterior":angle<135?"Oblique / lateral":angle<225?"Posterior":"Oblique / lateral"} · {Math.round(angle)}°</div>
      <canvas ref={canvas} onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerUp} onPointerCancel={()=>{drag.current=null;}} aria-label="Rotatable schematic body. Use the rotation slider and structure buttons to explore."/>
      <div className="vl-rotate"><label>Rotate <input aria-label="Rotate model" type="range" min="0" max="360" value={angle} onChange={e=>setAngle(Number(e.target.value))}/></label><label>Zoom <input aria-label="Zoom model" type="range" min="0.75" max="1.4" step="0.05" value={zoom} onChange={e=>setZoom(Number(e.target.value))}/></label><button type="button" className="btn btn-g btn-sm" onClick={()=>{setAngle(0);setZoom(1);}}>Reset view</button></div>
      <p className="vl-note">Drag horizontally to rotate; select a structure or use the list.</p>
    </div><div className="vl-inspector"><h3>{current.title}</h3><div className="vl-structures" role="group" aria-label="Structures">{structures.map(s=><button type="button" key={s.name} aria-pressed={selected===s.name} onClick={()=>setSelected(s.name)}>{s.name}</button>)}</div><div className="vl-stage" aria-live="polite"><h4>{detail?.name}</h4><p>{detail?.description}</p></div></div></div>
    <p className="vl-note">Original simplified 3D shapes for orientation and function; not anatomically exact, to scale, or a substitute for the illustrated Atlas.</p>
    {current.mechanism && <MechanismPlayer key={current.mechanism} mechanism={MECHANISMS.find(m=>m.id===current.mechanism)}/>}
  </section>;
}

export default function VisualLab({app,courses=[],topics={}}) {
  const contextualStations=stationsForTopic(app.courseId,app.topicId);
  const matchedMechanism=mechanismForTopic(app.topicTitle);
  const relevant=app.courseId==="an2"&&[0,1].includes(app.topicId);
  const regional=app.courseId==="an2"&&[2,3,4,5,6,7,8,9,10,11].includes(app.topicId);
  const [tab,setTab]=useState(()=>micrographForTopic(app.courseId,app.topicId)?"histology":relevant?"anatomy":regional?"regions":contextualStations.length?"practicals":animationForTopic(app.courseId,app.topicId)?"topic-animations":matchedMechanism?"flows":"regions");
  const [mechanism,setMechanism]=useState(matchedMechanism?.id||"circulation");
  return <div className="view vl-lab">
    <button type="button" className="back" onClick={()=>app.courseId!=null&&app.topicId!=null?app.go("topic",{courseId:app.courseId,topicId:app.topicId}):app.go("home")}>← Back</button>
    <header className="vl-lab-header"><span className="vl-kicker">ASCEND Visual Lab</span><h1>See the mechanism in action.</h1><p>Rotate the body, inspect a structure and follow a physiological process one step at a time.</p></header>
    <div className="vl-tabs" role="group" aria-label="Visual lab mode"><button type="button" aria-pressed={tab==="anatomy"} onClick={()=>setTab("anatomy")}>Abdominal dissection</button><button type="button" aria-pressed={tab==="body"} onClick={()=>setTab("body")}>Body overview</button><button type="button" aria-pressed={tab==="regions"} onClick={()=>setTab("regions")}>Regional 3D atlas</button><button type="button" aria-pressed={tab==="plates"} onClick={()=>setTab("plates")}>Reference plates</button><button type="button" aria-pressed={tab==="histology"} onClick={()=>setTab("histology")}>Histology slides</button><button type="button" aria-pressed={tab==="topic-animations"} onClick={()=>setTab("topic-animations")}>Topic animations</button><button type="button" aria-pressed={tab==="flows"} onClick={()=>setTab("flows")}>Mechanism animations</button><button type="button" aria-pressed={tab==="practicals"} onClick={()=>setTab("practicals")}>Interactive practicals</button><button type="button" onClick={()=>app.go("atlas")}>Illustrated Atlas →</button></div>
    {(tab==="anatomy"||tab==="regions"||tab==="plates"||tab==="histology")&&<OfflineAtlas/>}
    {tab==="anatomy"?<AnatomyLab app={app}/>:tab==="body"?<HumanExplorer/>:tab==="regions"?<RegionalAnatomy app={app}/>:tab==="plates"?<ReferencePlates app={app}/>:tab==="histology"?<HistologyLab app={app}/>:tab==="topic-animations"?<TopicAnimationLibrary app={app} courses={courses} topics={topics}/>:tab==="practicals"?<InteractiveStations initial={contextualStations[0]?.id}/>:<><div className="vl-tabs" role="group" aria-label="Mechanisms">{MECHANISMS.map(m=><button type="button" key={m.id} aria-pressed={mechanism===m.id} onClick={()=>setMechanism(m.id)}>{m.title}</button>)}</div><MechanismPlayer key={mechanism} mechanism={MECHANISMS.find(m=>m.id===mechanism)}/></>}
  </div>;
}
