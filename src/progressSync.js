// ASCEND durable, account-scoped progress queue.
// An award has a unique ID; retries send that same ID and the server awards it
// once. Each award has its own storage key so parallel tabs cannot overwrite
// one another's unsent awards. A separate latest snapshot per tab accompanies it.
export function newAttemptId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  return Date.now().toString(36) + "-" + Math.random().toString(36).slice(2) + "-" + Math.random().toString(36).slice(2);
}
export const xpNumber = (n) => Number.isFinite(Number(n)) ? Math.max(0, Math.floor(Number(n))) : 0;
export const readingAwardId = (day, course, topic) => "read:" + day + ":" + course + ":" + topic;
export function createProgressSync(client, storageProvider = () => window.localStorage) {
  const tab = newAttemptId();
  const flights = new Map();
  const memory = new Map();
  const listeners = new Set();
  const lastConfirmed = new Map();
  const volatileKeys = new Set();
  const root = uid => "ascend_sync_v2:" + encodeURIComponent(uid) + ":";
  function put(key, value) {
    const raw = JSON.stringify(value);
    memory.set(key, raw);
    try { storageProvider().setItem(key, raw); volatileKeys.delete(key); } catch { volatileKeys.add(key); }
  }
  function entries(prefix) {
    const values = new Map();
    let storageReadable = false;
    try {
      const storage = storageProvider();
      for (let i = 0; i < storage.length; i++) {
        const key = storage.key(i);
        if (key && key.startsWith(prefix)) {
          const raw = storage.getItem(key);
          if (raw !== null) values.set(key, raw);
        }
      }
      storageReadable = true;
    } catch {}
    // Persisted keys removed by another tab were already acknowledged.
    // Only fall back to memory for genuinely unsaved writes/storage failures.
    memory.forEach((value, key) => {
      if (!key.startsWith(prefix)) return;
      if (volatileKeys.has(key) || !storageReadable) values.set(key, value);
      else if (!values.has(key)) memory.delete(key);
    });
    return Array.from(values, ([key, raw]) => {
      try { return { key, raw, value: JSON.parse(raw) }; } catch { return null; }
    }).filter(e => e && e.value);
  }
  function drop(entry) {
    if (memory.get(entry.key) === entry.raw) { memory.delete(entry.key); volatileKeys.delete(entry.key); }
    try {
      const storage = storageProvider();
      if (storage.getItem(entry.key) === entry.raw) storage.removeItem(entry.key);
    } catch {}
  }
  function pending(uid) { return entries(root(uid) + "award:"); }
  function snapshots(uid) { return entries(root(uid) + "snapshot:"); }
  function stats(uid) {
    return { pending: pending(uid).length, unsaved: snapshots(uid).length > 0, volatile: Array.from(volatileKeys).some(k=>k.startsWith(root(uid))), error: "" };
  }
  function emit(uid, result) { listeners.forEach(fn => { try { fn(uid, result); } catch {} }); }
  const unpack = (p) => {
    const { xpEventsV2, xpSyncV2, adminXpLocked, ...rest } = p || {};
    return rest;
  };
  function hasAward(uid, id, progress) {
    if (!id || !uid) return false;
    return Object.prototype.hasOwnProperty.call(progress?.xpEventsV2 || {}, id) ||
      Object.prototype.hasOwnProperty.call(lastConfirmed.get(uid)?.xpEventsV2 || {}, id) ||
      pending(uid).some(e => e.value.id === id);
  }
  function rememberConfirmed(uid, incoming) {
    if (!incoming?.xpSyncV2) return incoming;
    const known = lastConfirmed.get(uid);
    // Atomic server ledger is append-only. A late response missing an ID
    // already confirmed in this session is an older snapshot, not a loss.
    if (known?.xpSyncV2 && Object.keys(known.xpEventsV2 || {}).some(id =>
      !Object.prototype.hasOwnProperty.call(incoming.xpEventsV2 || {},id))) return known;
    lastConfirmed.set(uid,incoming);
    return incoming;
  }
  function restore(uid, cloud) {
    // Retained snapshots also recover notes/bookmarks/assessments from a
    // temporarily failed save. Never count a pending award already committed.
    if (cloud?.xpSyncV2) cloud = rememberConfirmed(uid, cloud);
    const list = snapshots(uid).sort((a,b) => b.value.at - a.value.at);
    const base = list[0]?.value.snapshot || {};
    const merged = { ...(cloud || {}), ...base };
    for (const key of ["dailyDone","visitDays","completed","frozenDays","scores","passcoScores","vitroAttempts"]) {
      merged[key] = { ...(cloud?.[key] || {}), ...(base[key] || {}) };
    }
    const ledger = cloud?.xpEventsV2 || {};
    const unacknowledged = pending(uid).filter(e => !Object.prototype.hasOwnProperty.call(ledger, e.value.id));
    const unackedXp = unacknowledged.reduce((n,e) => n + xpNumber(e.value.amount),0);
    const storedBase = list[0]?.value.baseXp || 0;
    merged.xp = Math.max(xpNumber(cloud?.xp), cloud?.xpSyncV2 ? 0 : xpNumber(storedBase)) + unackedXp;
    if (!cloud?.xpSyncV2 && !unacknowledged.length) merged.xp = Math.max(merged.xp, xpNumber(base.xp));
    merged.xpEventsV2 = ledger;
    merged.xpSyncV2 = !!cloud?.xpSyncV2;
    return merged;
  }
  async function flush(uid) {
    if (!uid) return null;
    if (flights.has(uid)) return flights.get(uid);
    const job = (async () => {
      while (true) {
        const ss = snapshots(uid).sort((a,b)=>a.value.at-b.value.at);
        const awards = pending(uid);
        if (!ss.length && !awards.length) return null;
        let latest = ss[0]?.value;
        if (!latest) {
          // A separate tab may have acknowledged its snapshot before a new
          // award arrived. Don't send a blank snapshot over real progress.
          const confirmed = lastConfirmed.get(uid);
          if (!confirmed) return null;
          latest = { snapshot: unpack(confirmed), baseXp: confirmed.xp, at: Date.now() };
        }
        const batch = awards.slice(0, 100);
        emit(uid, {...stats(uid), saving:true});
        try {
          const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
          const timeout = controller ? setTimeout(() => controller.abort(),20000) : null;
          let response;
          try {
            let request = client.rpc("ascend_sync_progress_v2", {
              p_id: uid, p_snapshot: latest.snapshot, p_events: batch.map(e => e.value),
              p_base_xp: xpNumber(latest.baseXp)
            });
            if (controller && typeof request.abortSignal === "function") request = request.abortSignal(controller.signal);
            response = await request;
          } finally { if (timeout) clearTimeout(timeout); }
          const {data,error} = response;
          if (error) throw error;
          if (!data || !data.progress || !Array.isArray(data.acknowledged)) throw new Error("Unexpected progress sync response");
          const confirmed = rememberConfirmed(uid, data.progress);
          const ack = new Set(data.acknowledged);
          // Leave new writes and unacknowledged IDs in the queue.
          batch.forEach(entry => { if (ack.has(entry.value.id)) drop(entry); });
          if (ss[0]) drop(ss[0]);
          const stillPending = pending(uid);
          const result = restore(uid, confirmed);
          emit(uid, { ...stats(uid), saving:false, progress:result, committed: data.progress });
          if (batch.some(entry => !ack.has(entry.value.id))) throw new Error("Server did not acknowledge every award");
          if (!snapshots(uid).length && !stillPending.length) return result;
        } catch (error) {
          emit(uid, {...stats(uid),saving:false,error:error?.message || "Synchronization failed"});
          return null; // retry on reconnect/next save; never drop unsent events
        }
      }
    })();
    flights.set(uid, job);
    try { return await job; } finally { flights.delete(uid); }
  }
  function save(uid, snapshot, awards = []) {
    if (!uid || !snapshot) return Promise.resolve(null);
    const incoming = Array.isArray(awards) ? awards : [awards];
    // Save immutable, unique award entries. Use first-writer wins within a tab.
    for (const award of incoming) {
      if (!award?.id || hasAward(uid,award.id,snapshot)) continue;
      const amount = xpNumber(award.amount);
      if (amount <= 0) continue;
      put(root(uid) + "award:" + encodeURIComponent(award.id), {id:award.id,amount,kind:award.kind,at:Date.now()});
    }
    const alreadyCommitted = lastConfirmed.get(uid)?.xpEventsV2 || snapshot.xpEventsV2 || {};
    const totalPending = pending(uid).filter(e => !Object.prototype.hasOwnProperty.call(alreadyCommitted,e.value.id)).reduce((n,e)=>n+xpNumber(e.value.amount),0);
    put(root(uid)+"snapshot:"+tab, {snapshot:unpack(snapshot), at:Date.now(),baseXp:Math.max(0,xpNumber(snapshot.xp)-totalPending)});
    emit(uid, {...stats(uid),saving:true});
    return flush(uid);
  }
  return {save,flush,restore,hasAward,stats,subscribe(fn){listeners.add(fn);return()=>listeners.delete(fn);}};
}
