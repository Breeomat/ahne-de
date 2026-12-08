import type { Text } from './sprache';

// Notizen zum „Testfeld“ ahne.de: was ausprobiert wurde und was davon auf stockhausen-online.de gelandet ist.
// Neueste zuerst. `datum` JJJJ-MM-TT, Texte je Sprache (HTML erlaubt, Links absolut oder über url()).
// Nichts erfinden: nur aufschreiben, was wirklich umgesetzt wurde.
export const notizen: { datum: string; titel: Text; text: Text }[] = [
  {
    datum: '2026-12-08',
    titel: { de: 'Von hier nach stockhausen-online.de', en: 'From here to stockhausen-online.de' },
    text: {
      de: 'Drei Dinge, die auf ahne.de angefangen haben, laufen inzwischen auch auf der Dorfseite: der <a href="https://stockhausen-online.de/dorf/karte/drohnenflug/">Drohnenflug</a> über Stockhausen, Brummi, die kleine Drohne, und die Notiz „Was steht heute an?“, die jede Nacht aus Wetter und Terminen geschrieben wird.',
      en: 'Three things that started on ahne.de now also run on the village website: the <a href="https://stockhausen-online.de/dorf/karte/drohnenflug/">drone flight</a> over Stockhausen, Brummi the little drone, and the “What’s on today?” note written every night from the weather and the events calendar.',
    },
  },
];
