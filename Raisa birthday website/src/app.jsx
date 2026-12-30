const { useState, useEffect, useRef, useCallback } = React;
const S = window.STORY;
const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const rnd = (i, n) => { const x = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return x - Math.floor(x); };

/* ---------- music: original music-box lullaby, or your own file ---------- */
const Music = (() => {
  let ctx, out, timer, audio, next = 0, step = 0;
  const chords = [[60,64,67,71],[57,60,64,67],[53,57,60,64],[55,59,62,64]];
  const shape = [0,2,3,2,1,3,2,1];
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  function tone(f, t, len, vol, type) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + (len > 2 ? 0.8 : 0.015));
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + len + 0.05);
  }
  function schedule() {
    while (next < ctx.currentTime + 0.6) {
      const c = chords[Math.floor(step / 8) % 4], i = step % 8;
      tone(hz(c[shape[i]] + 12), next, 1.7, 0.11, "sine");
      tone(hz(c[shape[i]] + 24), next, 0.7, 0.022, "triangle");
      if (i === 0) { tone(hz(c[0] - 12), next, 3.4, 0.07, "sine"); tone(hz(c[2]), next, 3.4, 0.03, "sine"); }
      next += 0.42; step++;
    }
  }
  return {
    play() {
      if (S.musicSrc) {
        if (!audio) { audio = new Audio(S.musicSrc); audio.loop = true; audio.volume = 0.55; }
        return audio.play();
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return Promise.reject();
      try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) {}
      if (!ctx) {
        ctx = new AC(); out = ctx.createGain(); out.gain.value = 0.8; out.connect(ctx.destination);
        const d = ctx.createDelay(), fb = ctx.createGain(); d.delayTime.value = 0.32; fb.gain.value = 0.25;
        out.connect(d); d.connect(fb); fb.connect(d); d.connect(ctx.destination);
      }
      ctx.resume(); next = ctx.currentTime + 0.05;
      clearInterval(timer); timer = setInterval(schedule, 150); schedule();
      return Promise.resolve();
    },
    pause() { if (audio) audio.pause(); clearInterval(timer); if (ctx) ctx.suspend(); }
  };
})();

/* ---------- shared pieces ---------- */
function useInView(once = true, threshold = 0.18) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (!window.IntersectionObserver) { setSeen(true); return; }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setSeen(true); if (once) io.disconnect(); }
      else if (!once) setSeen(false);
    }, { threshold });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return [ref, seen];
}
function Reveal({ children, delay = 0, from = "up", className = "" }) {
  const [ref, seen] = useInView();
  return <div ref={ref} className={`reveal from-${from} ${seen ? "in" : ""} ${className}`} style={{ transitionDelay: delay + "ms" }}>{children}</div>;
}
function Floaters({ count = 14, chars = ["♥"], className = "" }) {
  return <div className={"floaters " + className} aria-hidden="true">
    {Array.from({ length: count }, (_, i) =>
      <span key={i} style={{ left: rnd(i, 1) * 100 + "%", fontSize: 10 + rnd(i, 2) * 18 + "px",
        animationDuration: 11 + rnd(i, 3) * 12 + "s", animationDelay: -rnd(i, 4) * 20 + "s",
        color: ["#f49ac1", "#c3a6ee", "#d9b56c", "#ffffff", "#9fc6f2"][i % 5] }}>{chars[i % chars.length]}</span>)}
  </div>;
}
function Stars({ count = 28 }) {
  return <div className="stars" aria-hidden="true">
    {Array.from({ length: count }, (_, i) =>
      <i key={i} style={{ left: rnd(i, 5) * 100 + "%", top: rnd(i, 6) * 100 + "%", width: 5 + rnd(i, 7) * 9,
        height: 5 + rnd(i, 7) * 9, animationDelay: rnd(i, 8) * 4 + "s" }} />)}
  </div>;
}
function Clouds({ count = 5 }) {
  return <div className="clouds" aria-hidden="true">
    {Array.from({ length: count }, (_, i) =>
      <svg key={i} viewBox="0 0 200 100" style={{ top: 6 + i * (82 / count) + "%", width: 170 + rnd(i, 9) * 220,
        opacity: 0.45 + rnd(i, 10) * 0.4, animationDuration: 45 + rnd(i, 11) * 45 + "s", animationDelay: -rnd(i, 12) * 80 + "s" }}>
        <g fill="#fff"><ellipse cx="100" cy="68" rx="92" ry="24" /><circle cx="72" cy="54" r="30" /><circle cx="115" cy="44" r="36" /><circle cx="148" cy="60" r="24" /></g>
      </svg>)}
  </div>;
}
function Balloons({ count = 7 }) {
  const colors = ["#f7a8c6", "#c7adf0", "#a9cdf5", "#e6c887", "#ffd3e2"];
  return <div className="balloons" aria-hidden="true">
    {Array.from({ length: count }, (_, i) =>
      <span key={i} style={{ left: ((i + 0.3) / count) * 100 + "%", background: `radial-gradient(circle at 32% 28%, #fff 0, ${colors[i % 5]} 38%, ${colors[i % 5]} 100%)`,
        color: colors[i % 5], animationDuration: 17 + rnd(i, 13) * 12 + "s", animationDelay: -rnd(i, 14) * 25 + "s" }} />)}
  </div>;
}
function Heading({ eyebrow, children, sub }) {
  return <Reveal className="heading">
    <p className="eyebrow">{eyebrow}</p>
    <h2>{children}</h2>
    <div className="flourish" aria-hidden="true"><span />✦<span /></div>
    {sub && <p className="sub">{sub}</p>}
  </Reveal>;
}
const go = id => document.getElementById(id).scrollIntoView({ behavior: calm ? "auto" : "smooth" });

