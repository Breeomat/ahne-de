import type { Text } from './sprache';
import { url } from './site';

// Inhalte der Startseite (Deutsch/Englisch). Quelle: Profil „about-me.md“ (Google Drive, AI Ordner/ÜBER MICH).
// Bewusst nicht öffentlich: Beruf und Arbeitgeber, Geburtsdatum, Finanzen, Gesundheit, Geräte.

export const einleitung: Text = {
  de: `Ich lebe in Stockhausen im Vogelsberg und engagiere mich im Dorf: in der Feuerwehr, im Ortsbeirat und in der Gefriergemeinschaft. Die Dorfseite <a href="https://stockhausen-online.de/">stockhausen-online.de</a> habe ich aufgebaut und pflege sie.`,
  en: `I live in Stockhausen in the Vogelsberg region of Hesse, Germany, and volunteer in the village: with the fire brigade, the local council and the community freezer cooperative. I built and maintain the village website <a href="https://stockhausen-online.de/">stockhausen-online.de</a>.`,
};

// Zweiter Teil der Einleitung: ahne.de als Testfeld (Konzept „Variante C“, Dezember 2026)
export const testfeld: Text = {
  de: `ahne.de nutze ich zum Ausprobieren. Gerade zu sehen: der Drohnenflug oben auf der Seite und das <a href="${url('haus/')}">Haus-Männchen</a>, ein kleines Pixelspiel aus Stockhausen.`,
  en: `I use ahne.de to try things out. Currently on show: the drone flight at the top of the page and the <a href="${url('en/house/')}">House figure</a>, a small pixel game set in Stockhausen.`,
};

export const ehrenamt: { name: Text; rolle: Text; href?: string }[] = [
  {
    name: { de: 'Freiwillige Feuerwehr Stockhausen', en: 'Volunteer fire brigade Stockhausen' },
    rolle: { de: 'aktives Mitglied, Kassenwart', en: 'active member, treasurer' },
    href: 'https://stockhausen-online.de/vereine/feuerwehr/',
  },
  {
    name: { de: 'Ortsbeirat Stockhausen', en: 'Local council (Ortsbeirat) Stockhausen' },
    rolle: { de: 'Mitglied, Schriftführer', en: 'member, secretary' },
    href: 'https://stockhausen-online.de/ortsbeirat/',
  },
  {
    name: { de: 'Gefriergemeinschaft Stockhausen', en: 'Community freezer cooperative (Gefriergemeinschaft) Stockhausen' },
    rolle: { de: 'Schriftführer und Geschäftsführer', en: 'secretary and manager' },
    href: 'https://stockhausen-online.de/vereine/gefriergemeinschaft/',
  },
  {
    name: { de: 'stockhausen-online.de', en: 'stockhausen-online.de' },
    rolle: { de: 'Dorfseite für Herbstein-Stockhausen, aufgebaut und gepflegt', en: 'village website for Herbstein-Stockhausen (in German), built and maintained' },
    href: 'https://stockhausen-online.de',
  },
];

// ei: Überraschung beim Antippen (src/components/Ueberraschungen.astro). Kochen nur, wenn src/lib/rezepte.ts Rezepte hat.
export const gernMache: (Text & { ei?: 'kochen' | 'drohne' | 'ki' | 'schalke' | 'urlaub' })[] = [
  { de: 'Kochen – fast täglich, gern auch neue Rezepte', en: 'Cooking – almost every day, often trying new recipes', ei: 'kochen' },
  { de: 'Drohne fliegen', en: 'Flying my drone', ei: 'drohne' },
  { de: 'KI-Werkzeuge: Claude Code, Gemini und Copilot', en: 'AI tools: Claude Code, Gemini and Copilot', ei: 'ki' },
  { de: 'Schalke 04', en: 'Schalke 04', ei: 'schalke' },
  { de: 'Urlaub an Ost- und Nordsee, in Frankreich und auf Korsika', en: 'Holidays on the Baltic and North Sea coasts, in France and on Corsica', ei: 'urlaub' },
];
