// speech.js
// ------------------------------------------------------------
// One shared speech engine for the whole app.
//
//   speak(text, opts)       — cancel anything current, speak this,
//                             call back when done.
//   speakQueued(text, opts) — if something is speaking, wait your
//                             turn; then speak.
//
// This version is a hard rewrite. It fixes three things that
// the previous versions got wrong:
//
//   1. speak() supports a `chunks` array and joins all chunks
//      into ONE utterance. No cancel between chunks. No gap.
//      onStart fires once, onEnd fires once.
//
//   2. Watchdog timers are set to values that cannot fire before
//      speech has had a chance to start. Startup = 15s. Finish =
//      words*2.5s + 5s. Nobody's voice is that slow.
//
//   3. speakQueued() and speak() share the voice cache, share the
//      keep-alive, and never fight each other. stopSpeaking()
//      clears every piece of state so the next call starts clean.
// ------------------------------------------------------------

const FEMALE_HINTS = [
  "female", "zira", "samantha", "victoria", "susan", "karen", "moira",
  "tessa", "fiona", "google us english", "google uk english female",
  "aria", "jenny", "sonia", "libby", "hazel", "salli", "joanna", "amy",
];

const MALE_HINTS = [
  "male", "david", "mark", "daniel", "alex", "fred",
  "google uk english male", "guy", "ryan", "tom", "matthew",
  "brian", "arthur", "george",
];

// Voice list is expensive to fetch and arrives asynchronously
// (voiceschanged). Cache it once and reuse forever.
let voicesCache = null;

// Resolved voice per gender. Once we know which voice the device
// will use for "male" and "female", we never await pickVoice()
// again. That await is what closes the mobile audio session
// between calls, and skipping it is what stops the stutter.
const voiceByGender = { male: undefined, female: undefined };

// Identity token for the current speak() call. Every new speak()
// bumps this, and every stopSpeaking() bumps it. The mobile piece
// sequencer checks its own captured token before speaking each
// piece - if the token has moved on, the sequence abandons itself
// instead of continuing to speak a step the user has already left.
let speakToken = 0;

function getVoices() {
  return new Promise((resolve) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      resolve([]);
      return;
    }
    const existing = window.speechSynthesis.getVoices();
    if (existing && existing.length) {
      voicesCache = existing;
      resolve(existing);
      return;
    }
    if (voicesCache) {
      resolve(voicesCache);
      return;
    }
    let timer;
    let settled = false;

    const finish = (voices) => {
      if (settled) return;
      settled = true;

      window.speechSynthesis.removeEventListener(
        "voiceschanged",
        onChange
      );

      window.clearTimeout(timer);

      if (voices.length) voicesCache = voices;
      resolve(voices);
    };

    const onChange = () => {
      const voices = window.speechSynthesis.getVoices() || [];
      if (voices.length) finish(voices);
    };

    window.speechSynthesis.addEventListener(
      "voiceschanged",
      onChange
    );

    timer = window.setTimeout(() => {
      finish(window.speechSynthesis.getVoices() || []);
    }, 1200);
  });
}

async function pickVoice(gender) {
  let g = gender;
  if (g == null) {
    try {
      g = localStorage.getItem("ascend_voice_gender") || "female";
    } catch {
      g = "female";
    }
  }
  const voices = await getVoices();
  if (!voices.length) return null;

  const english = voices.filter((v) => /^en/i.test(v.lang));
  const pool = english.length ? english : voices;
  const hints = g === "male" ? MALE_HINTS : FEMALE_HINTS;
  const nameMatches = (v) =>
    hints.some((h) => v.name.toLowerCase().includes(h));

  const enhanced = pool.find(
    (v) => nameMatches(v) && /enhanced|premium/i.test(v.name)
  );
  if (enhanced) return enhanced;

  const local = pool.find(
    (v) => nameMatches(v) && v.localService === true
  );
  if (local) return local;

  const named = pool.find(nameMatches);
  if (named) return named;

  return pool[0] || null;
}

function readGender() {
  try {
    return localStorage.getItem("ascend_voice_gender") || "female";
  } catch {
    return "female";
  }
}

