import { useEffect, useRef, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import "../index.css";
import "./Home.css";

/* ── Particle background ── */
function Particles() {
  const particles = useMemo(() =>
    Array.from({ length: 30 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      size: Math.random() * 3 + 1,
      delay: Math.random() * 15,
      duration: Math.random() * 10 + 10,
    })), []);

  return (
    <div className="particles-container">
      {particles.map((p) => (
        <div
          key={p.id}
          className="particle"
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.size,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
          }}
        />
      ))}
    </div>
  );
}

/* ── 3D Solar Orb ── */
function SolarOrb() {
  const orbRef = useRef(null);

  useEffect(() => {
    let frame;
    let angle = 0;
    const animate = () => {
      angle += 0.3;
      if (orbRef.current) {
        orbRef.current.style.setProperty("--ray-angle", `${angle}deg`);
      }
      frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <div className="solar-scene" ref={orbRef}>
      {/* Outer glow rings */}
      <div className="glow-ring ring-1" />
      <div className="glow-ring ring-2" />
      <div className="glow-ring ring-3" />

      {/* Rotating rays */}
      <div className="rays-wrapper">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className="ray" style={{ transform: `rotate(${i * 30}deg)` }} />
        ))}
      </div>

      {/* Core orb */}
      <div className="orb-core">
        <div className="orb-surface" />
        <div className="orb-highlight" />
        <div className="orb-atmosphere" />
      </div>

      {/* Orbiting panels */}
      <div className="orbit-track orbit-1">
        <div className="orbit-panel">
          <div className="panel-cell" /><div className="panel-cell" /><div className="panel-cell" />
          <div className="panel-cell" /><div className="panel-cell" /><div className="panel-cell" />
        </div>
      </div>
      <div className="orbit-track orbit-2">
        <div className="orbit-panel orbit-panel-sm">
          <div className="panel-cell" /><div className="panel-cell" />
          <div className="panel-cell" /><div className="panel-cell" />
        </div>
      </div>

      {/* Energy particles */}
      <div className="energy-dots">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="energy-dot" style={{ "--i": i }} />
        ))}
      </div>
    </div>
  );
}

/* ── Stat counter ── */
function StatCounter({ end, suffix, label }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const started = useRef(false);

  useEffect(() => {
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !started.current) {
        started.current = true;
        let start = 0;
        const step = end / 60;
        const timer = setInterval(() => {
          start += step;
          if (start >= end) { setCount(end); clearInterval(timer); }
          else setCount(Math.floor(start));
        }, 20);
      }
    });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [end]);

  return (
    <div className="stat-item" ref={ref}>
      <span className="stat-number">{count}{suffix}</span>
      <span className="stat-label">{label}</span>
    </div>
  );
}

/* ── Service Card ── */
function ServiceCard({ icon, title, desc, delay }) {
  return (
    <div className="service-card glass-card fade-up-delay" style={{ animationDelay: `${delay}s` }}>
      <div className="service-icon">{icon}</div>
      <h3>{title}</h3>
      <p>{desc}</p>
      <div className="card-glow" />
    </div>
  );
}