/* placeholder art shown until a real photo is added */
function Photo({ src, i, label }) {
  const [bad, setBad] = useState(false);
  if (src && !bad) return <img src={src} alt={label} loading="lazy" onError={() => setBad(true)} />;
  const g = [["#ffd6e6", "#e3d4fb"], ["#d8e9ff", "#f3dcf5"], ["#fde8c8", "#ffd1e1"], ["#e6dbff", "#cfe6ff"]][i % 4];
  return <div className="placeholder" style={{ background: `linear-gradient(145deg, ${g[0]}, ${g[1]})` }}>
    <svg viewBox="0 0 100 80" aria-hidden="true">
      <path d="M50 66C20 46 16 30 24 21c8-9 21-6 26 4 5-10 18-13 26-4 8 9 4 25-26 45z" fill="#fff" opacity=".8" />
      <circle cx="82" cy="14" r="3" fill="#d9b56c" /><circle cx="14" cy="52" r="2" fill="#d9b56c" />
    </svg>
    <span>Our photo {i + 1}</span>
  </div>;
}

/* ---------- 1. hero ---------- */
function nowState() {
  const n = new Date(), { month, day } = S.birthday;
  if (n.getMonth() === month - 1 && n.getDate() === day) return { today: true };
  if (n.getMonth() === 0 && n.getDate() <= 14) return { after: true };
  let t = new Date(n.getFullYear(), month - 1, day);
  if (t < n) t = new Date(n.getFullYear() + 1, month - 1, day);
  const s = Math.max(0, Math.floor((t - n) / 1000));
  return { parts: [["Days", Math.floor(s / 86400)], ["Hours", Math.floor(s / 3600) % 24], ["Minutes", Math.floor(s / 60) % 60], ["Seconds", s % 60]] };
}
function Countdown() {
  const [v, setV] = useState(nowState);
  useEffect(() => { const t = setInterval(() => setV(nowState()), 1000); return () => clearInterval(t); }, []);
  if (v.today) return <div className="today glass">🎂 Today is your day, {S.name}! 🎉</div>;
  if (v.after) return <div className="today glass">✨ Still celebrating you, {S.name} ✨</div>;
  return <div className="countdown" role="timer">
    <p>Counting down to your birthday</p>
    <div>{v.parts.map(([k, n]) => <span key={k} className="glass"><b>{String(n).padStart(2, "0")}</b><small>{k}</small></span>)}</div>
  </div>;
}
function Hero({ onStart }) {
  return <section id="hero" className="hero">
    <div className="sun" /><Clouds count={6} /><Stars count={34} /><Floaters count={18} />
    <div className="hero-inner">
      <p className="eyebrow enter e1">31 December · a little surprise</p>
      <h1 className="enter e2"><span>Happy Birthday,</span><em>My {S.name} <b className="beat">❤️</b></em></h1>
      <p className="hero-sub enter e3">To the most beautiful part of my life...</p>
      <div className="enter e4"><Countdown /></div>
      <button className="btn enter e5" onClick={onStart}>Start Our Story</button>
    </div>
    <div className="scroll-hint" aria-hidden="true" />
  </section>;
}

