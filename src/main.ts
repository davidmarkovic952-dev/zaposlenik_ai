import { DEMO_SCREENS } from './demoScreens';
import { buildLead, isBot, isValidEmail, submitLead } from './lead';

const WEBHOOK = import.meta.env.VITE_LEAD_WEBHOOK as string | undefined;
const CONTACT = (import.meta.env.VITE_CONTACT_EMAIL as string | undefined) || 'davidmarkovic952@gmail.com';

// Prilagođeni kursor samo na uređajima sa mišem
const cursor = document.getElementById('cursor');
const ring = document.getElementById('cursorRing');
if (matchMedia('(pointer: fine)').matches && cursor && ring) {
  document.addEventListener('mousemove', e => {
    for (const el of [cursor, ring]) { el.style.left = `${e.clientX}px`; el.style.top = `${e.clientY}px`; }
  });
} else { cursor?.remove(); ring?.remove(); document.body.style.cursor = 'auto'; }

// Pojavljivanje sekcija pri skrolu
const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add('visible')), { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

function setStep(idx: number, el: HTMLElement) {
  document.querySelectorAll('.step').forEach(s => s.classList.remove('active'));
  el.classList.add('active');
  document.getElementById('demoMessages')!.innerHTML = DEMO_SCREENS[idx] ?? '';
}

async function handleSubmit(e: SubmitEvent) {
  e.preventDefault();
  const form = e.target as HTMLFormElement;
  const fd = new FormData(form);
  const email = String(fd.get('email') || '');
  const err = document.getElementById('ctaError')!;
  err.style.display = 'none';
  if (isBot(String(fd.get('company_website') || ''))) return;
  if (!isValidEmail(email)) { err.textContent = 'Unesite ispravnu email adresu.'; err.style.display = 'block'; return; }
  const btn = form.querySelector('button')!;
  btn.disabled = true;
  try {
    const result = await submitLead(buildLead(email, location), WEBHOOK);
    if (result === 'mailto') location.href = `mailto:${CONTACT}?subject=${encodeURIComponent('Zaposlenik.AI — želim probu')}&body=${encodeURIComponent(`Email: ${email}`)}`;
    form.style.display = 'none';
    document.getElementById('ctaSuccess')!.style.display = 'block';
  } catch {
    err.textContent = `Nešto nije u redu. Pišite nam direktno na ${CONTACT}.`;
    err.style.display = 'block';
    btn.disabled = false;
  }
}

// Simulacija kucanja u demo razgovoru
setTimeout(() => {
  const bubble = document.querySelector('#demoMessages .typing')?.closest('.msg-bubble') as HTMLElement | null;
  if (!bubble) return;
  setTimeout(() => {
    bubble.textContent = 'Tretman košta od €30 do €60, zavisno od vrste. Koji vas zanima? 😊';
    const time = bubble.nextElementSibling;
    if (time) time.textContent = '14:24 · Odgovoreno za 3 sekunde';
  }, 2000);
}, 1000);

Object.assign(window, { setStep, handleSubmit });
