/* Helm — Landing page sections */

const { useState, useEffect, useRef } = React;

const APP_VERSION = "v1.0.3";
const APP_SIZE = "187 MB";

const SRC_PATTERN = /^[a-z0-9][a-z0-9_-]{0,31}$/;

/**
 * Download links point at /download, which counts the source and redirects to
 * the current DMG (see functions/download.js). Two reasons: the version is no
 * longer pinned in this file, and clicks become attributable by channel.
 *
 * If the visitor arrived carrying a campaign source (?src= or ?utm_source=),
 * that wins over the on-page position, so a LinkedIn visitor who reads the page
 * and then converts is still credited to LinkedIn. This only reads the URL the
 * visitor already has — nothing is stored, no cookie, no beacon.
 */
function downloadHref(position) {
  let src = position;
  try {
    const params = new URLSearchParams(window.location.search);
    const inbound = (params.get("src") || params.get("utm_source") || "").trim().toLowerCase();
    if (SRC_PATTERN.test(inbound)) src = inbound;
  } catch (_) {
    // Malformed querystring — fall back to the on-page position.
  }
  return `/download?src=${encodeURIComponent(src)}`;
}

/* ============================================================
   Reveal-on-scroll wrapper.
   - If element is already in the viewport at mount, show after delay.
   - Otherwise observe with IntersectionObserver and fire once.
   ============================================================ */
function Reveal({ children, delay = 0, className = "" }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(true);
      return;
    }
    // If already in view at mount, reveal right away (with stagger).
    const rect = ref.current.getBoundingClientRect();
    const vh = window.innerHeight || document.documentElement.clientHeight;
    if (rect.top < vh * 0.9) {
      const t = setTimeout(() => setShown(true), delay + 60);
      return () => clearTimeout(t);
    }
    if (!("IntersectionObserver" in window)) {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          setTimeout(() => setShown(true), delay);
          io.disconnect();
        }
      });
    }, { threshold: 0, rootMargin: "0px 0px -10% 0px" });
    io.observe(ref.current);
    // Safety: if IO never fires after several seconds, show anyway.
    const safety = setTimeout(() => setShown(true), 4000);
    return () => { io.disconnect(); clearTimeout(safety); };
  }, [delay]);
  return (
    <div ref={ref} className={`reveal ${shown ? "is-in" : ""} ${className}`.trim()}>
      {children}
    </div>);

}

/* ============================================================
   Nav
   ============================================================ */
function Nav() {
  return (
    <nav className="container nav">
      <a href="#" className="nav-mark">
        <HelmWheel size={22} spin="slow" />
        <span className="nav-wordmark">Helm</span>
      </a>
      <div className="nav-links">
        <a className="nav-link" href="#anatomy">How it works</a>
        <a className="nav-link" href="#workflows">Workflows</a>
        <a className="nav-link" href="#features">Features</a>
        <a className="nav-link" href="#faq">FAQ</a>
      </div>
      <div className="nav-right">
        <span className="nav-version">{APP_VERSION} for macOS</span>
        <a className="btn btn-primary" href={downloadHref("nav")}>
          <Glyph name="download" size={14} />
          Download for Mac
        </a>
      </div>
    </nav>);

}

/* ============================================================
   Hero
   ============================================================ */
function Hero({ headline, sub, demoStage }) {
  // Headline rendered with the final word gold per brand
  // ("Take the wheel." — "wheel." in Sovereign Gold)
  const parts = (() => {
    const m = headline.match(/^(.*?)(\S+\.?)\s*$/);
    if (!m) return [headline, ""];
    return [m[1], m[2]];
  })();

  return (
    <section className="container hero">
      <div className="hero-left" style={{ textAlign: "left" }}>
        <h1 className="hero-h1">
          {parts[0]}<span className="accent">{parts[1]}</span>
        </h1>
        <p className="hero-sub">{sub}</p>
        <div className="hero-ctas">
          <a className="btn btn-primary btn-lg" href={downloadHref("hero")}>
            <Glyph name="download" size={16} />
            Download for macOS
          </a>
          <a className="btn btn-ghost btn-lg" href="#workflows">
            See workflows
            <Glyph name="arrow-right" size={14} />
          </a>
        </div>
        <div className="hero-spec">
          <span>macOS 13+</span>
          <span>Universal binary</span>
          <span>{APP_SIZE}</span>
          <span>Two workflows free</span>
        </div>
      </div>
      <HeroDemo forceStage={demoStage} />
    </section>);

}
/* ============================================================
   Wheel + Press F — lock screen draft, v3 unlock sequence.
   Stage "lock": golden wheel + Press F on near-black.
   On F: mac desktop fades in, cursor glides in and clicks the
   "Open workspace" icon, three iOS-glass windows pop open with
   the site's own content, then the gate fades and the real
   site is revealed. Dispatches helm:f-pressed on F.
   ============================================================ */
