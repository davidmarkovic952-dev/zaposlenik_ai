import { describe, it, expect, vi } from 'vitest';
import { isValidEmail, isBot, buildLead, submitLead, utmFrom } from '../src/lead';

describe('lead', () => {
  it('validira email', () => {
    expect(isValidEmail('ana@firma.rs')).toBe(true);
    expect(isValidEmail('ana@firma')).toBe(false);
    expect(isValidEmail('ana firma@x.rs')).toBe(false);
  });
  it('honeypot hvata botove', () => {
    expect(isBot('')).toBe(false);
    expect(isBot('http://spam')).toBe(true);
  });
  it('lead sadrži normalizovan email i UTM parametre', () => {
    const l = buildLead('  Ana@Firma.RS ', { pathname: '/', search: '?utm_source=instagram&x=1' }, new Date('2026-11-20T10:00:00Z'));
    expect(l).toEqual({ email: 'ana@firma.rs', source: 'zaposlenik-landing', page: '/', submittedAt: '2026-11-20T10:00:00.000Z', utm: { utm_source: 'instagram' } });
    expect(utmFrom('')).toEqual({});
  });
  it('šalje POST JSON na webhook i prijavljuje grešku', async () => {
    const ok = vi.fn().mockResolvedValue({ ok: true, status: 200 });
    const lead = buildLead('a@b.rs', { pathname: '/', search: '' });
    expect(await submitLead(lead, 'https://hook', ok as unknown as typeof fetch)).toBe('sent');
    expect(JSON.parse(ok.mock.calls[0][1].body).email).toBe('a@b.rs');
    const bad = vi.fn().mockResolvedValue({ ok: false, status: 500 });
    await expect(submitLead(lead, 'https://hook', bad as unknown as typeof fetch)).rejects.toThrow(/500/);
    expect(await submitLead(lead, undefined)).toBe('mailto');
  });
});
