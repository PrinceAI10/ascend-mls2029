import fs from "node:fs";
import assert from "node:assert/strict";
const source = fs.readFileSync(new URL("../src/progressSync.js",import.meta.url),"utf8");
const { createProgressSync, readingAwardId } = await import("data:text/javascript;base64,"+Buffer.from(source).toString("base64"));
const makeStorage = () => {
  const values = new Map();
  return { get length(){return values.size},key:i=>[...values.keys()][i] ?? null,
    getItem:k=>values.has(k)?values.get(k):null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)};
};
const storage = makeStorage();
const states = new Map();
let offline=false, dropReply=false, delay=0;
let concurrent=0, maxConcurrent=0;
const db = {
  async rpc(name,{p_id,p_snapshot,p_events,p_base_xp}) {
    assert.equal(name,"ascend_sync_progress_v2");
    if (offline) return {error:{message:"Offline"}};
    concurrent++; maxConcurrent=Math.max(maxConcurrent,concurrent);
    if(delay) await new Promise(r=>setTimeout(r,delay));
    // Model an atomic SQL transaction, not a live database engine.
    const previous = states.get(p_id) || {xp:p_base_xp,xpEventsV2:{}};
    const ledger={...previous.xpEventsV2};
    let xp=previous.xp;
    for(const event of p_events){
      if (!(event.id in ledger)){ledger[event.id]=event.amount;xp+=event.amount}
    }
    const result={...previous,...p_snapshot,xp,xpEventsV2:ledger,xpSyncV2:true};
    states.set(p_id,result);
    concurrent--;
    if(dropReply){dropReply=false;return {error:{message:"Response lost after server commit"}}}
    return {data:{progress:structuredClone(result),acknowledged:p_events.map(e=>e.id)}};
  }
};
const snap=(xp,name="Test")=>({name,xp,streak:5,completed:{}});
const event=(id,amount,kind="quiz")=>({id,amount,kind});
const a=createProgressSync(db,()=>storage);
await a.save("user-a",snap(100));
assert.equal(states.get("user-a").xp,100);
// Two rapid writes on the same tab: no loss from stale non-XP metadata.
delay=10;
const p1=a.save("user-a",snap(120),event("quiz:1",20));
const p2=a.save("user-a",snap(150),event("quiz:2",30));
await Promise.all([p1,p2]);
assert.equal(states.get("user-a").xp,150);
assert.equal(maxConcurrent,1);
await a.save("user-a",snap(150),event("quiz:2",30));
assert.equal(states.get("user-a").xp,150);
assert.equal(a.stats("user-a").pending,0);
// A metadata-only save must not lower earned XP.
await a.save("user-a",snap(100));
assert.equal(states.get("user-a").xp,150);
// Offline queue persists after a new instance/reload.
offline=true;
await a.save("user-a",snap(165),event("read:2026-12-20:bch:3",15,"read"));
assert.equal(a.stats("user-a").pending,1);
const b=createProgressSync(db,()=>storage);
assert.equal(b.restore("user-a",states.get("user-a")).xp,165);
offline=false; await b.flush("user-a");
assert.equal(states.get("user-a").xp,165);
// If the server committed but its response was lost, retry is idempotent.
dropReply=true;
await b.save("user-a",snap(175),event("quiz:3",10));
assert.equal(states.get("user-a").xp,175);
assert.equal(b.stats("user-a").pending,1);
assert.equal(b.restore("user-a",states.get("user-a")).xp,175);
await b.flush("user-a");
assert.equal(states.get("user-a").xp,175);
assert.equal(b.stats("user-a").pending,0);
// Different accounts using one device must not share activity IDs or outbox.
const c=createProgressSync(db,()=>storage);
const read=readingAwardId("2026-12-20","bch","3");
await c.save("user-b",snap(10,"Other student"));
assert.equal(c.hasAward("user-b",read,states.get("user-b")),false);
await c.save("user-b",snap(25),event(read,15,"read"));
assert.equal(states.get("user-b").xp,25);
assert.equal(states.get("user-a").xp,175);
// Two independent devices, distinct IDs, each reading a stale baseline.
const storage2=makeStorage(), storage3=makeStorage();
const device1=createProgressSync(db,()=>storage2), device2=createProgressSync(db,()=>storage3);
await Promise.all([
  device1.save("user-a",snap(182),event("quiz:device1",7)),
  device2.save("user-a",snap(184),event("quiz:device2",9))
]);
assert.equal(states.get("user-a").xp,191);
// Duplicate one-time reward on independent devices is applied once.
await Promise.all([
  device1.save("user-a",snap(211),event("daily:2026-12-21",20,"daily")),
  device2.save("user-a",snap(211),event("daily:2026-12-21",20,"daily"))
]);
assert.equal(states.get("user-a").xp,211);
console.log("PASS: rapid saves, retries, offline/reload recovery, lost response, account separation, simultaneous devices, one-time award deduplication.");

// Late/stale cloud response must not hide a previously confirmed reward.
const confirmed = structuredClone(states.get("user-a"));
const stale = { ...confirmed, xp:confirmed.xp - 20, xpEventsV2:{...confirmed.xpEventsV2} };
delete stale.xpEventsV2["daily:2026-12-21"];
device1.restore("user-a",confirmed);
assert.equal(device1.restore("user-a",stale).xp,confirmed.xp);
// Shared-storage acknowledgment removes the first tab's cached pending award.
const shared=makeStorage(), t1=createProgressSync(db,()=>shared), t2=createProgressSync(db,()=>shared);
offline=true;
await t1.save("shared-user",snap(110),event("quiz:shared",10));
assert.equal(t1.stats("shared-user").pending,1);
offline=false;
await t2.flush("shared-user");
assert.equal(t1.stats("shared-user").pending,0);
assert.equal(t1.restore("shared-user",states.get("shared-user")).xp,110);
console.log("PASS: stale acknowledged response and cross-tab cached outbox recovery.");
