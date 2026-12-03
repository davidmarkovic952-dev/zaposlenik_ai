import { useEffect, useRef, useState, type FormEvent } from 'react';
import { DEMO_SCREENS, type DemoMessage } from './demoScreens';
import { buildLead, isBot, isValidEmail, submitLead } from './lead';

const WEBHOOK = import.meta.env.VITE_LEAD_WEBHOOK as string | undefined;
const CONTACT = (import.meta.env.VITE_CONTACT_EMAIL as string | undefined) || 'davidmarkovic952@gmail.com';

const FLOATS = [
  { cls: 'float-1', tag: 'Odgovoreno automatski', val: '+247 poruka danas', w: 78 },
  { cls: 'float-2', tag: 'Ušteda vremena', val: '4.2h dnevno', w: 85 },
  { cls: 'float-3', tag: 'Zadovoljstvo klijenata', val: '98.4% pozitivno', w: 98 }
];
const STATS = [
  { n: '3', u: 'min', l: 'Postavljanje' }, { n: '0', u: '€', l: 'Za početak' },
  { n: '24', u: '/7', l: 'AI je uvijek tu' }, { n: '3', u: '+', l: 'Platforme odjednom' }
];
const PLATFORMS = ['Instagram', 'Google Maps', 'Tripadvisor', 'WhatsApp', 'Facebook', 'Booking.com'];
const FEATURES = [
  { icon: '💬', title: 'Instagram DM odgovori', text: 'AI čita poruke i odgovara u vašem stilu — cijene, dostupnost, informacije o proizvodima. Svaki odgovor zvuči kao vi.', tag: 'Instant odgovor' },
  { icon: '⭐', title: 'Automatske recenzije', text: 'Svaka Google ili Tripadvisor recenzija dobija personalizovani odgovor. Zahvalite se zadovoljnima, riješite probleme nezadovoljnih.', tag: 'SEO boost' },
  { icon: '📅', title: 'Rezervacije bez telefona', text: 'Klijenti pitaju za slobodne termine, AI provjeri dostupnost i potvrdi rezervaciju — bez ijednog vašeg klika.', tag: 'Integracija kalendara' },
  { icon: '🎯', title: 'Vaš ton, vaš stil', text: 'AI uči kako komunicirate — formalno ili opušteno, sa emojijima ili bez. Klijenti ne mogu znati razliku.', tag: 'Prilagodljiv' },
  { icon: '📊', title: 'Analitika i izvještaji', text: 'Pratite najčešća pitanja, propuštene upite, i stope konverzije. Saznajte šta vaši klijenti zaista žele.', tag: 'Dashboard' },
  { icon: '🔒', title: 'Potpuna kontrola', text: 'Postavite granice — šta AI smije i ne smije odgovarati. Kompleksna pitanja automatski se proslijede vama.', tag: 'Vi odlučujete' }
];
const STEPS = [
  { title: 'Povežite profil', text: 'Logujte se sa Instagram, Google ili Facebook računom. Jedna autorizacija — sve platforme odjednom.' },
  { title: 'Naučite AI o svom biznisu', text: 'Popunite kratki upitnik: šta radite, kako komunicirate, šta AI ne smije govoriti. To je sve.' },
  { title: 'AI preuzima posao', text: 'Od tog trenutka, svaka poruka, recenzija i upit dobija odgovor — odmah, bez čekanja, 24/7.' },
  { title: 'Vi samo pratite rezultate', text: 'Proverite dashboard kad vam odgovara. Vidite sve odgovore, podesite ton, pratite rast.' }
];
const PLANS = [
  { name: 'Starter', price: 0, period: 'zauvijek besplatno', features: ['50 odgovora / mjesec', '1 Instagram profil', 'Osnovni AI odgovori', 'Email podrška'], cta: 'Počni besplatno' },
  { name: 'Pro', price: 49, period: 'po mjesecu', featured: true, features: ['Neograničeni odgovori', '3 platforme (IG, Google, FB)', 'Rezervacije + kalendar', 'Analitika dashboard', 'Prioritetna podrška', 'Prilagođen ton glasa'], cta: 'Kreni odmah' },
  { name: 'Business', price: 149, period: 'po mjesecu', features: ['Sve iz Pro plana', 'Neograničene platforme', 'Višejezična podrška', 'API pristup', 'Dediciran account manager', 'Prilagođeni AI model'], cta: 'Kontaktiraj nas' }
];
/** Primeri upotrebe — ilustracije tipičnih scenarija, ne izjave stvarnih klijenata. */
const USE_CASES = [
  { icon: '💇', who: 'Beauty salon', text: 'Salon radi 10 sati, a poruke stižu i u 2 ujutro. AI odmah odgovara na pitanja o terminima i cenama i zakazuje, pa klijent ne ode kod konkurencije.' },
  { icon: '🍽️', who: 'Restoran', text: 'Kad Instagram "eksplodira", niko u kuhinji ne stiže da prati poruke. AI odgovara na pitanja o meniju, radnom vremenu i rezervacijama stola.' },
  { icon: '🧳', who: 'Turistička agencija', text: 'Svaka Google recenzija, dobra ili loša, dobija pristojan i brz odgovor — što pomaže i ugledu i lokalnoj pretrazi.' }
];