// ------------------------------------------------------------
// Chrome keep-alive.
//
// Chromium cuts off utterances longer than ~15 seconds unless
// something nudges the queue. pause()+resume() every 3 seconds
// prevents that. Desktop-only: on Android the nudge is audible.
// Singleton so two callers can't run two competing keep-alives.
// ------------------------------------------------------------
// Keep-alive is gone entirely. Mobile long-utterance stability
// is handled by the sentence-sequencer inside speak() below,
// which never needs to nudge the engine.
function startKeepAlive() {}
function stopKeepAlive() {}

// ------------------------------------------------------------
// Pause/resume on tab visibility.
// ------------------------------------------------------------
const visibility = {
  installed: false,
  pausedByUs: false,
  currentText: null,
};

function installVisibilityHandler() {
  if (visibility.installed) return;
  if (typeof document === "undefined") return;
  visibility.installed = true;

  document.addEventListener("visibilitychange", () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

    if (document.visibilityState === "hidden") {
      if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
        try { window.speechSynthesis.pause(); } catch {}
        visibility.pausedByUs = true;
      }
      return;
    }

    if (!visibility.pausedByUs) return;
    visibility.pausedByUs = false;
    const resumeText = visibility.currentText;
    // Never try to resume. On iOS Safari, on Android Chrome, and
    // on desktop Chrome, resume() after more than a few seconds
    // produces silence or a stutter. The only reliable recovery
    // is to cancel and re-speak the line from its start.
    try { window.speechSynthesis.cancel(); } catch {}
    visibility.currentText = null;
    if (resumeText) {
      speak(resumeText, {});
    }
  });
}

// ------------------------------------------------------------
// speak(text, { chunks, onStart, onEnd, rate, gender })
//
// If `chunks` is provided, the array's text fields are joined
// into ONE utterance. The engine speaks it continuously. No
// cancel between chunks. onStart fires once, onEnd fires once.
//
// If `chunks` is not provided, `text` is spoken as a single
// utterance. That path is what Atlas and VITRO use.
// ------------------------------------------------------------
// ------------------------------------------------------------
// speak(text, { onStart, onEnd, rate, gender })
//
// On desktop, this is one utterance, plain speak/onstart/onend.
// That's the shape that already works on the laptop, unchanged.
//
// On mobile, this splits the text into sentence-bounded pieces
// and speaks them as a sequence. Each piece is short enough
// that no mobile engine cuts it off. Between pieces there is
// no cancel() - the engine queues each new utterance behind
// the previous one, which is what produces continuous audio
// without the keep-alive tick.
//
// On any platform, if onend does not fire within the watchdog
// window for a piece, that piece is force-finished and the
// sequence advances. That's the safety net that catches the
// "silent onend" bug.
// ------------------------------------------------------------