/* ---------- 2. envelope ---------- */
function Letter({ onClose }) {
  const box = useRef(null);
  useEffect(() => {
    document.body.style.overflow = "hidden";
    box.current.focus();
    const k = e => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", k); };
  }, []);
  const L = S.letter;
  return <div className="overlay letter-overlay" role="dialog" aria-modal="true" aria-label="Your love letter" ref={box} tabIndex="-1">
    <Floaters count={24} chars={["♥", "♡", "✦"]} />
    <div className="paper-wrap">
      <article className="paper">
        {L.map((p, i) => <p key={i} style={{ animationDelay: 0.5 + i * 0.55 + "s" }}
          className={i === 0 ? "salute" : i >= L.length - 2 ? "sign" : ""}>{p}</p>)}
        <button className="btn small" onClick={onClose}>Keep this in your heart ♡</button>
      </article>
    </div>
    <button className="close" onClick={onClose} aria-label="Close letter">×</button>
  </div>;
}
function Envelope({ onMusic, resetKey }) {
  const [stage, setStage] = useState(0); // 0 closed, 1 flap open, 2 letter out
  const [reading, setReading] = useState(false);
  const timers = useRef([]);
  const clear = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  useEffect(() => { clear(); setStage(0); setReading(false); return clear; }, [resetKey]);
  const open = () => {
    onMusic();
    if (stage === 2) return setReading(true);
    if (stage === 1) return;
    setStage(1);
    timers.current = [setTimeout(() => setStage(2), 700), setTimeout(() => setReading(true), 2100)];
  };
  return <section id="envelope" className={"envelope-sec " + (stage ? "opened" : "")}>
    <Stars count={22} /><Floaters count={stage ? 30 : 8} chars={["♥", "♡"]} />
    <Heading eyebrow="Sealed with love">{S.name}, Someone Has a Little Surprise for You...</Heading>
    <Reveal from="zoom">
      <div className={`envelope s${stage}`} onClick={open} aria-hidden="true">
        <div className="env-back" />
        <div className="env-flap"><i /></div>
        <div className="env-letter"><span>For {S.name}</span><hr /><hr /><hr /><b>♥</b></div>
        <div className="env-front"><i className="l" /><i className="r" /><i className="b" /></div>
        <div className="seal">♥</div>
      </div>
    </Reveal>
    <button className="btn" onClick={open}>{stage === 2 ? "Read Your Letter Again 💌" : "Open Your Love Letter 💌"}</button>
    {reading && ReactDOM.createPortal(<Letter onClose={() => setReading(false)} />, document.body)}
  </section>;
}

/* ---------- 3. timeline ---------- */
function Timeline() {
  const ref = useRef(null), fill = useRef(null);
  useEffect(() => {
    let raf = 0;
    const f = () => { raf = 0; const r = ref.current.getBoundingClientRect();
      fill.current.style.transform = `scaleY(${Math.min(1, Math.max(0, (innerHeight * 0.65 - r.top) / r.height))})`; };
    const on = () => { if (!raf) raf = requestAnimationFrame(f); };
    addEventListener("scroll", on, { passive: true }); f();
    return () => { removeEventListener("scroll", on); cancelAnimationFrame(raf); };
  }, []);
  return <section id="timeline" className="timeline-sec">
    <Heading eyebrow="Our journey">Three Years of Us ❤️</Heading>
    <ol className="timeline" ref={ref}>
      <div className="line"><div ref={fill} /></div>
      {S.timeline.map((m, i) => <li key={i} className={i % 2 ? "right" : "left"}>
        <span className="dot">♥</span>
        <Reveal from={i % 2 ? "right" : "left"}>
          <div className="moment glass">
            <div className="moment-photo"><Photo src={m.src} i={i} label={m.title} /></div>
            <p className="eyebrow">{m.when}</p><h3>{m.title}</h3><p>{m.text}</p>
          </div>
        </Reveal>
      </li>)}
    </ol>
  </section>;
}