function useReveal() {
  useEffect(() => {
    const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add('visible')), { threshold: 0.15 });
    document.querySelectorAll('.reveal').forEach(el => io.observe(el));
    return () => io.disconnect();
  }, []);
}

function Cursor() {
  const dot = useRef<HTMLDivElement>(null), ring = useRef<HTMLDivElement>(null);
  const [fine] = useState(() => matchMedia('(pointer: fine)').matches);
  useEffect(() => {
    if (!fine) { document.body.style.cursor = 'auto'; return; }
    const move = (e: MouseEvent) => { for (const el of [dot.current, ring.current]) if (el) { el.style.left = `${e.clientX}px`; el.style.top = `${e.clientY}px`; } };
    document.addEventListener('mousemove', move);
    return () => document.removeEventListener('mousemove', move);
  }, [fine]);
  if (!fine) return null;
  return <><div className="cursor" ref={dot} /><div className="cursor-ring" ref={ring} /></>;
}

function Message({ m, typing }: { m: DemoMessage; typing?: boolean }) {
  return (
    <div className={`msg msg-${m.from}`}>
      <div className="msg-avatar">{m.from === 'ai' ? '🤖' : '👤'}</div>
      <div>
        {typing
          ? <div className="msg-bubble typing"><span className="typing-dot" /><span className="typing-dot" /><span className="typing-dot" /></div>
          : <><div className="msg-bubble">{m.text}</div>{m.time && <div className="msg-time">{m.time}</div>}</>}
      </div>
    </div>
  );
}

function Demo() {
  const [step, setStep] = useState(0);
  const [typing, setTyping] = useState(true);
  useEffect(() => { const t = setTimeout(() => setTyping(false), 3000); return () => clearTimeout(t); }, []);
  const screen = DEMO_SCREENS[step];
  return (
    <div className="demo-container reveal">
      <div className="steps">
        {STEPS.map((s, i) => (
          <div key={s.title} className={`step ${step === i ? 'active' : ''}`} onClick={() => setStep(i)}>
            <div className="step-num">{String(i + 1).padStart(2, '0')}</div>
            <div className="step-content"><h4>{s.title}</h4><p>{s.text}</p></div>
          </div>
        ))}
      </div>
      <div className="demo-screen">
        <div className="demo-topbar">
          <div className="demo-dots"><div className="demo-dot d1" /><div className="demo-dot d2" /><div className="demo-dot d3" /></div>
          <span className="demo-title">Instagram DM — Live Preview</span>
        </div>
        <div className="demo-messages">
          {'dashboard' in screen ? (
            <div className="demo-dashboard">
              <div style={{ fontSize: '2rem', marginBottom: 12 }}>📊</div>
              <div className="demo-dashboard-title">{screen.dashboard.title}</div>
              <div className="demo-dashboard-text">{screen.dashboard.text}</div>
            </div>
          ) : screen.messages.map((m, i) => (
            <Message key={i} m={m} typing={step === 0 && typing && i === screen.messages.length - 1} />
          ))}
        </div>
      </div>
    </div>
  );
}

function LeadForm() {
  const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle');
  const [error, setError] = useState('');
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const email = String(fd.get('email') || '');
    setError('');
    if (isBot(String(fd.get('company_website') || ''))) return;
    if (!isValidEmail(email)) return setError('Unesite ispravnu email adresu.');
    setState('sending');
    try {
      const result = await submitLead(buildLead(email, location), WEBHOOK);
      if (result === 'mailto') location.href = `mailto:${CONTACT}?subject=${encodeURIComponent('Zaposlenik.AI — želim probu')}&body=${encodeURIComponent(`Email: ${email}`)}`;
      setState('done');
    } catch {
      setError(`Nešto nije u redu. Pišite nam direktno na ${CONTACT}.`);
      setState('idle');
    }
  };
  if (state === 'done') return <div className="cta-success">✓ Hvala! Javljamo vam se u roku od 24 sata sa pristupom.</div>;
  return (
    <>
      <form className="cta-form" onSubmit={submit} noValidate>
        <input type="email" className="cta-input" placeholder="vasa@email.com" required name="email" autoComplete="email" />
        <input type="text" name="company_website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="honeypot" />
        <button type="submit" className="cta-submit" disabled={state === 'sending'}>{state === 'sending' ? 'Šaljem…' : 'Probaj besplatno'}</button>
      </form>
      {error && <div className="cta-error">{error}</div>}
    </>
  );
}