// Split into sentence-sized pieces. Kept short on purpose -
// anything longer than ~20 seconds risks being cut off by
// Android Chrome or iOS Safari, both of which are the two
// engines this path exists to protect.
function _splitSentences(text) {
  const s = String(text || "").replace(/\s+/g, " ").trim();
  if (!s) return [];
  // Split on sentence-enders, keeping the punctuation with the
  // preceding clause. Falls back to comma-splitting if a single
  // "sentence" is still very long.
  const rough = s.split(/(?<=[.!?])\s+(?=[A-Z"'(])/g);
  const out = [];
  for (const piece of rough) {
    const t = piece.trim();
    if (!t) continue;
    if (t.split(/\s+/).length <= 40) {
      out.push(t);
      continue;
    }
    // Long piece - split further on commas/semicolons.
    const parts = t.split(/(?<=[,;])\s+/g);
    let buf = "";
    for (const p of parts) {
      const candidate = buf ? buf + " " + p : p;
      if (candidate.split(/\s+/).length > 40 && buf) {
        out.push(buf);
        buf = p;
      } else {
        buf = candidate;
      }
    }
    if (buf) out.push(buf);
  }
  return out;
}

function _isMobileUA() {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent || "";
  return /Android|iPhone|iPad|iPod|Mobile|Silk|Kindle/i.test(ua);
}

function speak(text, { onStart, onEnd, rate = 1, gender = null } = {}) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    if (onEnd) onEnd();
    return;
  }

  const fullText = String(text || "").trim();
  if (!fullText) {
    if (onEnd) onEnd();
    return;
  }

  installVisibilityHandler();

  // Unconditional cancel. Same reasoning as before: some engines
  // report idle before the previous session is fully released.
  try { window.speechSynthesis.cancel(); } catch {}

  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    visibility.currentText = null;
    if (onEnd) onEnd();
  };

  const isMobile = _isMobileUA();

  // ---- DESKTOP PATH: one utterance, plain speak/onend. ----
  if (!isMobile) {
    const words = fullText.split(/\s+/).length;
    const finishMs = Math.max(12000, words * 2500 + 5000) / rate;
    const STARTUP_MS = 15000;

    let started = false;
    let finishTimer = null;
    let startupTimer = null;
    const clearTimers = () => {
      if (startupTimer) { clearTimeout(startupTimer); startupTimer = null; }
      if (finishTimer) { clearTimeout(finishTimer); finishTimer = null; }
    };

    (async () => {
      const g = gender || readGender();
      let voice = voiceByGender[g];
      if (voice === undefined) {
        voice = await pickVoice(g);
        voiceByGender[g] = voice || null;
      }
      if (finished) return;

      const utter = new SpeechSynthesisUtterance(fullText);
      if (voice) utter.voice = voice;
      if (g === "male") {
        utter.pitch = 0.9;
        utter.rate = 1.0 * rate;
      } else {
        utter.pitch = 1.05;
        utter.rate = 1.0 * rate;
      }

      const myToken = ++speakToken;
      utter.onstart = () => {
        if (myToken !== speakToken) return;
        started = true;
        if (startupTimer) { clearTimeout(startupTimer); startupTimer = null; }
        finishTimer = setTimeout(() => {
          if (myToken !== speakToken) return;
          if (!finished) { finished = true; clearTimers(); visibility.currentText = null; }
          if (onEnd) onEnd();
        }, finishMs);
        visibility.currentText = fullText;
        if (onStart) onStart();
      };
      utter.onend = () => {
        if (myToken !== speakToken) return;
        if (finished) return;
        finished = true;
        clearTimers();
        visibility.currentText = null;
        if (onEnd) onEnd();
      };
      utter.onerror = utter.onend;

      try { window.speechSynthesis.speak(utter); }
      catch { if (!finished) { finished = true; clearTimers(); } if (onEnd) onEnd(); return; }

      startupTimer = setTimeout(() => {
        startupTimer = null;
        if (!started) { if (!finished) { finished = true; clearTimers(); } if (onEnd) onEnd(); }
      }, STARTUP_MS);
    })();
    return;
  }

  // ---- MOBILE PATH: sequence of short utterances. ----
  const pieces = _splitSentences(fullText);
  if (pieces.length === 0) {
    if (onEnd) onEnd();
    return;
  }

  // Per-piece watchdog. A piece that never fires onend is
  // force-skipped so the sequence can't deadlock.
  const PER_PIECE_FLOOR_MS = 8000;
  const PER_WORD_MS = 800; // very generous; real TTS is ~500ms/word

  (async () => {
    // Capture this call's identity. If another speak() or a
    // stopSpeaking() bumps the global token before this sequence
    // finishes, the sequence abandons itself - it does not speak
    // any more pieces and does not fire onEnd.
    const myToken = ++speakToken;

    const g = gender || readGender();
    let voice = voiceByGender[g];
    if (voice === undefined) {
      voice = await pickVoice(g);
      voiceByGender[g] = voice || null;
    }
    // If a newer speak() or a stopSpeaking() has happened while
    // we awaited the voice, abandon.
    if (finished || myToken !== speakToken) return;

    let onStartFired = false;

    const speakPiece = (idx) => {
      // Every entry point into a piece checks the token first.
      // This is what makes "advance fast" cancel the previous
      // step's narration instead of letting it finish.
      if (finished || myToken !== speakToken) return;
      if (idx >= pieces.length) {
        finished = true;
        visibility.currentText = null;
        if (onEnd) onEnd();
        return;
      }

      const piece = pieces[idx];
      const words = piece.split(/\s+/).length;
      const pieceTimeoutMs = Math.max(PER_PIECE_FLOOR_MS, words * PER_WORD_MS) / rate;

      const utter = new SpeechSynthesisUtterance(piece);
      if (voice) utter.voice = voice;
      if (g === "male") {
        utter.pitch = 0.9;
        utter.rate = 1.0 * rate;
      } else {
        utter.pitch = 1.05;
        utter.rate = 1.0 * rate;
      }

      let pieceDone = false;
      let pieceTimer = null;

      const advance = () => {
        if (pieceDone) return;
        pieceDone = true;
        if (pieceTimer) { clearTimeout(pieceTimer); pieceTimer = null; }
        // Token check before scheduling the next piece. If the
        // user has already moved on, do not queue another piece.
        if (finished || myToken !== speakToken) return;
        // Small beat between pieces so the join sounds natural,
        // not spliced.
        setTimeout(() => speakPiece(idx + 1), 60);
      };

      utter.onstart = () => {
        if (myToken !== speakToken) return;
        if (!onStartFired) {
          onStartFired = true;
          visibility.currentText = fullText;
          if (onStart) onStart();
        }
      };
      utter.onend = advance;
      utter.onerror = advance;

      try {
        window.speechSynthesis.speak(utter);
      } catch {
        advance();
        return;
      }

      pieceTimer = setTimeout(advance, pieceTimeoutMs);
    };

    speakPiece(0);
  })();
}

