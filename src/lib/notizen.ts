import type { Text } from './sprache';

// Notizen zum „Testfeld“ ahne.de: was ausprobiert wurde und was davon auf stockhausen-online.de gelandet ist.
// Neueste zuerst. `datum` JJJJ-MM-TT, Texte je Sprache (HTML erlaubt, Links absolut oder über url()).
// Nichts erfinden: nur aufschreiben, was wirklich umgesetzt wurde.
export const notizen: { datum: string; titel: Text; text: Text }[] = [
  {
    datum: '2026-12-18',
    titel: { de: 'Hausduell: leichter und mit neuen Fallen', en: 'House Duel: easier and with new traps' },
    text: {
      de: 'Das <a href="/duell/">Hausduell</a> – Herr Hausmann gegen Katze Minka im geteilten Bildschirm, ein eigener Entwurf im Stil alter Heimcomputer-Spiele – war gegen den Computer zu schwer. Jetzt gibt es zwei Stufen. In der Stufe „Leicht“ (Standard) ist der Computer langsamer, sucht bedächtiger und stellt weniger Fallen. Man ist kürzer benommen und hat 5 Minuten Zeit. Durchsuchte Möbel bekommen ein Häkchen, und Punkte im Plan zeigen, wo noch etwas versteckt ist. Dazu hat jeder jetzt sechs verschiedene Fallen, die sich abwechseln: Gurke, Wecker, Wasserspritze, Staubsauger, Seifenschaum und Wassereimer gegen Katzenhaare, Spielzeugmaus, Federn, Wollknäuel, Milchpfütze und Blumentopf. Sie machen benommen, langsam oder verwirrt (links und rechts vertauscht) oder lassen einen durch die Tür zurückrutschen. Auch auf Englisch und Italienisch („Duello in casa“ mit Mario und Laura).',
      en: 'The <a href="/en/duel/">House Duel</a> – Mr Hausmann versus Minka the cat on a split screen, an original game in the style of old home-computer games – was too hard against the computer. There are now two levels. On “Easy” (the default), the computer is slower, searches more carefully and sets fewer traps. You stay dazed for less time and have 5 minutes. Searched furniture gets a tick, and dots on the map show where things are still hidden. On top of that, each player now has six different traps that take turns: cucumber, alarm clock, water pistol, vacuum cleaner, soap suds and water bucket versus cat hair, toy mouse, feathers, ball of wool, milk puddle and flowerpot. They leave you dazed, slow or muddled (left and right swapped), or slide you back through the door. Also in German and Italian (“Duello in casa” with Mario and Laura).',
    },
  },
  {
    datum: '2026-12-08',
    titel: { de: 'Von hier nach stockhausen-online.de', en: 'From here to stockhausen-online.de' },
    text: {
      de: 'Drei Dinge, die auf ahne.de angefangen haben, laufen inzwischen auch auf der Dorfseite: der <a href="https://stockhausen-online.de/dorf/karte/drohnenflug/">Drohnenflug</a> über Stockhausen, Brummi, die kleine Drohne, und die Notiz „Was steht heute an?“, die jede Nacht aus Wetter und Terminen geschrieben wird.',
      en: 'Three things that started on ahne.de now also run on the village website: the <a href="https://stockhausen-online.de/dorf/karte/drohnenflug/">drone flight</a> over Stockhausen, Brummi the little drone, and the “What’s on today?” note written every night from the weather and the events calendar.',
    },
  },
];
