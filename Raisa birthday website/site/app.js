"use strict";
const { useState, useEffect, useRef, useCallback } = React;
const S = window.STORY;
const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const rnd = (i, n) => { const x = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return x - Math.floor(x); };
/* ---------- music: original music-box lullaby, or your own file ---------- */
const Music = (() => {
    let ctx, out, timer, audio, next = 0, step = 0;
    const chords = [[60, 64, 67, 71], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 64]];
    const shape = [0, 2, 3, 2, 1, 3, 2, 1];
    const hz = m => 440 * Math.pow(2, (m - 69) / 12);
    function tone(f, t, len, vol, type) {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = type;
        o.frequency.value = f;
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(vol, t + (len > 2 ? 0.8 : 0.015));
        g.gain.exponentialRampToValueAtTime(0.0001, t + len);
        o.connect(g);
        g.connect(out);
        o.start(t);
        o.stop(t + len + 0.05);
    }
    function schedule() {
        while (next < ctx.currentTime + 0.6) {
            const c = chords[Math.floor(step / 8) % 4], i = step % 8;
            tone(hz(c[shape[i]] + 12), next, 1.7, 0.11, "sine");
            tone(hz(c[shape[i]] + 24), next, 0.7, 0.022, "triangle");
            if (i === 0) {
                tone(hz(c[0] - 12), next, 3.4, 0.07, "sine");
                tone(hz(c[2]), next, 3.4, 0.03, "sine");
            }
            next += 0.42;
            step++;
        }
    }
    return {
        play() {
            if (S.musicSrc) {
                if (!audio) {
                    audio = new Audio(S.musicSrc);
                    audio.loop = true;
                    audio.volume = 0.55;
                }
                return audio.play();
            }
            const AC = window.AudioContext || window.webkitAudioContext;
            if (!AC)
                return Promise.reject();
            try {
                if (navigator.audioSession)
                    navigator.audioSession.type = "playback";
            }
            catch (e) { }
            if (!ctx) {
                ctx = new AC();
                out = ctx.createGain();
                out.gain.value = 0.8;
                out.connect(ctx.destination);
                const d = ctx.createDelay(), fb = ctx.createGain();
                d.delayTime.value = 0.32;
                fb.gain.value = 0.25;
                out.connect(d);
                d.connect(fb);
                fb.connect(d);
                d.connect(ctx.destination);
            }
            ctx.resume();
            next = ctx.currentTime + 0.05;
            clearInterval(timer);
            timer = setInterval(schedule, 150);
            schedule();
            return Promise.resolve();
        },
        pause() { if (audio)
            audio.pause(); clearInterval(timer); if (ctx)
            ctx.suspend(); }
    };
})();
/* ---------- shared pieces ---------- */
function useInView(once = true, threshold = 0.18) {
    const ref = useRef(null);
    const [seen, setSeen] = useState(false);
    useEffect(() => {
        if (!window.IntersectionObserver) {
            setSeen(true);
            return;
        }
        const io = new IntersectionObserver(([e]) => {
            if (e.isIntersecting) {
                setSeen(true);
                if (once)
                    io.disconnect();
            }
            else if (!once)
                setSeen(false);
        }, { threshold });
        io.observe(ref.current);
        return () => io.disconnect();
    }, []);
    return [ref, seen];
}
function Reveal({ children, delay = 0, from = "up", className = "" }) {
    const [ref, seen] = useInView();
    return React.createElement("div", { ref: ref, className: `reveal from-${from} ${seen ? "in" : ""} ${className}`, style: { transitionDelay: delay + "ms" } }, children);
}
function Floaters({ count = 14, chars = ["♥"], className = "" }) {
    return React.createElement("div", { className: "floaters " + className, "aria-hidden": "true" }, Array.from({ length: count }, (_, i) => React.createElement("span", { key: i, style: { left: rnd(i, 1) * 100 + "%", fontSize: 10 + rnd(i, 2) * 18 + "px",
            animationDuration: 11 + rnd(i, 3) * 12 + "s", animationDelay: -rnd(i, 4) * 20 + "s",
            color: ["#f49ac1", "#c3a6ee", "#d9b56c", "#ffffff", "#9fc6f2"][i % 5] } }, chars[i % chars.length])));
}
function Stars({ count = 28 }) {
    return React.createElement("div", { className: "stars", "aria-hidden": "true" }, Array.from({ length: count }, (_, i) => React.createElement("i", { key: i, style: { left: rnd(i, 5) * 100 + "%", top: rnd(i, 6) * 100 + "%", width: 5 + rnd(i, 7) * 9,
            height: 5 + rnd(i, 7) * 9, animationDelay: rnd(i, 8) * 4 + "s" } })));
}
function Clouds({ count = 5 }) {
    return React.createElement("div", { className: "clouds", "aria-hidden": "true" }, Array.from({ length: count }, (_, i) => React.createElement("svg", { key: i, viewBox: "0 0 200 100", style: { top: 6 + i * (82 / count) + "%", width: 170 + rnd(i, 9) * 220,
            opacity: 0.45 + rnd(i, 10) * 0.4, animationDuration: 45 + rnd(i, 11) * 45 + "s", animationDelay: -rnd(i, 12) * 80 + "s" } },
        React.createElement("g", { fill: "#fff" },
            React.createElement("ellipse", { cx: "100", cy: "68", rx: "92", ry: "24" }),
            React.createElement("circle", { cx: "72", cy: "54", r: "30" }),
            React.createElement("circle", { cx: "115", cy: "44", r: "36" }),
            React.createElement("circle", { cx: "148", cy: "60", r: "24" })))));
}
function Balloons({ count = 7 }) {
    const colors = ["#f7a8c6", "#c7adf0", "#a9cdf5", "#e6c887", "#ffd3e2"];
    return React.createElement("div", { className: "balloons", "aria-hidden": "true" }, Array.from({ length: count }, (_, i) => React.createElement("span", { key: i, style: { left: ((i + 0.3) / count) * 100 + "%", background: `radial-gradient(circle at 32% 28%, #fff 0, ${colors[i % 5]} 38%, ${colors[i % 5]} 100%)`,
            color: colors[i % 5], animationDuration: 17 + rnd(i, 13) * 12 + "s", animationDelay: -rnd(i, 14) * 25 + "s" } })));
}
function Heading({ eyebrow, children, sub }) {
    return React.createElement(Reveal, { className: "heading" },
        React.createElement("p", { className: "eyebrow" }, eyebrow),
        React.createElement("h2", null, children),
        React.createElement("div", { className: "flourish", "aria-hidden": "true" },
            React.createElement("span", null),
            "\u2726",
            React.createElement("span", null)),
        sub && React.createElement("p", { className: "sub" }, sub));
}
const go = id => document.getElementById(id).scrollIntoView({ behavior: calm ? "auto" : "smooth" });
/* placeholder art shown until a real photo is added */
function Photo({ src, i, label }) {
    const [bad, setBad] = useState(false);
    if (src && !bad)
        return React.createElement("img", { src: src, alt: label, loading: "lazy", onError: () => setBad(true) });
    const g = [["#ffd6e6", "#e3d4fb"], ["#d8e9ff", "#f3dcf5"], ["#fde8c8", "#ffd1e1"], ["#e6dbff", "#cfe6ff"]][i % 4];
    return React.createElement("div", { className: "placeholder", style: { background: `linear-gradient(145deg, ${g[0]}, ${g[1]})` } },
        React.createElement("svg", { viewBox: "0 0 100 80", "aria-hidden": "true" },
            React.createElement("path", { d: "M50 66C20 46 16 30 24 21c8-9 21-6 26 4 5-10 18-13 26-4 8 9 4 25-26 45z", fill: "#fff", opacity: ".8" }),
            React.createElement("circle", { cx: "82", cy: "14", r: "3", fill: "#d9b56c" }),
            React.createElement("circle", { cx: "14", cy: "52", r: "2", fill: "#d9b56c" })),
        React.createElement("span", null,
            "Our photo ",
            i + 1));
}
/* ---------- 1. hero ---------- */
function nowState() {
    const n = new Date(), { month, day } = S.birthday;
    if (n.getMonth() === month - 1 && n.getDate() === day)
        return { today: true };
    if (n.getMonth() === 0 && n.getDate() <= 14)
        return { after: true };
    let t = new Date(n.getFullYear(), month - 1, day);
    if (t < n)
        t = new Date(n.getFullYear() + 1, month - 1, day);
    const s = Math.max(0, Math.floor((t - n) / 1000));
    return { parts: [["Days", Math.floor(s / 86400)], ["Hours", Math.floor(s / 3600) % 24], ["Minutes", Math.floor(s / 60) % 60], ["Seconds", s % 60]] };
}
function Countdown() {
    const [v, setV] = useState(nowState);
    useEffect(() => { const t = setInterval(() => setV(nowState()), 1000); return () => clearInterval(t); }, []);
    if (v.today)
        return React.createElement("div", { className: "today glass" },
            "\uD83C\uDF82 Today is your day, ",
            S.name,
            "! \uD83C\uDF89");
    if (v.after)
        return React.createElement("div", { className: "today glass" },
            "\u2728 Still celebrating you, ",
            S.name,
            " \u2728");
    return React.createElement("div", { className: "countdown", role: "timer" },
        React.createElement("p", null, "Counting down to your birthday"),
        React.createElement("div", null, v.parts.map(([k, n]) => React.createElement("span", { key: k, className: "glass" },
            React.createElement("b", null, String(n).padStart(2, "0")),
            React.createElement("small", null, k)))));
}
function Hero({ onStart }) {
    return React.createElement("section", { id: "hero", className: "hero" },
        React.createElement("div", { className: "sun" }),
        React.createElement(Clouds, { count: 6 }),
        React.createElement(Stars, { count: 34 }),
        React.createElement(Floaters, { count: 18 }),
        React.createElement("div", { className: "hero-inner" },
            React.createElement("p", { className: "eyebrow enter e1" }, "31 December \u00B7 a little surprise"),
            React.createElement("h1", { className: "enter e2" },
                React.createElement("span", null, "Happy Birthday,"),
                React.createElement("em", null,
                    "My ",
                    S.name,
                    " ",
                    React.createElement("b", { className: "beat" }, "\u2764\uFE0F"))),
            React.createElement("p", { className: "hero-sub enter e3" }, "To the most beautiful part of my life..."),
            React.createElement("div", { className: "enter e4" },
                React.createElement(Countdown, null)),
            React.createElement("button", { className: "btn enter e5", onClick: onStart }, "Start Our Story")),
        React.createElement("div", { className: "scroll-hint", "aria-hidden": "true" }));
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
    return React.createElement("div", { className: "overlay letter-overlay", role: "dialog", "aria-modal": "true", "aria-label": "Your love letter", ref: box, tabIndex: "-1" },
        React.createElement(Floaters, { count: 24, chars: ["♥", "♡", "✦"] }),
        React.createElement("div", { className: "paper-wrap" },
            React.createElement("article", { className: "paper" },
                L.map((p, i) => React.createElement("p", { key: i, style: { animationDelay: 0.5 + i * 0.55 + "s" }, className: i === 0 ? "salute" : i >= L.length - 2 ? "sign" : "" }, p)),
                React.createElement("button", { className: "btn small", onClick: onClose }, "Keep this in your heart \u2661"))),
        React.createElement("button", { className: "close", onClick: onClose, "aria-label": "Close letter" }, "\u00D7"));
}
function Envelope({ onMusic, resetKey }) {
    const [stage, setStage] = useState(0); // 0 closed, 1 flap open, 2 letter out
    const [reading, setReading] = useState(false);
    const timers = useRef([]);
    const clear = () => { timers.current.forEach(clearTimeout); timers.current = []; };
    useEffect(() => { clear(); setStage(0); setReading(false); return clear; }, [resetKey]);
    const open = () => {
        onMusic();
        if (stage === 2)
            return setReading(true);
        if (stage === 1)
            return;
        setStage(1);
        timers.current = [setTimeout(() => setStage(2), 700), setTimeout(() => setReading(true), 2100)];
    };
    return React.createElement("section", { id: "envelope", className: "envelope-sec " + (stage ? "opened" : "") },
        React.createElement(Stars, { count: 22 }),
        React.createElement(Floaters, { count: stage ? 30 : 8, chars: ["♥", "♡"] }),
        React.createElement(Heading, { eyebrow: "Sealed with love" },
            S.name,
            ", Someone Has a Little Surprise for You..."),
        React.createElement(Reveal, { from: "zoom" },
            React.createElement("div", { className: `envelope s${stage}`, onClick: open, "aria-hidden": "true" },
                React.createElement("div", { className: "env-back" }),
                React.createElement("div", { className: "env-flap" },
                    React.createElement("i", null)),
                React.createElement("div", { className: "env-letter" },
                    React.createElement("span", null,
                        "For ",
                        S.name),
                    React.createElement("hr", null),
                    React.createElement("hr", null),
                    React.createElement("hr", null),
                    React.createElement("b", null, "\u2665")),
                React.createElement("div", { className: "env-front" },
                    React.createElement("i", { className: "l" }),
                    React.createElement("i", { className: "r" }),
                    React.createElement("i", { className: "b" })),
                React.createElement("div", { className: "seal" }, "\u2665"))),
        React.createElement("button", { className: "btn", onClick: open }, stage === 2 ? "Read Your Letter Again 💌" : "Open Your Love Letter 💌"),
        reading && ReactDOM.createPortal(React.createElement(Letter, { onClose: () => setReading(false) }), document.body));
}
/* ---------- 3. timeline ---------- */
function Timeline() {
    const ref = useRef(null), fill = useRef(null);
    useEffect(() => {
        let raf = 0;
        const f = () => {
            raf = 0;
            const r = ref.current.getBoundingClientRect();
            fill.current.style.transform = `scaleY(${Math.min(1, Math.max(0, (innerHeight * 0.65 - r.top) / r.height))})`;
        };
        const on = () => { if (!raf)
            raf = requestAnimationFrame(f); };
        addEventListener("scroll", on, { passive: true });
        f();
        return () => { removeEventListener("scroll", on); cancelAnimationFrame(raf); };
    }, []);
    return React.createElement("section", { id: "timeline", className: "timeline-sec" },
        React.createElement(Heading, { eyebrow: "Our journey" }, "Three Years of Us \u2764\uFE0F"),
        React.createElement("ol", { className: "timeline", ref: ref },
            React.createElement("div", { className: "line" },
                React.createElement("div", { ref: fill })),
            S.timeline.map((m, i) => React.createElement("li", { key: i, className: i % 2 ? "right" : "left" },
                React.createElement("span", { className: "dot" }, "\u2665"),
                React.createElement(Reveal, { from: i % 2 ? "right" : "left" },
                    React.createElement("div", { className: "moment glass" },
                        React.createElement("div", { className: "moment-photo" },
                            React.createElement(Photo, { src: m.src, i: i, label: m.title })),
                        React.createElement("p", { className: "eyebrow" }, m.when),
                        React.createElement("h3", null, m.title),
                        React.createElement("p", null, m.text)))))));
}
/* ---------- 4. gallery + lightbox ---------- */
function Lightbox({ index, setIndex }) {
    const n = S.gallery.length, p = S.gallery[index], x = useRef(0), box = useRef(null);
    const move = d => setIndex(i => (i + d + n) % n);
    useEffect(() => {
        document.body.style.overflow = "hidden";
        box.current.focus();
        const k = e => { if (e.key === "Escape")
            setIndex(null); if (e.key === "ArrowRight")
            move(1); if (e.key === "ArrowLeft")
            move(-1); };
        addEventListener("keydown", k);
        return () => { document.body.style.overflow = ""; removeEventListener("keydown", k); };
    }, []);
    return React.createElement("div", { className: "overlay lightbox", role: "dialog", "aria-modal": "true", ref: box, tabIndex: "-1", onClick: e => e.target === e.currentTarget && setIndex(null), onTouchStart: e => x.current = e.touches[0].clientX, onTouchEnd: e => { const d = e.changedTouches[0].clientX - x.current; if (Math.abs(d) > 50)
            move(d < 0 ? 1 : -1); } },
        React.createElement("figure", { key: index },
            React.createElement("div", { className: "lb-photo" },
                React.createElement(Photo, { src: p.src, i: index, label: p.caption })),
            React.createElement("figcaption", null,
                p.caption,
                React.createElement("small", null,
                    index + 1,
                    " of ",
                    n))),
        React.createElement("button", { className: "close", onClick: () => setIndex(null), "aria-label": "Close photo" }, "\u00D7"),
        React.createElement("button", { className: "nav prev", onClick: () => move(-1), "aria-label": "Previous photo" }, "\u2039"),
        React.createElement("button", { className: "nav next", onClick: () => move(1), "aria-label": "Next photo" }, "\u203A"));
}
function Gallery() {
    const [open, setOpen] = useState(null);
    const ratios = ["4/5", "1/1", "3/4", "4/3", "3/4", "1/1", "4/5", "3/4", "4/3", "1/1"];
    return React.createElement("section", { id: "gallery", className: "gallery-sec" },
        React.createElement(Heading, { eyebrow: "Our little memory gallery \uD83D\uDCF8", sub: "Some moments become memories. Some memories become forever special." }, "Every Picture Has a Story"),
        React.createElement("div", { className: "masonry" }, S.gallery.map((p, i) => React.createElement(Reveal, { key: i, delay: (i % 3) * 110 },
            React.createElement("button", { className: "card", style: { "--tilt": (i % 2 ? 1.2 : -1.2) + "deg" }, onClick: () => setOpen(i) },
                React.createElement("div", { style: { aspectRatio: ratios[i % ratios.length] } },
                    React.createElement(Photo, { src: p.src, i: i, label: p.caption })),
                React.createElement("span", null, p.caption))))),
        open !== null && ReactDOM.createPortal(React.createElement(Lightbox, { index: open, setIndex: setOpen }), document.body));
}
/* ---------- 5. reasons ---------- */
function Reasons() {
    const icons = ["☺", "✨", "❀", "☾", "☀", "❦", "✿", "♥"];
    return React.createElement("section", { id: "reasons", className: "reasons-sec" },
        React.createElement(Floaters, { count: 10, chars: ["✿", "❀"] }),
        React.createElement(Heading, { eyebrow: "3 years, countless reasons \u2764\uFE0F" }, "Reasons Why You Are Special"),
        React.createElement("div", { className: "reasons" }, S.reasons.map((r, i) => React.createElement(Reveal, { key: i, from: "flip", delay: (i % 4) * 130 },
            React.createElement("div", { className: "reason glass" },
                React.createElement("span", { className: "num" }, String(i + 1).padStart(2, "0")),
                React.createElement("span", { className: "icon", "aria-hidden": "true" }, icons[i % 8] + "\uFE0E"),
                React.createElement("p", null, r))))));
}
/* ---------- 6. from my heart ---------- */
function Heart() {
    return React.createElement("section", { id: "heart", className: "heart-sec" },
        React.createElement("div", { className: "moon" }),
        React.createElement(Stars, { count: 60 }),
        React.createElement(Heading, { eyebrow: "A little message from my heart" }, "If I Could Tell You One Thing..."),
        React.createElement("div", { className: "confession" }, S.heart.map((t, i) => React.createElement(Reveal, { key: i, delay: 80 },
            React.createElement("p", { className: i === S.heart.length - 1 ? "last" : "" }, t)))),
        React.createElement("svg", { className: "hills", viewBox: "0 0 1440 160", preserveAspectRatio: "none", "aria-hidden": "true" },
            React.createElement("path", { d: "M0 110C240 40 420 140 720 90s520-60 720 10v60H0z", fill: "#6f5a9e", opacity: ".55" }),
            React.createElement("path", { d: "M0 140c300-70 520 30 820-10s460-30 620 0v30H0z", fill: "#4a3b78" })));
}
/* ---------- 7. wishes ---------- */
function Wishes({ resetKey }) {
    const [wish, setWish] = useState(0), [show, setShow] = useState(false), t = useRef(0);
    useEffect(() => { setShow(false); }, [resetKey]);
    useEffect(() => () => clearTimeout(t.current), []);
    const make = () => { setWish(w => w + 1); setShow(true); clearTimeout(t.current); t.current = setTimeout(() => setShow(false), 5500); };
    return React.createElement("section", { id: "wishes", className: "wishes-sec" },
        React.createElement(Clouds, { count: 5 }),
        React.createElement(Stars, { count: 26 }),
        React.createElement(Balloons, { count: 6 }),
        React.createElement(Heading, { eyebrow: "A sky full of wishes \u2601\uFE0F" }, "My Birthday Wishes for You"),
        React.createElement("div", { className: "wishes" }, S.wishes.map((w, i) => React.createElement(Reveal, { key: i, delay: i * 110 },
            React.createElement("div", { className: "wish glass", style: { animationDelay: -i * 1.3 + "s" } },
                React.createElement("span", null, "\u2726"),
                w)))),
        React.createElement("button", { className: "btn", onClick: make }, "Make a Birthday Wish \u2728"),
        React.createElement("p", { className: "wish-hint" }, "Close your eyes, think of it, then tap."),
        show && React.createElement("div", { key: wish, className: "wish-fx", "aria-live": "polite" },
            React.createElement("div", { className: "shoot" }),
            Array.from({ length: 46 }, (_, i) => {
                const a = (i / 46) * Math.PI * 2, d = 90 + rnd(i, wish) * 230;
                return React.createElement("i", { key: i, style: { "--x": Math.cos(a) * d + "px", "--y": Math.sin(a) * d + "px", animationDelay: 0.7 + rnd(i, 3) * 0.3 + "s" } }, i % 3 ? "✦" : "♥");
            }),
            Array.from({ length: 9 }, (_, i) => React.createElement("b", { key: i, style: { left: 6 + i * 11 + "%", animationDelay: rnd(i, 15) * 1.2 + "s" } })),
            React.createElement("p", null, "Your wish is on its way to the stars \u2728")));
}
/* ---------- 8. celebration ---------- */
function Sky({ active, burst }) {
    const ref = useRef(null), bits = useRef([]);
    const colors = ["#ff9fc4", "#c9a7ff", "#9fd0ff", "#ffd985", "#ffffff"];
    const pick = () => colors[Math.floor(Math.random() * 5)];
    const confetti = n => {
        const w = ref.current.clientWidth;
        for (let i = 0; i < n; i++)
            bits.current.push({ x: Math.random() * w, y: -20 - Math.random() * 200, vx: Math.random() - 0.5, vy: 1 + Math.random() * 2,
                g: 0.008, life: 520, c: pick(), paper: true, a: Math.random() * 6 });
    };
    const firework = () => {
        const c = ref.current, x = c.clientWidth * (0.12 + Math.random() * 0.76), y = c.clientHeight * (0.08 + Math.random() * 0.34), col = pick();
        for (let i = 0; i < 44; i++) {
            const a = (i / 44) * 6.283, s = 1.4 + Math.random() * 2;
            bits.current.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, g: 0.025, life: 75, c: col });
        }
    };
    useEffect(() => {
        if (!active || calm)
            return;
        const c = ref.current, k = Math.min(2, devicePixelRatio || 1), g = c.getContext("2d");
        c.width = c.clientWidth * k;
        c.height = c.clientHeight * k;
        g.setTransform(k, 0, 0, k, 0, 0);
        confetti(innerWidth < 600 ? 70 : 140);
        firework();
        let raf, tick = 0;
        const draw = () => {
            tick++;
            g.clearRect(0, 0, c.clientWidth, c.clientHeight);
            if (tick % 55 === 0)
                firework();
            if (tick % 12 === 0)
                confetti(2);
            bits.current = bits.current.filter(p => p.life-- > 0 && p.y < c.clientHeight + 20);
            for (const p of bits.current) {
                p.vy += p.g;
                p.x += p.vx;
                p.y += p.vy;
                g.fillStyle = p.c;
                if (p.paper) {
                    p.a += 0.08;
                    g.save();
                    g.translate(p.x, p.y);
                    g.rotate(p.a);
                    g.fillRect(-4, -2, 8, 4 * Math.abs(Math.cos(p.a)) + 1);
                    g.restore();
                }
                else {
                    g.globalAlpha = Math.min(1, p.life / 40);
                    g.beginPath();
                    g.arc(p.x, p.y, 2.2, 0, 6.283);
                    g.fill();
                    g.globalAlpha = 1;
                }
            }
            raf = requestAnimationFrame(draw);
        };
        draw();
        return () => { cancelAnimationFrame(raf); bits.current = []; };
    }, [active]);
    useEffect(() => { if (burst && !calm) {
        confetti(120);
        firework();
        firework();
        firework();
    } }, [burst]);
    return React.createElement("canvas", { ref: ref, "aria-hidden": "true" });
}
function Celebration({ resetKey }) {
    const [ref, seen] = useInView(false, 0.15);
    const [out, setOut] = useState(false), [burst, setBurst] = useState(0);
    useEffect(() => { setOut(false); }, [resetKey]);
    const blow = () => { if (out)
        return setOut(false); setOut(true); setBurst(b => b + 1); };
    return React.createElement("section", { id: "party", className: "party-sec", ref: ref },
        React.createElement(Sky, { active: seen, burst: burst }),
        React.createElement(Balloons, { count: 8 }),
        React.createElement(Reveal, { className: "heading" },
            React.createElement("p", { className: "eyebrow" }, "The grand celebration \uD83C\uDF82"),
            React.createElement("h2", { className: "party-title" },
                "Happy Birthday, ",
                S.name,
                "!")),
        React.createElement(Reveal, { from: "zoom" },
            React.createElement("div", { className: "cake " + (out ? "out" : "") },
                React.createElement("div", { className: "candles" }, [0, 1, 2, 3, 4].map(i => React.createElement("span", { key: i },
                    React.createElement("i", { style: { animationDelay: i * 0.13 + "s" } })))),
                React.createElement("div", { className: "tier t1" }),
                React.createElement("div", { className: "tier t2" },
                    React.createElement("em", null, S.name)),
                React.createElement("div", { className: "tier t3" }),
                React.createElement("div", { className: "plate" }))),
        React.createElement("button", { className: "btn small", onClick: blow }, out ? "Light the candles again" : "Blow out the candles 🌬️"),
        React.createElement("p", { className: "sealed", "aria-live": "polite" }, out ? "Wish sealed. May it come true. ♡" : ""),
        React.createElement(Reveal, null,
            React.createElement("div", { className: "party-msg glass" }, S.celebration.map((t, i) => React.createElement("p", { key: i }, t)))));
}
/* ---------- 9. ending ---------- */
function Ending({ onReplay }) {
    return React.createElement("section", { id: "ending", className: "ending-sec" },
        React.createElement(Stars, { count: 45 }),
        React.createElement(Floaters, { count: 14 }),
        React.createElement(Heading, { eyebrow: "Our story doesn't end here", sub: "Three years down, countless beautiful memories ahead." }, "To Be Continued... \u267E\uFE0F"),
        React.createElement(Reveal, null,
            React.createElement("div", { className: "ending glass" }, S.ending.map((t, i) => React.createElement("p", { key: i, className: i > 1 ? "script" : "" }, t)))),
        React.createElement("button", { className: "btn glow", onClick: onReplay }, "Replay Our Beautiful Story"));
}
function App() {
    const [loading, setLoading] = useState(true), [playing, setPlaying] = useState(false), [run, setRun] = useState(0);
    const userPaused = useRef(false), bar = useRef(null);
    useEffect(() => { const t = setTimeout(() => setLoading(false), 1600); return () => clearTimeout(t); }, []);
    useEffect(() => {
        const f = () => { const h = document.documentElement.scrollHeight - innerHeight; bar.current.style.transform = `scaleX(${h ? scrollY / h : 0})`; };
        addEventListener("scroll", f, { passive: true });
        return () => removeEventListener("scroll", f);
    }, []);
    const play = useCallback(() => { try {
        Music.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    }
    catch (e) { } }, []);
    const autoStart = () => { if (!userPaused.current)
        play(); };
    const toggle = () => { if (playing) {
        userPaused.current = true;
        Music.pause();
        setPlaying(false);
    }
    else {
        userPaused.current = false;
        play();
    } };
    const replay = () => { setRun(r => r + 1); go("hero"); };
    return React.createElement("main", null,
        React.createElement("div", { className: "loader " + (loading ? "" : "done"), "aria-hidden": "true" },
            React.createElement("span", null, "\u2665"),
            React.createElement("p", null, "Wrapping your surprise...")),
        React.createElement("div", { className: "progress", ref: bar }),
        React.createElement("button", { className: "music " + (playing ? "on" : ""), onClick: toggle, "aria-label": playing ? "Pause music" : "Play music" },
            playing ? React.createElement("span", { className: "bars" },
                React.createElement("i", null),
                React.createElement("i", null),
                React.createElement("i", null)) : React.createElement("span", { className: "note" }, "\u266B"),
            React.createElement("b", null, playing ? "Pause" : "Music")),
        React.createElement(React.Fragment, { key: run },
            React.createElement(Hero, { onStart: () => { autoStart(); go("envelope"); } })),
        React.createElement(Envelope, { onMusic: autoStart, resetKey: run }),
        React.createElement(Timeline, null),
        React.createElement(Gallery, null),
        React.createElement(Reasons, null),
        React.createElement(Heart, null),
        React.createElement(Wishes, { resetKey: run }),
        React.createElement(Celebration, { resetKey: run }),
        React.createElement(Ending, { onReplay: replay }));
}
ReactDOM.createRoot(document.getElementById("root")).render(React.createElement(App, null));
