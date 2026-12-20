import React, { useCallback, useEffect, useRef, useState } from "react";

const SEASON_DATES = {
  christmasStart: Date.UTC(2026, 11, 20),
  newYearStart: Date.UTC(2027, 0, 6),
  newYearEnd: Date.UTC(2027, 0, 16)
};

const SEEN_KEY = "ascend_seasonal_seen_v1";

const DECLARATIONS = [
  "I will show up, even on the difficult days.",
  "I learn with understanding, not fear.",
  "I am disciplined, focused and consistent.",
  "I choose progress over perfection.",
  "Every mistake is an opportunity to grow.",
  "I have the courage to tackle difficult topics.",
  "I am capable of mastering what challenges me.",
  "I will prepare intentionally and trust my hard work.",
  "I will uplift others as we rise together.",
  "I enter my examinations calm, prepared and determined."
];

function getSeasonalPhase(now = Date.now()) {
  const { christmasStart, newYearStart, newYearEnd } = SEASON_DATES;
  const key = new Date(now).toISOString().slice(0, 10);

  if (now >= christmasStart && now < newYearStart) {
    return { kind: "christmas", key };
  }

  if (now >= newYearStart && now < newYearEnd) {
    const day = Math.floor((now - newYearStart) / 86400000);
    return {
      kind: "newyear",
      key,
      day: day + 1,
      declaration: DECLARATIONS[day]
    };
  }

  return null;
}

function SeasonalParticles({ kind, ambient = false }) {
  const count = ambient ? 14 : 36;
  const className =
    "ascend-seasonal-particles" +
    (ambient ? " ascend-seasonal-ambient" : "") +
    (kind === "newyear" ? " is-newyear" : "");

  return (
    <div aria-hidden="true" className={className}>
      {Array.from({ length: count }, (_, i) => (
        <i
          key={i}
          style={{
            "--x": `${(i * 37 + 11) % 100}%`,
            "--size": `${3 + (i % 5)}px`,
            "--duration": `${9 + (i % 9)}s`,
            "--delay": `${-(i * 1.37)}s`,
            "--drift": `${((i * 17) % 100) - 50}px`
          }}
        />
      ))}
    </div>
  );
}

function AscendChristmasSanta() {
  return (
    <div className="ascend-santa" aria-hidden="true">
      <span className="ascend-santa-coat" />
      <span className="ascend-santa-face" />
      <span className="ascend-santa-beard" />
      <span className="ascend-santa-hat" />
      <span className="ascend-santa-brim" />
      <span className="ascend-santa-pom" />
    </div>
  );
}

export default function SeasonalExperience({ enabled = true }) {
  const [now, setNow] = useState(Date.now);
  const [seen, setSeen] = useState(() => {
    try {
      return localStorage.getItem(SEEN_KEY);
    } catch {
      return null;
    }
  });
  const dialogRef = useRef(null);

  useEffect(() => {
    if (!enabled) return undefined;

    const sync = () => setNow(Date.now());
    sync();

    const interval = window.setInterval(sync, 30000);
    document.addEventListener("visibilitychange", sync);

    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [enabled]);

  const phase = getSeasonalPhase(now);
  const phaseKey = phase ? phase.key : null;
  const shouldShow = Boolean(enabled && phaseKey && seen !== phaseKey);

  const dismiss = useCallback(() => {
    if (!phaseKey) return;
    try {
      localStorage.setItem(SEEN_KEY, phaseKey);
    } catch {
      // Storage can be unavailable in private or restricted browsers.
    }
    setSeen(phaseKey);
  }, [phaseKey]);

  useEffect(() => {
    if (!shouldShow) return undefined;
    const dialog = dialogRef.current;
    if (!dialog || !dialog.isConnected) return undefined;

    if (!dialog.open) {
      if (typeof dialog.showModal === "function") {
        dialog.showModal();
      } else {
        dialog.setAttribute("open", "");
      }
    }

    const timer = window.setTimeout(dismiss, 10000);

    return () => {
      window.clearTimeout(timer);
      if (dialog.open) {
        if (typeof dialog.close === "function") dialog.close();
        else dialog.removeAttribute("open");
      }
    };
  }, [shouldShow, dismiss]);

  if (!enabled || !phase) return null;
  const isChristmas = phase.kind === "christmas";

  return (
    <>
      <SeasonalParticles kind={phase.kind} ambient />

      {shouldShow && (
        <dialog
          ref={dialogRef}
          className="ascend-seasonal-dialog"
          aria-labelledby="ascend-seasonal-title"
          aria-describedby="ascend-seasonal-message"
          onCancel={(event) => {
            event.preventDefault();
            dismiss();
          }}
        >
          <SeasonalParticles kind={phase.kind} />
          <div className="ascend-seasonal-stage">
            <div className="ascend-seasonal-brand">ASCEND</div>

            {isChristmas ? (
              <AscendChristmasSanta />
            ) : (
              <div className="ascend-seasonal-year" aria-hidden="true">2027</div>
            )}

            <h1 id="ascend-seasonal-title" className="ascend-seasonal-title">
              {isChristmas ? "Merry Christmas!" : "Happy New Year!"}
            </h1>

            <p id="ascend-seasonal-message" className="ascend-seasonal-message">
              {isChristmas
                ? "May this Christmas bring you peace, joy, renewed strength and beautiful moments with the people you love."
                : "May 2027 be a year of wisdom, discipline, academic excellence and remarkable growth."}
            </p>

            {!isChristmas && (
              <div className="ascend-seasonal-declaration">
                “{phase.declaration}”
              </div>
            )}

            <p className="ascend-seasonal-team">
              With love, from the ASCEND team.
              <br />
              Prince · Ansah · Jeffery · Dacosta
            </p>

            <button
              type="button"
              className="ascend-seasonal-continue"
              onClick={dismiss}
            >
              Keep rising
            </button>
          </div>
        </dialog>
      )}
    </>
  );
}
