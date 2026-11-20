/** Prijava zainteresovanih (lead) — validacija, zaštita od botova i slanje na webhook (n8n / Formspree / Make). */

export interface Lead { email: string; source: string; page: string; submittedAt: string; utm: Record<string, string> }

export const isValidEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e.trim()) && e.length <= 254;

/** Skriveno polje koje ljudi ne vide; ako je popunjeno, šalje bot. */
export const isBot = (honeypot: string) => honeypot.trim().length > 0;

export function utmFrom(search: string): Record<string, string> {
  const p = new URLSearchParams(search);
  const out: Record<string, string> = {};
  for (const k of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content']) { const v = p.get(k); if (v) out[k] = v.slice(0, 100); }
  return out;
}

export function buildLead(email: string, location: { pathname: string; search: string }, now = new Date()): Lead {
  return { email: email.trim().toLowerCase(), source: 'zaposlenik-landing', page: location.pathname, submittedAt: now.toISOString(), utm: utmFrom(location.search) };
}

export async function submitLead(lead: Lead, webhook: string | undefined, fetcher: typeof fetch = fetch): Promise<'sent' | 'mailto'> {
  if (!webhook) return 'mailto';
  const res = await fetcher(webhook, { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json' }, body: JSON.stringify(lead) });
  if (!res.ok) throw new Error(`Slanje nije uspelo (${res.status})`);
  return 'sent';
}