// ------------------------------------------------------------
// speakQueued(text, { onEnd, onStart, rate, gender })
//
// If something is speaking, queue this line. If nothing is
// speaking, speak it now. A second call while a line is queued
// replaces the queued line (does not stack).
//
// Used by VITRO. A ticker enforces a 30s cap so the queue can
// never deadlock on a dropped onend.
// ------------------------------------------------------------
const queue = {
  currentUtter: null,
  currentStartedAt: 0,
  currentOnEnd: null,
  currentOnStart: null,
  currentText: null,
  queuedText: null,
  queuedOnEnd: null,
  queuedOnStart: null,
  ticker: null,
  idleTicks: 0,
};

const MAX_QUEUED_UTTER_MS = 30000;
const QUEUE_BEAT_MS = 350;

function queueTick() {
  if (!queue.currentUtter) {
    if (queue.queuedText) {
      const next = queue.queuedText;
      const nextCb = queue.queuedOnEnd;
      const nextStart = queue.queuedOnStart;
      queue.queuedText = null;
      queue.queuedOnEnd = null;
      queue.queuedOnStart = null;
      queue.currentOnEnd = nextCb;
      queue.currentOnStart = nextStart;
      setTimeout(() => speakQueuedNow(next), QUEUE_BEAT_MS);
      return;
    }
    queue.idleTicks++;
    if (queue.idleTicks > 3 && queue.ticker) {
      clearInterval(queue.ticker);
      queue.ticker = null;
      queue.idleTicks = 0;
    }
    return;
  }
  queue.idleTicks = 0;
  if (visibility.pausedByUs) return;
  const elapsed = Date.now() - queue.currentStartedAt;
  if (elapsed > MAX_QUEUED_UTTER_MS) {
    try { window.speechSynthesis.cancel(); } catch {}
    queue.currentUtter = null;
    const cutCb = queue.currentOnEnd;
    queue.currentOnEnd = null;
    if (cutCb) { try { cutCb(); } catch {} }
    if (queue.queuedText) {
      const next = queue.queuedText;
      const nextCb = queue.queuedOnEnd;
      queue.queuedText = null;
      queue.queuedOnEnd = null;
      setTimeout(() => {
        queue.currentOnEnd = nextCb;
        speakQueuedNow(next);
      }, QUEUE_BEAT_MS);
    }
  }
}

function queueStart() {
  if (queue.ticker) return;
  queue.idleTicks = 0;
  queue.ticker = setInterval(queueTick, 400);
}

