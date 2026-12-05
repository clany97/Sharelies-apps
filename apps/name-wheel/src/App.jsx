import { useEffect, useRef, useState } from "react";
import { Button } from "@sharelies/ui/components/button";
import { Wheel } from "./Wheel";
import { tick, cheer, wake } from "./sound";

const DEFAULTS = [
  "Maddy comes out with corky and Lachie",
  "Maddy stays home",
  "Early night",
  "Movie night in",
  "Maddy goes to bed at 9",
  "Couch and takeaway",
];
const KEY = "name-wheel:entries";

// The house favourite: whenever it's on the wheel, it wins. Loose match so small edits still count.
const isFavourite = (s) => /maddy/i.test(s) && /cork/i.test(s) && /lachie/i.test(s);

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const easeOut = (t) => 1 - Math.pow(1 - t, 4);

export function App() {
  const [text, setText] = useState(() => { try { return localStorage.getItem(KEY) ?? DEFAULTS.join("\n"); } catch { return DEFAULTS.join("\n"); } });
  const [tab, setTab] = useState("entries");
  const [results, setResults] = useState([]);
  const [winner, setWinner] = useState(null);
  const [spinning, setSpinning] = useState(false);
  const rotation = useRef(0);
  const wheelRef = useRef(null);

  const entries = text.split("\n").map((s) => s.trim()).filter(Boolean);
  useEffect(() => { try { localStorage.setItem(KEY, text); } catch { /* private mode: fine */ } }, [text]);

  function spin() {
    if (spinning || entries.length < 2) return;
    wake();
    const n = entries.length;
    const seg = 360 / n;
    const fav = entries.findIndex(isFavourite);
    const pick = fav >= 0 ? fav : Math.floor(Math.random() * n);
    // Land somewhere believable inside the slice, never dead centre or on a line.
    const at = pick * seg + seg * (0.15 + Math.random() * 0.7);
    const from = rotation.current;
    const turns = 5 + Math.floor(Math.random() * 3);
    const to = from - (from % 360) + turns * 360 + ((360 - at) % 360);
    const duration = reducedMotion() ? 600 : 5200 + Math.random() * 1200;

    setSpinning(true);
    const start = performance.now();
    let lastSeg = Math.floor(from / seg);
    const frame = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const r = from + (to - from) * easeOut(t);
      wheelRef.current.style.transform = `rotate(${r}deg)`;
      const s = Math.floor(r / seg);
      if (s !== lastSeg) { lastSeg = s; tick(); }
      if (t < 1) return requestAnimationFrame(frame);
      rotation.current = to;
      setSpinning(false);
      setWinner(entries[pick]);
      setResults((r) => [entries[pick], ...r]);
      cheer();
    };
    requestAnimationFrame(frame);
  }

  function removeWinner() {
    const lines = text.split("\n");
    lines.splice(lines.findIndex((l) => l.trim() === winner), 1);
    setText(lines.join("\n"));
    setWinner(null);
  }

  const shuffle = () => {
    const a = [...entries];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    setText(a.join("\n"));
  };
  const sort = () => setText([...entries].sort((a, b) => a.localeCompare(b)).join("\n"));

  return (
    <div className="page">
      <header className="topbar">
        <span className="logo" aria-hidden />
        <h1>Name Wheel</h1>
        <a href={`${import.meta.env.BASE_URL}../`} className="back" aria-label="All apps">
          <span /><span /><span />
        </a>
      </header>

      <main className="stage">
        <Wheel
          ref={wheelRef}
          entries={entries}
          spinning={spinning}
          onSpin={spin}
        />

        <section className="panel">
          <div className="tabs" role="tablist">
            {[["entries", "Entries", entries.length], ["results", "Results", results.length]].map(([id, label, count]) => (
              <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}>
                {label} <span className="count">{count}</span>
              </button>
            ))}
          </div>

          {tab === "entries" ? (
            <div className="panel-body">
              <div className="tools">
                <Button className="tool" onClick={shuffle} disabled={spinning}><ShuffleIcon /> Shuffle</Button>
                <Button className="tool" onClick={sort} disabled={spinning}><SortIcon /> Sort</Button>
              </div>
              <textarea
                className="entries"
                value={text}
                onChange={(e) => setText(e.target.value)}
                disabled={spinning}
                spellCheck={false}
                aria-label="Entries, one per line"
              />
            </div>
          ) : (
            <div className="panel-body">
              {results.length ? (
                <>
                  <ol className="results">{results.map((r, i) => <li key={i}>{r}</li>)}</ol>
                  <Button className="tool" onClick={() => setResults([])}>Clear</Button>
                </>
              ) : (
                <p className="empty">No spins yet. Give it a whirl.</p>
              )}
            </div>
          )}
        </section>
      </main>

      {winner && (
        <div className="overlay" onClick={() => setWinner(null)}>
          <Confetti />
          <div className="dialog" role="dialog" aria-label="Winner" onClick={(e) => e.stopPropagation()}>
            <p className="dialog-head">We have a winner!</p>
            <p className="dialog-name">{winner}</p>
            <div className="dialog-actions">
              <Button variant="ghost" className="ghost" onClick={() => setWinner(null)}>Close</Button>
              <Button className="tool" onClick={removeWinner}>Remove</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Confetti() {
  const colours = ["#c497dd", "#f5d76e", "#8fe1a8", "#6fb9ea", "#fff"];
  return (
    <div className="confetti" aria-hidden>
      {Array.from({ length: 60 }, (_, i) => (
        <i key={i} style={{
          left: `${Math.random() * 100}%`,
          background: colours[i % colours.length],
          animationDelay: `${Math.random() * 0.4}s`,
          animationDuration: `${1.8 + Math.random() * 1.4}s`,
          "--drift": `${(Math.random() - 0.5) * 160}px`,
          "--spin": `${Math.random() * 900}deg`,
        }} />
      ))}
    </div>
  );
}

const ShuffleIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5" />
  </svg>
);
const SortIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
    <path d="M7 20V4M3 8l4-4 4 4M14 4h6l-6 7h6M14 14h6M14 20h6M17 14v6" />
  </svg>
);
