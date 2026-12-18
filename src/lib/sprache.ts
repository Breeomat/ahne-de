export type Sprache = 'de' | 'en';
export type Text = Record<Sprache, string>;

// Seitenpaare: der Umschalter springt jeweils auf das Gegenstück in der anderen Sprache
export const seiten = {
  start: { de: '', en: 'en/' },
  impressum: { de: 'impressum/', en: 'en/imprint/' },
  datenschutz: { de: 'datenschutz/', en: 'en/privacy/' },
  // versteckt: 5× auf „Marc“ tippen (Ueberraschungen.astro), nicht in der Sitemap, noindex
  visitenkarte: { de: 'visitenkarte/', en: 'en/business-card/' },
  // öffentlich: Pixel-Spiel „Haus-Männchen“ (Haus.astro), in der Sitemap
  haus: { de: 'haus/', en: 'en/house/' },
  // öffentlich: Split-Screen-Duell Herr Hausmann gegen Minka (Duell.astro), in der Sitemap
  duell: { de: 'duell/', en: 'en/duel/' },
  // versteckt: Browserspiel „Brummis Paketdienst“ (Spiel.astro), nicht in der Sitemap, noindex
  spiel: { de: 'spiel/', en: 'en/game/' },
  // öffentlich: kurze Notizen zum „Testfeld“ (Notizen.astro, Einträge in src/lib/notizen.ts), in der Sitemap
  notizen: { de: 'notizen/', en: 'en/notes/' },
} satisfies Record<string, Text>;
export type Seite = keyof typeof seiten;

export const ui = {
  de: {
    locale: 'de_DE',
    beschreibung: 'Marc Ahne aus Stockhausen im Vogelsberg: Ehrenamt bei Feuerwehr, Ortsbeirat und Gefriergemeinschaft, Hobbys und Kontakt. Mit Drohnenflug über das Dorf.',
    titelZusatz: 'Stockhausen im Vogelsberg',
    notizen: 'Notizen',
    untertitel: 'Stockhausen im Vogelsberg',
    ehrenamt: 'Ehrenamt',
    gernMache: 'Was ich gern mache',
    kontakt: 'Kontakt',
    impressum: 'Impressum',
    datenschutz: 'Datenschutz',
    rechtliches: 'Rechtliches',
    startseite: 'Startseite',
    sprachwahl: 'Sprache',
  },
  en: {
    locale: 'en_GB',
    beschreibung: 'Marc Ahne from Stockhausen, Vogelsberg (Germany): volunteer fire brigade, local council, hobbies and contact – with a drone flight over the village.',
    titelZusatz: 'Stockhausen, Vogelsberg',
    notizen: 'Notes',
    untertitel: 'Stockhausen, Vogelsberg, Germany',
    ehrenamt: 'Volunteering',
    gernMache: 'What I enjoy',
    kontakt: 'Contact',
    impressum: 'Legal notice',
    datenschutz: 'Privacy',
    rechtliches: 'Legal',
    startseite: 'Home',
    sprachwahl: 'Language',
  },
} satisfies Record<Sprache, Record<string, string>>;