function LockGate() {
  const [stage, setStage] = useState("lock");
  const [gone, setGone] = useState(false);
  const wheelRef = useRef(null);
  const iconRef = useRef(null);
  const timers = useRef([]);
  const after = (ms, fn) => timers.current.push(setTimeout(fn, ms));
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const open = () => {
    if (stage !== "lock") return;
    window.dispatchEvent(new CustomEvent("helm:f-pressed"));
    setStage("flight");
    after(750, () => setStage("mac"));
    after(2100, () => setStage("pop"));
    after(2900, () => setStage("run"));
    after(4400, () => setStage("open"));
    after(5100, () => setGone(true));
  };
  // When the mac scene mounts, fly the wheel from screen centre to its icon slot.
  useEffect(() => {
    if (stage !== "flight") return;
    const raf = requestAnimationFrame(() => {
      const from = wheelRef.current && wheelRef.current.getBoundingClientRect();
      const to = iconRef.current && iconRef.current.getBoundingClientRect();
      if (from && to) {
        const dx = (to.left + to.width / 2) - (from.left + from.width / 2);
        const dy = (to.top + to.height / 2) - (from.top + from.height / 2);
        wheelRef.current.style.transform = `translate(${dx}px, ${dy}px) scale(${(to.width / from.width).toFixed(4)})`;
      }
    });
    return () => cancelAnimationFrame(raf);
  }, [stage]);
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "f" || e.key === "F") open();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  useEffect(() => {
    document.body.classList.toggle("is-locked", !gone);
    return () => document.body.classList.remove("is-locked");
  }, [gone]);
  if (gone) return null;
  const sceneUp = stage !== "lock";
  const running = stage === "run" || stage === "open";
  const popover = stage === "pop" || running;
  return (
    <div className={`lock-gate ${stage === "open" ? "is-open" : ""}`}>
      {sceneUp && (
      <div className={`mac-scene ${sceneUp ? "is-up" : ""} ${popover ? "pop" : ""} ${running ? "run" : ""}`}>
        <div className="mac-menubar">
          <span className="mac-app">Finder</span>
          <span>File</span>
          <span>Edit</span>
          <span>View</span>
          <div className="mac-menubar-icon" ref={iconRef}>
            <HelmWheel size={16} state={running ? "running" : "idle"} spin={running ? "fast" : "slow"} />
          </div>
        </div>
        <div className="mac-desktop">
          <div className="w-side">
            <h2 className="w-head">Your stack is ready.</h2>
            <div className={`w-copy ${running ? "is-in" : ""}`}>
              <div className="w-copy-name">Deep work</div>
              <p className="glass-copy">Editor, terminal, and reader. Notifications silenced, nothing between you and the work.</p>
              <div className="w-copy-meta">VS Code, Terminal, Reader, Do Not Disturb</div>
            </div>
          </div>
          <div className="w-pop">
            <div className="w-pop-head">
              <HelmWheel size={16} />
              <span className="w-pop-name">Helm</span>
            </div>
            <div className="w-row">
              <HelmWheel size={18} />
              <div className="w-row-text">
                <span className="w-row-name">Morning</span>
                <span className="w-row-sub">4 apps, 1 playlist</span>
              </div>
              <span className="w-row-hotkey">⌃⌥M</span>
            </div>
            <div className="w-row">
              <HelmWheel size={18} />
              <div className="w-row-text">
                <span className="w-row-name">Standup</span>
                <span className="w-row-sub">3 apps, DND on</span>
              </div>
              <span className="w-row-hotkey">⌃⌥S</span>
            </div>
            <div className={`w-row ${running ? "is-running" : ""}`}>
              {running ? <HelmWheel size={18} state="running" spin="fast" /> : <HelmWheel size={18} />}
              <div className="w-row-text">
                <span className="w-row-name">Deep work</span>
                <span className={`w-row-sub ${running ? "is-running" : ""}`}>{running ? "Running" : "3 apps, DND on"}</span>
              </div>
              {running ? <span className="w-row-stop">Stop</span> : <span className="w-row-hotkey">⌃⌥D</span>}
              {running && (
                <div className="w-row-items">
                  <span>VS Code</span>
                  <span>Terminal</span>
                  <span>Reader</span>
                </div>
              )}
            </div>
            <div className="w-row">
              <HelmWheel size={18} />
              <div className="w-row-text">
                <span className="w-row-name">Design review</span>
                <span className="w-row-sub">Figma, 2 tabs, Loom</span>
              </div>
              <span className="w-row-hotkey">⌃⌥R</span>
            </div>
            <div className="w-pop-foot">
              <span>Expand details</span>
              <span>5 workflows</span>
            </div>
          </div>
          <div className="w-cursor">
            <Glyph name="cursor" size={18} />
            <span className="w-click-ring" />
          </div>
          <div className={`w-toast ${running ? "is-in" : ""}`}>Deep work is ready.</div>
        </div>
      </div>
      )}
      {stage === "lock" || stage === "flight" ? (
        <div className={`lock-front ${stage === "flight" ? "is-flying" : ""}`}>
          <div className="lock-wheel-fly" ref={wheelRef}>
            <HelmWheel size={300} spin="slow" />
          </div>
          <button className="press-f" onClick={open}>
            Press F
          </button>
        </div>
      ) : null}
    </div>);

}

