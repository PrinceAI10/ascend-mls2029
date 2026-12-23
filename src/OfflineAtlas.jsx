import React,{useState,useEffect,useRef} from "react";
import {REGION_DATA} from "./regionData";
import {REFERENCE_PLATES} from "./ReferencePlates";
import {MICROGRAPHS} from "./HistologyLab";
export const ATLAS_CACHE="ascend-v9-assets";
export const atlasFiles=()=>[
 "abdomen/abdomen.meshpack","abdomen/SOURCES.txt","abdomen/psoas-minor.png",
 ...["posterior","renal","superficial","vessels","visceral"].map(x=>"abdomen/"+x+"-preview.png"),
 ...Object.keys(REGION_DATA).flatMap(x=>["regions/"+x+".meshpack","regions/"+x+"-preview.png"]),
 "regions/SOURCES.txt","regions/LICENSE.txt","regions/region-manifest.json",
 ...REFERENCE_PLATES.map(p=>"plates/"+p.id+".png"),"plates/SOURCES.txt",
 ...MICROGRAPHS.map(p=>"histology/"+p.image),"histology/SOURCES.txt"
].map(x=>(process.env.PUBLIC_URL||"")+"/anatomy/"+x);
export function validAtlasResponse(res,path){if(!res?.ok)return false;const type=(res.headers.get("content-type")||"").toLowerCase();if(type.includes("text/html")||!type)return false;if(/\.(png|jpe?g)$/i.test(path))return type.startsWith("image/");if(path.endsWith(".meshpack"))return !type.startsWith("text/");return true;}
export default function OfflineAtlas(){
 const [saved,setSaved]=useState(0),[status,setStatus]=useState(""),[busy,setBusy]=useState(false),stop=useRef(false),active=useRef(true);
 const supported=typeof window!=="undefined"&&window.isSecureContext&&typeof caches!=="undefined";
 const files=atlasFiles();
 async function count(){if(!supported)return;try{const hits=await Promise.all(files.map(async p=>validAtlasResponse(await caches.match(p,{cacheName:ATLAS_CACHE}),p)));if(active.current)setSaved(hits.filter(Boolean).length);}catch{}}
 useEffect(()=>{active.current=true;count();return()=>{active.current=false;stop.current=true;};},[]);
 async function save(){if(busy||!supported)return;stop.current=false;setBusy(true);setStatus("");try{const cache=await caches.open(ATLAS_CACHE);for(const p of files){if(stop.current||!active.current)break;if(validAtlasResponse(await cache.match(p),p))continue;const res=await fetch(p,{cache:"reload"});if(!validAtlasResponse(res,p))throw Error("An anatomy asset could not be downloaded: "+p.split("/").pop());await cache.put(p,res.clone());await count();}if(active.current)setStatus(stop.current?"Download paused. Resume whenever you are ready.":"Atlas assets saved in this browser. Offline use also requires the app and account session to load.");}catch(e){if(active.current)setStatus(e.message||"Unable to save assets. Retry on a network connection.");}finally{if(active.current){await count();setBusy(false);}}}
 return <details className="card as-offline"><summary>Make anatomy available offline</summary><p>Save the anatomy models, preview images and microscopy slides on this device. This uses approximately 35 MB of storage and data; Wi-Fi is recommended.</p>{supported?<><progress max={files.length} value={saved} aria-label="Atlas assets cached"/><p>{saved}/{files.length} assets saved</p><div className="as-micro-controls"><button type="button" className="btn btn-a btn-sm" disabled={busy||saved===files.length} onClick={save}>{saved===files.length?"Assets saved":saved?"Resume download":"Save offline assets"}</button>{busy&&<button type="button" className="btn btn-g btn-sm" onClick={()=>{stop.current=true;setStatus("Pausing after current file…");}}>Pause</button>}</div></>:<p>Offline storage is not available in this browser. Try an HTTPS installation of ASCEND.</p>}{status&&<p role="status">{status}</p>}</details>
}