/* ---------- 4. gallery + lightbox ---------- */
function Lightbox({ index, setIndex }) {
  const n = S.gallery.length, p = S.gallery[index], x = useRef(0), box = useRef(null);
  const move = d => setIndex(i => (i + d + n) % n);
  useEffect(() => {
    document.body.style.overflow = "hidden"; box.current.focus();
    const k = e => { if (e.key === "Escape") setIndex(null); if (e.key === "ArrowRight") move(1); if (e.key === "ArrowLeft") move(-1); };
    addEventListener("keydown", k);
    return () => { document.body.style.overflow = ""; removeEventListener("keydown", k); };
  }, []);
  return <div className="overlay lightbox" role="dialog" aria-modal="true" ref={box} tabIndex="-1"
    onClick={e => e.target === e.currentTarget && setIndex(null)}
    onTouchStart={e => x.current = e.touches[0].clientX}
    onTouchEnd={e => { const d = e.changedTouches[0].clientX - x.current; if (Math.abs(d) > 50) move(d < 0 ? 1 : -1); }}>
    <figure key={index}>
      <div className="lb-photo"><Photo src={p.src} i={index} label={p.caption} /></div>
      <figcaption>{p.caption}<small>{index + 1} of {n}</small></figcaption>
    </figure>
    <button className="close" onClick={() => setIndex(null)} aria-label="Close photo">×</button>
    <button className="nav prev" onClick={() => move(-1)} aria-label="Previous photo">‹</button>
    <button className="nav next" onClick={() => move(1)} aria-label="Next photo">›</button>
  </div>;
}
function Gallery() {
  const [open, setOpen] = useState(null);
  const ratios = ["4/5", "1/1", "3/4", "4/3", "3/4", "1/1", "4/5", "3/4", "4/3", "1/1"];
  return <section id="gallery" className="gallery-sec">
    <Heading eyebrow="Our little memory gallery 📸" sub="Some moments become memories. Some memories become forever special.">Every Picture Has a Story</Heading>
    <div className="masonry">
      {S.gallery.map((p, i) => <Reveal key={i} delay={(i % 3) * 110}>
        <button className="card" style={{ "--tilt": (i % 2 ? 1.2 : -1.2) + "deg" }} onClick={() => setOpen(i)}>
          <div style={{ aspectRatio: ratios[i % ratios.length] }}><Photo src={p.src} i={i} label={p.caption} /></div>
          <span>{p.caption}</span>
        </button>
      </Reveal>)}
    </div>
    {open !== null && ReactDOM.createPortal(<Lightbox index={open} setIndex={setOpen} />, document.body)}
  </section>;
}

/* ---------- 5. reasons ---------- */
function Reasons() {
  const icons = ["☺", "✨", "❀", "☾", "☀", "❦", "✿", "♥"];
  return <section id="reasons" className="reasons-sec">
    <Floaters count={10} chars={["✿", "❀"]} />
    <Heading eyebrow="3 years, countless reasons ❤️">Reasons Why You Are Special</Heading>
    <div className="reasons">
      {S.reasons.map((r, i) => <Reveal key={i} from="flip" delay={(i % 4) * 130}>
        <div className="reason glass">
          <span className="num">{String(i + 1).padStart(2, "0")}</span>
          <span className="icon" aria-hidden="true">{icons[i % 8] + "\uFE0E"}</span>
          <p>{r}</p>
        </div>
      </Reveal>)}
    </div>
  </section>;
}

/* ---------- 6. from my heart ---------- */
function Heart() {
  return <section id="heart" className="heart-sec">
    <div className="moon" /><Stars count={60} />
    <Heading eyebrow="A little message from my heart">If I Could Tell You One Thing...</Heading>
    <div className="confession">
      {S.heart.map((t, i) => <Reveal key={i} delay={80}><p className={i === S.heart.length - 1 ? "last" : ""}>{t}</p></Reveal>)}
    </div>
    <svg className="hills" viewBox="0 0 1440 160" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 110C240 40 420 140 720 90s520-60 720 10v60H0z" fill="#6f5a9e" opacity=".55" />
      <path d="M0 140c300-70 520 30 820-10s460-30 620 0v30H0z" fill="#4a3b78" />
    </svg>
  </section>;
}