/* ============================================================
   Anatomy — How it works (3 numbered steps)
   ============================================================ */
const HOW_IT_WORKS_STEPS = [
  { id: "01", title: "Configure once",   body: "Define a workflow: apps, tabs, files." },
  { id: "02", title: "Click the wheel",  body: "One click, right from the menu bar." },
  { id: "03", title: "Your stack opens", body: "Apps launch. Tabs load. State preserved." },
  { id: "04", title: "Take the wheel",   body: "Switch contexts in seconds." },
];

function Anatomy() {
  return (
    <section className="container section" id="anatomy">
      <Reveal>
        <div className="section-head">
          <h2 className="section-title">
            Four steps. One <span style={{ color: "var(--helm-gold)" }}>click.</span>
          </h2>
        </div>
      </Reveal>

      <div className="steps">
        {HOW_IT_WORKS_STEPS.map((step, i) => (
          <Reveal key={step.id} delay={i * 100}>
            <div className="step">
              <div className="step-num">{step.id}</div>
              <h3 className="step-title">{step.title}</h3>
              <p className="step-body">{step.body}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ============================================================
   Workflow examples
   ============================================================ */
const WORKFLOW_EXAMPLES = [
{
  name: "Mornings",
  hotkey: "⌃⌥1",
  summary: "Inbox, calendar, a clean slate.",
  items: [
  { label: "Mail", kind: "App" },
  { label: "Calendar · Today", kind: "App" },
  { label: "Notion · Daily note", kind: "Tab" },
  { label: "Slack · DMs", kind: "App" }]

},
{
  name: "Deep work",
  hotkey: "⌃⌥2",
  summary: "Editor, tracker, music. Notifications off.",
  items: [
  { label: "VS Code · /repo/api", kind: "App" },
  { label: "Linear · Current cycle", kind: "Tab" },
  { label: "Spotify · Focus playlist", kind: "App" },
  { label: "Do Not Disturb", kind: "Mode" }]

},
{
  name: "On-call",
  hotkey: "⌃⌥3",
  summary: "Every incident dashboard in 1.2 seconds.",
  items: [
  { label: "Datadog · Production", kind: "Tab" },
  { label: "PagerDuty · Active", kind: "Tab" },
  { label: "Terminal · prod-shell", kind: "App" },
  { label: "Zoom · Bridge", kind: "App" }]

}];


function Workflows() {
  return (
    <section className="container section" id="workflows">
      <Reveal>
        <div className="section-head">
          <div />
          <h2 className="section-title">
            A stack for every mode.
          </h2>
        </div>
      </Reveal>

      <div className="workflows">
          {WORKFLOW_EXAMPLES.map((wf, i) =>
          <Reveal key={wf.name} delay={i * 100}>
            <div className="workflow-card">
              <div className="workflow-card-head">
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <HelmWheel size={18} spin="slow" />
                  <span className="workflow-name">{wf.name}</span>
                </div>
                <span className="workflow-hotkey">{wf.hotkey}</span>
              </div>
              <p className="workflow-summary">{wf.summary}</p>
              <div className="workflow-items">
                {wf.items.map((it) =>
              <div className="workflow-item" key={it.label}>
                    <span className="bullet" />
                    <span>{it.label}</span>
                  </div>
              )}
              </div>
            </div>
          </Reveal>
          )}
        </div>
    </section>);

}

/* ============================================================
   Features strip
   ============================================================ */
const FEATURES = [
{
  icon: "menubar",
  title: "Menu bar native",
  body: "No Dock. No splash. One click from the menu bar."
},
{
  icon: "bolt",
  title: "JXA automation",
  body: "Talks to macOS through JavaScript for Automation. No URL schemes."
},
{
  icon: "lock",
  title: "Local config",
  body: "Your workflows never leave your machine."
},
{
  icon: "sliders",
  title: "Everything is editable",
  body: "Edit workflows right in the popover."
}];


function Features() {
  return (
    <section className="container section" id="features">
      <Reveal>
        <div className="section-head">
          <div />
          <h2 className="section-title">A precision instrument.</h2>
        </div>
      </Reveal>
      <div className="features">
          {FEATURES.map((f, i) =>
          <Reveal key={f.title} delay={i * 80}>
            <div className="feature">
              <div className="feature-icon"><Glyph name={f.icon} size={22} /></div>
              <h3 className="feature-title">{f.title}</h3>
              <p className="feature-body">{f.body}</p>
            </div>
          </Reveal>
          )}
        </div>
    </section>);

}

/* ============================================================
   FAQ
   ============================================================ */
const FAQS = [
{
  q: "Does Helm need accessibility permissions?",
  a: "Yes. Helm talks to macOS through JavaScript for Automation, which needs the Automation permission per app. You grant it once, on first launch."
},
{
  q: "Where are my workflows stored?",
  a: "In ~/Library/Application Support/Helm/workflows.json. Plain JSON. Edit it by hand if you want. Sync it with your dotfiles. It never leaves your machine."
},
{
  q: "What can a workflow include?",
  a: "Apps, browser tabs (Safari, Chrome, Arc), files, terminal sessions with starting directories, calendar events to open, and a macOS focus mode to engage. Add as many as you need."
},
{
  q: "Can I trigger workflows without opening the popover?",
  a: "Yes. Every workflow can be assigned a global hotkey. Press the keys from anywhere, and Helm runs the stack without ever showing UI."
},
{
  q: "Apple Silicon or Intel?",
  a: "Universal binary. Native on M-series. Runs on Intel back to macOS 13."
},
{
  q: "What if an app isn't installed?",
  a: "Helm names what failed and continues with the rest of the stack. 'Couldn't open Slack. Slack is not installed.' No celebration, no apology, just the fact."
}];


function FAQItem({ q, a, defaultOpen }) {
  const [open, setOpen] = useState(!!defaultOpen);
  return (
    <div className={`faq-item ${open ? "open" : ""}`}>
      <button className="faq-q" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        <span>{q}</span>
        <span className="sign" aria-hidden="true" />
      </button>
      {open && <p className="faq-a">{a}</p>}
    </div>);

}

function FAQ() {
  return (
    <section className="container section" id="faq">
      <Reveal>
        <div className="section-head">
          <div />
          <h2 className="section-title">Answers, plainly.</h2>
        </div>
      </Reveal>
      <Reveal delay={80}>
        <div className="faq">
          {FAQS.map((f) =>
          <FAQItem key={f.q} q={f.q} a={f.a} />
          )}
        </div>
      </Reveal>
    </section>);

}

/* ============================================================
   Final CTA
   ============================================================ */
function FinalCTA() {
  return (
    <section className="container final-cta" id="download">
      <Reveal>
        <h2>
          Take the wheel.
        </h2>
        <p>One click. Your entire stack is running.</p>
        <a className="btn btn-primary btn-lg" href={downloadHref("cta")}>
          <Glyph name="download" size={16} />
          Download for macOS
        </a>
        <div className="cta-spec">
          {APP_VERSION}, {APP_SIZE}, macOS 13+. Two workflows free, everything for a one-time $9.
        </div>
      </Reveal>
    </section>);

}

/* ============================================================
   Footer
   ============================================================ */
function Footer() {
  return (
    <footer className="container footer">
      <div className="footer-meta">
        <span>© 2026 Helm</span>
        <span>{APP_VERSION}</span>
        <span>Built for macOS</span>
        <a className="footer-link" href="/privacy.html">Privacy</a>
        <a className="footer-link" href="/terms.html">Terms</a>
      </div>
      <div className="footer-right">
        <HelmWheel size={18} spin="slow" />
        <span className="footer-wordmark">Helm</span>
      </div>
    </footer>);

}

Object.assign(window, { Nav, Hero, LockGate, Anatomy, Workflows, Features, FAQ, FinalCTA, Footer, Reveal });