/* ── Main Home ── */
export default function Home() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="home">
      <Particles />

      {/* NAV */}
      <nav className={`navbar ${scrolled ? "navbar-scrolled" : ""}`}>
        <div className="nav-logo">
          <span className="logo-icon">☀</span>
          <span>SOLARA<span className="logo-accent">EPC</span></span>
        </div>
        <div className="nav-links">
          <a href="#services">Services</a>
          <a href="#stats">Impact</a>
          <a href="#process">Process</a>
        </div>
        <Link to="/login" className="btn-primary nav-cta">Get Started</Link>
      </nav>

      {/* HERO */}
      <section className="hero">
        <div className="hero-bg-grid" />

        <div className="hero-content">
          <div className="hero-badge fade-up">
            <span className="badge-dot" />
            India's Premium Solar EPC Partner
          </div>

          <h1 className="hero-title fade-up-delay-1">
            Harness The<br />
            <span className="title-highlight glow-text">Power of Sun</span><br />
            At Scale
          </h1>

          <p className="hero-sub fade-up-delay-2">
            End-to-end solar engineering, procurement & construction for
            residential, commercial, and utility-scale projects across India.
          </p>

          <div className="hero-actions fade-up-delay-3">
            <Link to="/login" className="btn-primary">Start Your Project →</Link>
            <a href="#services" className="btn-outline">Explore Services</a>
          </div>

          <div className="hero-stats fade-up-delay-4">
            <div className="mini-stat">
              <strong>500+</strong> <span>Projects</span>
            </div>
            <div className="stat-divider" />
            <div className="mini-stat">
              <strong>150 MW</strong> <span>Installed</span>
            </div>
            <div className="stat-divider" />
            <div className="mini-stat">
              <strong>98%</strong> <span>Uptime</span>
            </div>
          </div>
        </div>

        <div className="hero-visual">
          <SolarOrb />
        </div>

        <div className="hero-scroll-hint">
          <div className="scroll-mouse"><div className="scroll-wheel" /></div>
          <span>Scroll to explore</span>
        </div>
      </section>

      {/* STATS BAND */}
      <section id="stats" className="stats-band">
        <div className="stats-grid">
          <StatCounter end={500} suffix="+" label="Projects Completed" />
          <StatCounter end={150} suffix=" MW" label="Capacity Installed" />
          <StatCounter end={12} suffix="+" label="States Covered" />
          <StatCounter end={98} suffix="%" label="Client Satisfaction" />
        </div>
      </section>

      {/* SERVICES */}
      <section id="services" className="services-section">
        <div className="section-label">What We Do</div>
        <h2 className="section-title">
          Full-Spectrum <span className="title-highlight">Solar Solutions</span>
        </h2>
        <p className="section-sub">
          From rooftop to utility — we design, build, and maintain solar infrastructure built to last decades.
        </p>

        <div className="services-grid">
          <ServiceCard delay={0}
            icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9,22 9,12 15,12 15,22"/></svg>}
            title="Rooftop Solar" desc="Smart rooftop installations for homes and commercial buildings with net metering and remote monitoring." />
          <ServiceCard delay={0.1}
            icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>}
            title="Ground Mount EPC" desc="Large-scale ground-mounted solar farms engineered for maximum yield per acre with precision tracking." />
          <ServiceCard delay={0.2}
            icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>}
            title="Energy Storage" desc="BESS integration with lithium-ion and flow battery systems for reliable 24/7 solar power supply." />
          <ServiceCard delay={0.3}
            icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="12" r="3"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>}
            title="O&M Services" desc="Proactive operations & maintenance programs including drone inspections and predictive analytics." />
          <ServiceCard delay={0.4}
            icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M9 3H5a2 2 0 00-2 2v4m6-6h10a2 2 0 012 2v4M9 3v18m0 0h10a2 2 0 002-2V9M9 21H5a2 2 0 01-2-2V9m0 0h18"/></svg>}
            title="Solar Consulting" desc="Feasibility studies, yield analysis, and financial modelling for developers and investors." />
          <ServiceCard delay={0.5}
            icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>}
            title="Government Projects" desc="PM-KUSUM, net metering, and state utility-scale solar projects with full compliance management." />
        </div>
      </section>

      {/* PROCESS */}
      <section id="process" className="process-section">
        <div className="section-label">How It Works</div>
        <h2 className="section-title">From <span className="title-highlight">Idea to Energy</span></h2>

        <div className="process-track">
          {[
            { n: "01", title: "Site Survey", desc: "Drone & ground survey, shadow analysis, load profiling." },
            { n: "02", title: "Engineering", desc: "CAD layouts, structural design, single-line diagrams." },
            { n: "03", title: "Procurement", desc: "Tier-1 panels, inverters, and BOS from vetted suppliers." },
            { n: "04", title: "Construction", desc: "Certified installation teams, quality checks at every stage." },
            { n: "05", title: "Commissioning", desc: "Grid synchronization, testing, and handover with training." },
          ].map((step, i) => (
            <div key={i} className="process-step">
              <div className="step-number">{step.n}</div>
              <div className="step-content glass-card">
                <h4>{step.title}</h4>
                <p>{step.desc}</p>
              </div>
              {i < 4 && <div className="step-connector" />}
            </div>
          ))}
        </div>
      </section>

      {/* CTA BAND */}
      <section className="cta-band">
        <div className="cta-sun-bg" />
        <div className="cta-content">
          <h2>Ready to Go Solar?</h2>
          <p>Join 500+ projects already generating clean energy across India.</p>
          <div className="cta-actions">
            <Link to="/login" className="btn-primary cta-btn">Login to Your Portal →</Link>
            <Link to="/signup" className="btn-outline">Create Account</Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <div className="footer-logo">
          <span className="logo-icon">☀</span>
          <span>SOLARA<span className="logo-accent">EPC</span></span>
        </div>
        <p className="footer-tagline">Powering India's clean energy future, one watt at a time.</p>
        <div className="footer-links">
          <Link to="/login">Login</Link>
          <Link to="/signup">Sign Up</Link>
          <a href="#services">Services</a>
        </div>
        <p className="footer-copy">© 2025 SolaraEPC. All rights reserved.</p>
      </footer>
    </div>
  );
}
