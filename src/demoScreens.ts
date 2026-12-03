/** Primeri razgovora za demo na telefonu — po jedan za svaku vrstu radnje. */
export type DemoMessage = { from: 'kupac' | 'asistent'; text: string };
export type Scenario = { id: string; label: string; account: string; messages: DemoMessage[]; note: string };

export const SCENARIOS: Scenario[] = [
  {
    id: 'salon', label: 'Salon', account: 'studio.lepote',
    messages: [
      { from: 'kupac', text: 'Zdravo, imate li slobodan termin u petak oko 15h?' },
      { from: 'asistent', text: 'Zdravo! U petak je slobodno u 15:00 i 16:30. Koji vam više odgovara?' },
      { from: 'kupac', text: '15h. Koliko košta manikir sa gelom?' },
      { from: 'asistent', text: 'Manikir sa gelom je 2.400 din. Zapisala sam vas za petak u 15:00 — pošaljite ime i broj telefona za potvrdu.' }
    ],
    note: 'Termin ide pravo u kalendar salona.'
  },
  {
    id: 'restoran', label: 'Restoran', account: 'kafana.kod.mice',
    messages: [
      { from: 'kupac', text: 'Da li radite u nedelju uveče?' },
      { from: 'asistent', text: 'Radimo do 23h. Želite li da rezervišete sto?' },
      { from: 'kupac', text: 'Da, za šestoro u 20h. Imate li nešto posno?' },
      { from: 'asistent', text: 'Imamo posni pasulj, pastrmku i salate. Sto za šestoro u 20h je rezervisan na vaše ime — vidimo se u nedelju!' }
    ],
    note: 'Pitanja o meniju odgovara iz jelovnika koji ste uneli.'
  },
  {
    id: 'servis', label: 'Auto servis', account: 'servis.milan',
    messages: [
      { from: 'kupac', text: 'Koliko košta mali servis za Golf 7 dizel?' },
      { from: 'asistent', text: 'Mali servis za Golf 7 1.6 TDI je 9.800 din sa uljem i filterima. Kada biste doveli auto?' },
      { from: 'kupac', text: 'A kočnice da pogledate usput?' },
      { from: 'asistent', text: 'Pregled kočnica je besplatan uz servis. Za tačnu cenu delova javiće vam se majstor Milan — prosledila sam mu poruku.' }
    ],
    note: 'Kad ne zna tačan odgovor, poruku prosleđuje vama.'
  }
];
