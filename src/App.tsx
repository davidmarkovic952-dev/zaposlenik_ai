import { useEffect, useState, type FormEvent } from 'react';
import { SCENARIOS } from './demoScreens';
import { buildLead, isBot, isValidEmail, submitLead } from './lead';

const WEBHOOK = import.meta.env.VITE_LEAD_WEBHOOK as string | undefined;
const CONTACT = (import.meta.env.VITE_CONTACT_EMAIL as string | undefined) || 'davidmarkovic952@gmail.com';
const reduceMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Telefon sa razgovorom: poruke stižu jedna po jedna, kao u pravom inboxu. */
function Phone() {
  const [id, setId] = useState(SCENARIOS[0].id);
  const [shown, setShown] = useState(reduceMotion() ? 99 : 1);
  const s = SCENARIOS.find(x => x.id === id)!;

  useEffect(() => {
    if (reduceMotion()) return;
    setShown(1);
    const timers = s.messages.slice(1).map((_, i) => setTimeout(() => setShown(i + 2), 900 + i * 1300));
    return () => timers.forEach(clearTimeout);
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const typing = shown < s.messages.length && s.messages[shown]?.from === 'asistent';
  return (
    <div className="phone-wrap">
      <div className="scenario-switch" role="tablist" aria-label="Vrsta radnje">
        {SCENARIOS.map(x => (
          <button key={x.id} role="tab" aria-selected={x.id === id} className={x.id === id ? 'on' : ''} onClick={() => setId(x.id)}>{x.label}</button>
        ))}
      </div>
      <div className="phone" aria-live="polite">
        <div className="phone-head">
          <span className="avatar" aria-hidden="true">{s.account[0].toUpperCase()}</span>
          <div><b>{s.account}</b><small>Odgovara Zaposlenik</small></div>
        </div>
        <div className="thread">
          {s.messages.slice(0, shown).map((m, i) => <p key={`${id}-${i}`} className={`bubble ${m.from}`}>{m.text}</p>)}
          {typing && <p className="bubble asistent typing" aria-label="Asistent kuca"><i /><i /><i /></p>}
        </div>
      </div>
      <p className="phone-note">{s.note}</p>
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
    if (!isValidEmail(email)) return setError('Upišite ispravnu email adresu, npr. ime@salon.rs.');
    setState('sending');
    try {
      const result = await submitLead(buildLead(email, location), WEBHOOK);
      if (result === 'mailto') location.href = `mailto:${CONTACT}?subject=${encodeURIComponent('Zaposlenik.AI — proba')}&body=${encodeURIComponent(`Email: ${email}`)}`;
      setState('done');
    } catch {
      setError(`Slanje nije prošlo. Pišite direktno na ${CONTACT}.`);
      setState('idle');
    }
  };
  if (state === 'done') return <p className="form-done">Primili smo prijavu. Javljamo se u roku od jednog radnog dana da dogovorimo postavljanje.</p>;
  return (
    <form className="lead" onSubmit={submit} noValidate>
      <label htmlFor="email">Email radnje</label>
      <div className="lead-row">
        <input id="email" type="email" name="email" placeholder="ime@salon.rs" autoComplete="email" required />
        <input type="text" name="company_website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="honeypot" />
        <button type="submit" disabled={state === 'sending'}>{state === 'sending' ? 'Šaljem…' : 'Zakaži probu'}</button>
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
    </form>
  );
}

const PLANS = [
  { name: 'Probni', price: '0 €', per: 'prvih 14 dana', items: ['Instagram poruke', 'do 50 odgovora', 'postavljanje uz našu pomoć'] },
  { name: 'Radnja', price: '49 €', per: 'mesečno', items: ['Instagram i Facebook poruke', 'odgovori na Google recenzije', 'rezervacije u kalendar', 'neograničen broj odgovora'], main: true },
  { name: 'Više lokacija', price: '149 €', per: 'mesečno', items: ['sve iz paketa Radnja', 'do 5 lokacija', 'odgovori na više jezika', 'mesečni pregled najčešćih pitanja'] }
];
const FAQ = [
  ['Hoće li kupci znati da odgovara program?', 'Ako želite, asistent se predstavlja kao digitalni pomoćnik radnje. Odgovara vašim tonom, ali ne izmišlja da je osoba.'],
  ['Šta ako ne zna odgovor?', 'Ne nagađa. Kupcu kaže da će mu se javiti neko iz radnje, a vama šalje obaveštenje sa celim razgovorom.'],
  ['Odakle zna cene i termine?', 'Iz cenovnika i radnog vremena koje unesete pri postavljanju, i iz vašeg Google ili Calendly kalendara ako ga povežete.'],
  ['Mogu li da prekinem kad hoću?', 'Da. Nema ugovora — otkažete pretplatu i asistent prestaje da odgovara istog dana.']
];

/** Sjajne sfere u pozadini heroja — čist CSS, bez slika. */
function Spheres() {
  return (
    <div className="spheres" aria-hidden="true">
      <i className="s1" /><i className="s2" /><i className="s3" /><i className="s4" /><i className="s5" />
    </div>
  );
}

function MiniChat() {
  return (
    <div className="mini mini-chat" aria-hidden="true">
      <span className="in">Radite li subotom?</span>
      <span className="out">Radimo, 9–15h. Da vas upišem?</span>
      <span className="in">Može, u 11.</span>
    </div>
  );
}
function MiniReview() {
  return (
    <div className="mini mini-review" aria-hidden="true">
      <span className="stars">★★★★★</span>
      <span className="quote">Super usluga, brzo i ljubazno.</span>
      <span className="reply">Hvala vam puno, vidimo se opet!</span>
    </div>
  );
}
function MiniCalendar() {
  return (
    <div className="mini mini-cal" aria-hidden="true">
      {['P', 'U', 'S', 'Č', 'P', 'S', 'N'].map((d, i) => <b key={i}>{d}</b>)}
      {Array.from({ length: 21 }, (_, i) => <span key={i} className={i === 11 ? 'hit' : i % 5 === 2 ? 'busy' : ''}>{i + 4}</span>)}
    </div>
  );
}

export default function App() {
  return (
    <>
      <section className="sky">
        <Spheres />
        <header className="top">
          <a href="#" className="logo">Zaposlenik<span>.ai</span></a>
          <nav aria-label="Glavni meni">
            <a href="#sta">Šta radi</a>
            <a href="#kako">Kako radi</a>
            <a href="#cene">Cene</a>
          </nav>
          <a href="#proba" className="nav-cta">Zakaži probu</a>
        </header>

        <div className="hero">
          <h1>Odgovara na poruke<br />kada vi ne stignete.</h1>
          <p className="lede">Asistent za male radnje koji na Instagramu, Facebooku i Google-u odgovara kupcima o cenama, terminima i radnom vremenu — i upisuje rezervacije dok vi radite.</p>
          <div className="hero-actions">
            <a href="#proba" className="btn">Probaj 14 dana besplatno</a>
            <a href="#kako" className="btn glass">Kako se postavlja</a>
          </div>
        </div>

        <div className="stage">
          <div className="float-card f1" aria-hidden="true"><b>Nova rezervacija</b><span>Petak, 15:00 · Manikir</span></div>
          <div className="float-card f2" aria-hidden="true"><b>Odgovoreno za 4 s</b><span>studio.lepote · Instagram</span></div>
          <div className="float-card f3" aria-hidden="true"><b>Prosleđeno vama</b><span>Reklamacija — čeka vaš odgovor</span></div>
          <Phone />
        </div>
      </section>

      <main>
        <section className="what" id="sta">
          <h2>Tri posla koja više ne radite sami</h2>
          <div className="bento">
            <article className="tile wide"><div><h3>Poruke</h3><p>Pitanja o cenama, terminima i dostavi na Instagramu i Facebooku dobijaju odgovor odmah, i u 2 ujutru.</p></div><MiniChat /></article>
            <article className="tile"><h3>Recenzije</h3><p>Na svaku Google recenziju kratak, ljubazan odgovor. Loše vam prvo šalje na odobrenje.</p><MiniReview /></article>
            <article className="tile"><h3>Rezervacije</h3><p>Proverava slobodne termine u kalendaru i upisuje kupca, bez ijednog poziva.</p><MiniCalendar /></article>
          </div>
        </section>

        <section className="how" id="kako">
          <h2>Postavljanje traje jedno popodne</h2>
          <ol>
            <li><b>Povežete naloge</b><span>Instagram, Facebook stranicu i Google profil radnje — jednom prijavom.</span></li>
            <li><b>Unesete šta asistent treba da zna</b><span>Cenovnik, radno vreme, adresu i kako se obraćate kupcima.</span></li>
            <li><b>Odredite granice</b><span>Šta sme sam da odgovori, a šta prosleđuje vama — reklamacije, popuste, sve van cenovnika.</span></li>
          </ol>
        </section>

        <section className="pricing" id="cene">
          <h2>Cene</h2>
          <div className="plans">
            {PLANS.map(p => (
              <div key={p.name} className={`plan ${p.main ? 'main' : ''}`}>
                <h3>{p.name}</h3>
                <p className="price">{p.price}<span>{p.per}</span></p>
                <ul>{p.items.map(i => <li key={i}>{i}</li>)}</ul>
                <a href="#proba" className={`btn ${p.main ? '' : 'line'}`}>Izaberi</a>
              </div>
            ))}
          </div>
          <p className="fine">Plaća se mesečno, bez ugovora.</p>
        </section>

        <section className="faq">
          <h2>Pitanja</h2>
          {FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
        </section>

        <section className="cta" id="proba">
          <Spheres />
          <div className="cta-inner">
            <h2>Probajte dve nedelje besplatno</h2>
            <p>Ostavite email — javimo se, zajedno unesemo cenovnik i asistent počinje da odgovara istog dana.</p>
            <LeadForm />
          </div>
        </section>
      </main>

      <footer>
        <span>Zaposlenik.ai — Provento Solutions</span>
        <a href={`mailto:${CONTACT}`}>{CONTACT}</a>
      </footer>
    </>
  );
}