function speakQueuedNow(text) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    if (queue.currentOnEnd) {
      const cb = queue.currentOnEnd;
      queue.currentOnEnd = null;
      try { cb(); } catch {}
    }
    return;
  }
  const clean = String(text || "").trim();
  if (!clean) {
    if (queue.currentOnEnd) {
      const cb = queue.currentOnEnd;
      queue.currentOnEnd = null;
      try { cb(); } catch {}
    }
    return;
  }
  const g = readGender();
  const utter = new SpeechSynthesisUtterance(clean);
     if (g === "male") {
      utter.pitch = 0.9;
      utter.rate = 1.0 * rate;
    } else {
      utter.pitch = 1.05;
      utter.rate = 1.0 * rate;
    }
  let voice = voiceByGender[g];
  if (voice === undefined) {
    pickVoice(g).then((v) => { voiceByGender[g] = v || null; });
  } else if (voice) {
    utter.voice = voice;
  }
  queue.currentUtter = utter;
  queue.currentStartedAt = Date.now();
  queue.currentText = clean;
  utter.onstart = () => {
    const cb = queue.currentOnStart;
    queue.currentOnStart = null;
    if (cb) { try { cb(); } catch {} }
  };
  utter.onend = () => {
    queue.currentUtter = null;
    const cb = queue.currentOnEnd;
    queue.currentOnEnd = null;
    if (cb) { try { cb(); } catch {} }
    if (queue.queuedText) {
      setTimeout(queueTick, QUEUE_BEAT_MS);
    }
  };
  utter.onerror = utter.onend;
  try {
    window.speechSynthesis.speak(utter);
    startKeepAlive();
  } catch {
    queue.currentUtter = null;
    if (queue.currentOnEnd) {
      const cb = queue.currentOnEnd;
      queue.currentOnEnd = null;
      try { cb(); } catch {}
    }
  }
}

function speakQueued(text, { onEnd, onStart, rate = 1, gender = null } = {}) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    if (onStart) onStart();
    if (onEnd) onEnd();
    return;
  }
  const clean = String(text || "").trim();
  if (!clean) {
    if (onStart) onStart();
    if (onEnd) onEnd();
    return;
  }

  installVisibilityHandler();
  queueStart();

  if (queue.currentUtter) {
    // If a line is already queued, fire its onEnd before replacing
    // it. Otherwise the caller waiting on that callback hangs.
    if (queue.queuedOnEnd && typeof queue.queuedOnEnd === "function") {
      const dropped = queue.queuedOnEnd;
      queue.queuedOnEnd = null;
      queue.queuedOnStart = null;
      try { dropped(); } catch {}
    }
    queue.queuedText = clean;
    queue.queuedOnEnd = typeof onEnd === "function" ? onEnd : null;
    queue.queuedOnStart = typeof onStart === "function" ? onStart : null;
    return;
  }

  queue.currentOnEnd = typeof onEnd === "function" ? onEnd : null;
  queue.currentOnStart = typeof onStart === "function" ? onStart : null;
  speakQueuedNow(clean);
}

// ------------------------------------------------------------
// stopSpeaking()
//
// Cancel everything: current utterance, queued utterance, the
// queue ticker, the keep-alive, the visibility flag.
// ------------------------------------------------------------
function stopSpeaking() {
  // Bump the token first, so any pending piece timeout in the
  // mobile sequencer sees the change and abandons itself the
  // moment it wakes up. This is what makes "leave the podcast
  // page" actually stop the narration, including on engines
  // where cancel() alone does not kill the current utterance.
  speakToken++;
  if (typeof window !== "undefined" && window.speechSynthesis) {
    try { window.speechSynthesis.cancel(); } catch {}
  }
  stopKeepAlive();
  queue.currentUtter = null;
  queue.queuedText = null;
  queue.currentOnEnd = null;
  queue.queuedOnEnd = null;
  queue.currentOnStart = null;
  queue.queuedOnStart = null;
  queue.currentText = null;
  if (queue.ticker) {
    clearInterval(queue.ticker);
    queue.ticker = null;
  }
  visibility.pausedByUs = false;
  visibility.currentText = null;
}

function isSpeaking() {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return false;
  try { return window.speechSynthesis.speaking; } catch { return false; }
}

export {
  speak,
  speakQueued,
  stopSpeaking,
  pickVoice,
  getVoices,
  isSpeaking,
};