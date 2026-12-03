/** Primeri razgovora za interaktivni demo (statičan sadržaj). */
export type DemoMessage = { from: 'user' | 'ai'; text: string; time?: string };
export type DemoScreen = { messages: DemoMessage[] } | { dashboard: { title: string; text: string } };

export const DEMO_SCREENS: DemoScreen[] = [
  { messages: [
    { from: 'user', text: 'Zdravo! Imate li slobodan termin u petak u 15h?', time: '14:23' },
    { from: 'ai', text: 'Zdravo! 😊 Da, petak u 15:00 je slobodan! Da li da rezervišem na vaše ime? Samo mi pošaljite broj telefona za potvrdu 📱', time: '14:23 · Odgovoreno za 2 sekunde' },
    { from: 'user', text: 'Koliko košta tretman?', time: '14:24' },
    { from: 'ai', text: 'Tretman košta od €30 do €60, zavisno od vrste. Koji vas zanima? 😊', time: '14:24 · Odgovoreno za 3 sekunde' }
  ] },
  { messages: [
    { from: 'user', text: 'Šta treba da donesem na termin?' },
    { from: 'ai', text: 'Samo sebe! 😄 Mi osiguravamo sve što je potrebno. Preporučujemo da dođete 5 minuta ranije.', time: 'Instant odgovor' }
  ] },
  { messages: [
    { from: 'user', text: 'Radite li nedjeljom?' },
    { from: 'ai', text: 'Da! Nedjeljom radimo od 10:00 do 16:00h. 🕐 Slobodnih termina ima, hoćete da zakažete?', time: 'Odgovoreno odmah' }
  ] },
  { dashboard: { title: 'Dashboard — Danas', text: '247 poruka odgovoreno · 12 rezervacija · 98% pozitivno' } }
];