/* ---------- 7. wishes ---------- */
function Wishes({ resetKey }) {
  const [wish, setWish] = useState(0), [show, setShow] = useState(false), t = useRef(0);
  useEffect(() => { setShow(false); }, [resetKey]);
  useEffect(() => () => clearTimeout(t.current), []);
  const make = () => { setWish(w => w + 1); setShow(true); clearTimeout(t.current); t.current = setTimeout(() => setShow(false), 5500); };
  return <section id="wishes" className="wishes-sec">
    <Clouds count={5} /><Stars count={26} /><Balloons count={6} />
    <Heading eyebrow="A sky full of wishes ☁️">My Birthday Wishes for You</Heading>
    <div className="wishes">
      {S.wishes.map((w, i) => <Reveal key={i} delay={i * 110}>
        <div className="wish glass" style={{ animationDelay: -i * 1.3 + "s" }}><span>✦</span>{w}</div>
      </Reveal>)}
    </div>
    <button className="btn" onClick={make}>Make a Birthday Wish ✨</button>
    <p className="wish-hint">Close your eyes, think of it, then tap.</p>
    {show && <div key={wish} className="wish-fx" aria-live="polite">
      <div className="shoot" />
      {Array.from({ length: 46 }, (_, i) => { const a = (i / 46) * Math.PI * 2, d = 90 + rnd(i, wish) * 230;
        return <i key={i} style={{ "--x": Math.cos(a) * d + "px", "--y": Math.sin(a) * d + "px", animationDelay: 0.7 + rnd(i, 3) * 0.3 + "s" }}>{i % 3 ? "✦" : "♥"}</i>; })}
      {Array.from({ length: 9 }, (_, i) => <b key={i} style={{ left: 6 + i * 11 + "%", animationDelay: rnd(i, 15) * 1.2 + "s" }} />)}
      <p>Your wish is on its way to the stars ✨</p>
    </div>}
  </section>;
}

/* ---------- 8. celebration ---------- */
function Sky({ active, burst }) {
  const ref = useRef(null), bits = useRef([]);
  const colors = ["#ff9fc4", "#c9a7ff", "#9fd0ff", "#ffd985", "#ffffff"];
  const pick = () => colors[Math.floor(Math.random() * 5)];
  const confetti = n => { const w = ref.current.clientWidth;
    for (let i = 0; i < n; i++) bits.current.push({ x: Math.random() * w, y: -20 - Math.random() * 200, vx: Math.random() - 0.5, vy: 1 + Math.random() * 2,
      g: 0.008, life: 520, c: pick(), paper: true, a: Math.random() * 6 }); };
  const firework = () => { const c = ref.current, x = c.clientWidth * (0.12 + Math.random() * 0.76), y = c.clientHeight * (0.08 + Math.random() * 0.34), col = pick();
    for (let i = 0; i < 44; i++) { const a = (i / 44) * 6.283, s = 1.4 + Math.random() * 2;
      bits.current.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, g: 0.025, life: 75, c: col }); } };
  useEffect(() => {
    if (!active || calm) return;
    const c = ref.current, k = Math.min(2, devicePixelRatio || 1), g = c.getContext("2d");
    c.width = c.clientWidth * k; c.height = c.clientHeight * k; g.setTransform(k, 0, 0, k, 0, 0);
    confetti(innerWidth < 600 ? 70 : 140); firework();
    let raf, tick = 0;
    const draw = () => {
      tick++; g.clearRect(0, 0, c.clientWidth, c.clientHeight);
      if (tick % 55 === 0) firework();
      if (tick % 12 === 0) confetti(2);
      bits.current = bits.current.filter(p => p.life-- > 0 && p.y < c.clientHeight + 20);
      for (const p of bits.current) {
        p.vy += p.g; p.x += p.vx; p.y += p.vy; g.fillStyle = p.c;
        if (p.paper) { p.a += 0.08; g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillRect(-4, -2, 8, 4 * Math.abs(Math.cos(p.a)) + 1); g.restore(); }
        else { g.globalAlpha = Math.min(1, p.life / 40); g.beginPath(); g.arc(p.x, p.y, 2.2, 0, 6.283); g.fill(); g.globalAlpha = 1; }
      }
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); bits.current = []; };
  }, [active]);
  useEffect(() => { if (burst && !calm) { confetti(120); firework(); firework(); firework(); } }, [burst]);
  return <canvas ref={ref} aria-hidden="true" />;
}
function Celebration({ resetKey }) {
  const [ref, seen] = useInView(false, 0.15);
  const [out, setOut] = useState(false), [burst, setBurst] = useState(0);
  useEffect(() => { setOut(false); }, [resetKey]);
  const blow = () => { if (out) return setOut(false); setOut(true); setBurst(b => b + 1); };
  return <section id="party" className="party-sec" ref={ref}>
    <Sky active={seen} burst={burst} /><Balloons count={8} />
    <Reveal className="heading"><p className="eyebrow">The grand celebration 🎂</p><h2 className="party-title">Happy Birthday, {S.name}!</h2></Reveal>
    <Reveal from="zoom">
      <div className={"cake " + (out ? "out" : "")}>
        <div className="candles">{[0, 1, 2, 3, 4].map(i => <span key={i}><i style={{ animationDelay: i * 0.13 + "s" }} /></span>)}</div>
        <div className="tier t1" /><div className="tier t2"><em>{S.name}</em></div><div className="tier t3" />
        <div className="plate" />
      </div>
    </Reveal>
    <button className="btn small" onClick={blow}>{out ? "Light the candles again" : "Blow out the candles 🌬️"}</button>
    <p className="sealed" aria-live="polite">{out ? "Wish sealed. May it come true. ♡" : ""}</p>
    <Reveal><div className="party-msg glass">{S.celebration.map((t, i) => <p key={i}>{t}</p>)}</div></Reveal>
  </section>;
}