export default function App() {
  useReveal();
  return (
    <>
      <Cursor />
      <nav>
        <a href="#" className="nav-logo">ZAPOSLENIK<span>.AI</span></a>
        <ul className="nav-links">
          <li><a href="#features">Funkcije</a></li><li><a href="#how">Kako radi</a></li><li><a href="#pricing">Cijene</a></li>
        </ul>
        <a href="#cta" className="nav-cta">Besplatna demo</a>
      </nav>

      <section className="hero">
        <div className="hero-bg" /><div className="hero-grid" />
        {FLOATS.map(f => (
          <div key={f.cls} className={`hero-float ${f.cls}`}>
            <div className="float-tag">{f.tag}</div><div className="float-val">{f.val}</div>
            <div className="float-bar"><div className="float-bar-fill" style={{ width: `${f.w}%` }} /></div>
          </div>
        ))}
        <div className="hero-badge"><span className="badge-dot" />AI radi za vas — 24/7/365</div>
        <h1>Vaš posao radi<br /><span className="line2">dok vi spavate.</span><br /><span className="line3">AI asistent.</span></h1>
        <p className="hero-sub">ZAPOSLENIK.AI automatski odgovara na Instagram poruke, recenzije i rezervacije — uz ton koji zvuči kao da ste vi pisali. Vaši klijenti ne čekaju, vi ne gubite prodaju.</p>
        <div className="hero-actions">
          <a href="#cta" className="btn-primary">Počni besplatno →</a>
          <a href="#how" className="btn-secondary">▶ Pogledaj demo</a>
        </div>
        <div className="hero-stats">
          {STATS.map(s => <div className="stat" key={s.l}><div className="stat-num">{s.n}<span>{s.u}</span></div><div className="stat-label">{s.l}</div></div>)}
        </div>
      </section>

      <div className="logos-section">
        <p className="logos-label">Integriše se sa platformama koje već koristite</p>
        <div className="logos-track">{PLATFORMS.map(p => <span className="logo-item" key={p}>{p}</span>)}</div>
      </div>

      <section className="features" id="features">
        <div className="section-tag">Funkcije</div>
        <h2 className="section-title">Sve što treba vašem biznisu — <span>automatski.</span></h2>
        <div className="features-grid reveal">
          {FEATURES.map(f => (
            <div className="feature-card" key={f.title}>
              <div className="feature-icon">{f.icon}</div><h3>{f.title}</h3><p>{f.text}</p><span className="feature-tag">{f.tag}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="how-it-works" id="how">
        <div className="section-tag">Kako radi</div>
        <h2 className="section-title">Postavite za <span>3 minute.</span> Radite zauvijek.</h2>
        <Demo />
      </section>

      <section className="pricing" id="pricing">
        <div className="section-tag">Cijene</div>
        <h2 className="section-title">Transparentno. <span>Bez iznenađenja.</span></h2>
        <div className="pricing-grid reveal">
          {PLANS.map(p => (
            <div className={`price-card ${p.featured ? 'featured' : ''}`} key={p.name}>
              <div className="price-name">{p.name}</div>
              <div className="price-amount"><sup>€</sup>{p.price}</div>
              <div className="price-period">{p.period}</div>
              <ul className="price-features">{p.features.map(f => <li key={f}>{f}</li>)}</ul>
              <a href="#cta" className={`price-btn ${p.featured ? 'price-btn-solid' : 'price-btn-outline'}`}>{p.cta}</a>
            </div>
          ))}
        </div>
      </section>

      <section className="testimonials">
        <div className="section-tag">Primeri upotrebe</div>
        <h2 className="section-title">Za koga je <span>Zaposlenik.AI.</span></h2>
        <div className="testi-grid reveal">
          {USE_CASES.map(u => (
            <div className="testi-card" key={u.who}>
              <div className="testi-stars" style={{ fontSize: '1.6rem' }}>{u.icon}</div>
              <p className="testi-text">{u.text}</p>
              <div className="testi-author"><div><div className="testi-name">{u.who}</div><div className="testi-role">Tipičan scenario</div></div></div>
            </div>
          ))}
        </div>
      </section>

      <section className="cta-section" id="cta">
        <div className="section-tag">Počnite danas</div>
        <h2>Spremni da <span>automatizujete?</span></h2>
        <p>Besplatno. Bez kreditne kartice. Postavljanje za 3 minute.</p>
        <LeadForm />
        <p className="cta-note">✓ Besplatan starter plan &nbsp;·&nbsp; ✓ Bez ugovora &nbsp;·&nbsp; ✓ Otkazivanje u bilo kom trenutku</p>
      </section>

      <footer>
        <div className="footer-logo">ZAPOSLENIK<span>.AI</span></div>
        <div className="footer-links">
          <a href="#features">Funkcije</a><a href="#pricing">Cijene</a><a href={`mailto:${CONTACT}`}>Kontakt</a>
        </div>
        <div className="footer-copy">© {new Date().getFullYear()} ZAPOSLENIK.AI</div>
      </footer>
    </>
  );
}