/* ---------- 9. ending ---------- */
function Ending({ onReplay }) {
  return <section id="ending" className="ending-sec">
    <Stars count={45} /><Floaters count={14} />
    <Heading eyebrow="Our story doesn't end here" sub="Three years down, countless beautiful memories ahead.">To Be Continued... ♾️</Heading>
    <Reveal><div className="ending glass">{S.ending.map((t, i) => <p key={i} className={i > 1 ? "script" : ""}>{t}</p>)}</div></Reveal>
    <button className="btn glow" onClick={onReplay}>Replay Our Beautiful Story</button>
  </section>;
}

function App() {
  const [loading, setLoading] = useState(true), [playing, setPlaying] = useState(false), [run, setRun] = useState(0);
  const userPaused = useRef(false), bar = useRef(null);
  useEffect(() => { const t = setTimeout(() => setLoading(false), 1600); return () => clearTimeout(t); }, []);
  useEffect(() => {
    const f = () => { const h = document.documentElement.scrollHeight - innerHeight; bar.current.style.transform = `scaleX(${h ? scrollY / h : 0})`; };
    addEventListener("scroll", f, { passive: true }); return () => removeEventListener("scroll", f);
  }, []);
  const play = useCallback(() => { try { Music.play().then(() => setPlaying(true)).catch(() => setPlaying(false)); } catch (e) {} }, []);
  const autoStart = () => { if (!userPaused.current) play(); };
  const toggle = () => { if (playing) { userPaused.current = true; Music.pause(); setPlaying(false); } else { userPaused.current = false; play(); } };
  const replay = () => { setRun(r => r + 1); go("hero"); };
  return <main>
    <div className={"loader " + (loading ? "" : "done")} aria-hidden="true"><span>♥</span><p>Wrapping your surprise...</p></div>
    <div className="progress" ref={bar} />
    <button className={"music " + (playing ? "on" : "")} onClick={toggle} aria-label={playing ? "Pause music" : "Play music"}>
      {playing ? <span className="bars"><i /><i /><i /></span> : <span className="note">♫</span>}
      <b>{playing ? "Pause" : "Music"}</b>
    </button>
    <React.Fragment key={run}>
      <Hero onStart={() => { autoStart(); go("envelope"); }} />
    </React.Fragment>
    <Envelope onMusic={autoStart} resetKey={run} />
    <Timeline /><Gallery /><Reasons /><Heart />
    <Wishes resetKey={run} />
    <Celebration resetKey={run} />
    <Ending onReplay={replay} />
  </main>;
}
ReactDOM.createRoot(document.getElementById("root")).render(<App />);
