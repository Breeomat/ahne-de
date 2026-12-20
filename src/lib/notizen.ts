import type { Text } from './sprache';

// Notizen zum „Testfeld“ ahne.de: was ausprobiert wurde und was davon auf stockhausen-online.de gelandet ist.
// Neueste zuerst. `datum` JJJJ-MM-TT, Texte je Sprache (HTML erlaubt, Links absolut oder über url()).
// `entstehung` (optional): zweiter Absatz „So ist es entstanden“. Keine Heimnetz-Adressen, nichts zur Anwesenheit.
// Nichts erfinden: nur aufschreiben, was wirklich umgesetzt wurde.
export const notizen: { datum: string; titel: Text; text: Text; entstehung?: Text }[] = [
  {
    datum: '2026-12-20',
    titel: { de: 'Die KI-Dokumentenablage', en: 'The AI document filing system' },
    text: {
      de: 'Briefe, Rechnungen und Belege scanne ich nur noch ein, den Rest erledigt eine KI. Alle 15 Minuten schaut ein kleines Programm auf dem PC nach neuen Scans. Claude liest jedes Dokument und erkennt Absender, Datum, Betrag und Thema. Dann bekommt die Datei einen sprechenden Namen und landet im passenden Ordner, zum Beispiel unter Haus & Energie oder Auto. Doppelte Scans werden erkannt und nicht noch einmal abgelegt. Inzwischen sind es über 900 Dokumente. Unter <a href="/unterlagen/">Unterlagen</a> gibt es dazu eine Liste mit Volltextsuche und Filtern. Sie ist verschlüsselt und wird erst im Browser mit dem Passwort geöffnet. Die Dokumente selbst liegen nicht auf der Webseite, ein Klick öffnet sie im eigenen Cloud-Speicher.',
      en: 'I now just scan letters, bills and receipts, and an AI does the rest. Every 15 minutes a small program on the PC looks for new scans. Claude reads each document and picks out the sender, date, amount and topic. The file then gets a meaningful name and goes into the right folder, for example House & energy or Car. Duplicate scans are recognised and not filed twice. There are now more than 900 documents. Under <a href="/unterlagen/">Documents</a> there is a list with full-text search and filters. It is encrypted and only opened in the browser with the password. The documents themselves are not on the website; a click opens them in my own cloud storage.',
    },
    entstehung: {
      de: 'Begonnen hat es am 20. November in einem Chat mit Claude am PC, einen Tag später stand die erste verschlüsselte Liste online. Später kamen Knöpfe zum Löschen und Verschieben dazu: Die Seite legt dafür einen verschlüsselten Auftrag ab, den der PC beim nächsten Lauf ausführt. Gelöscht wird nur in den Papierkorb. Inzwischen gibt es mehrere Passwörter, und seit dem 12. Dezember steckt die Liste auch in „Alles in einem“. Pro Dokument kostet das Einordnen etwa zwei Cent. Damit ein anderer Rechner die Ablage übernehmen kann, gibt es jetzt eine Anleitung. Wichtig dabei: Es darf immer nur ein Rechner gleichzeitig ablegen.',
      en: 'It started on 20 November in a chat with Claude on the PC, and a day later the first encrypted list was online. Later came buttons for deleting and moving: the page stores an encrypted request, which the PC carries out on its next run. Deleting only ever goes to the recycle bin. There are now several passwords, and since 12 December the list has also been part of “All in one”. Filing costs about two cents per document. So that another computer can take over, there is now a handover guide. The key rule: only one computer may do the filing at any one time.',
    },
  },
  {
    datum: '2026-12-18',
    titel: { de: 'Hausduell: leichter und mit neuen Fallen', en: 'House Duel: easier and with new traps' },
    text: {
      de: 'Das <a href="/duell/">Hausduell</a> – Herr Hausmann gegen Katze Minka im geteilten Bildschirm, ein eigener Entwurf im Stil alter Heimcomputer-Spiele – war gegen den Computer zu schwer. Jetzt gibt es zwei Stufen. In der Stufe „Leicht“ (Standard) ist der Computer langsamer, sucht bedächtiger und stellt weniger Fallen. Man ist kürzer benommen und hat 5 Minuten Zeit. Durchsuchte Möbel bekommen ein Häkchen, und Punkte im Plan zeigen, wo noch etwas versteckt ist. Dazu hat jeder jetzt sechs verschiedene Fallen, die sich abwechseln: Gurke, Wecker, Wasserspritze, Staubsauger, Seifenschaum und Wassereimer gegen Katzenhaare, Spielzeugmaus, Federn, Wollknäuel, Milchpfütze und Blumentopf. Sie machen benommen, langsam oder verwirrt (links und rechts vertauscht) oder lassen einen durch die Tür zurückrutschen. Auch auf Englisch und Italienisch („Duello in casa“ mit Mario und Laura).',
      en: 'The <a href="/en/duel/">House Duel</a> – Mr Hausmann versus Minka the cat on a split screen, an original game in the style of old home-computer games – was too hard against the computer. There are now two levels. On “Easy” (the default), the computer is slower, searches more carefully and sets fewer traps. You stay dazed for less time and have 5 minutes. Searched furniture gets a tick, and dots on the map show where things are still hidden. On top of that, each player now has six different traps that take turns: cucumber, alarm clock, water pistol, vacuum cleaner, soap suds and water bucket versus cat hair, toy mouse, feathers, ball of wool, milk puddle and flowerpot. They leave you dazed, slow or muddled (left and right swapped), or slide you back through the door. Also in German and Italian (“Duello in casa” with Mario and Laura).',
    },
  },
  {
    datum: '2026-12-18',
    titel: { de: 'Stromzähler: Haus und Wärmepumpe getrennt', en: 'Electricity meters: house and heat pump separately' },
    text: {
      de: 'Zwei kleine Leser auf den Stromzählern zeigen, was gerade verbraucht und eingespeist wird. Die Wärmepumpe hat keinen eigenen Zähler. Weil die beiden Zähler hintereinander sitzen, lässt sich ihr Verbrauch aber ausrechnen: Gesamtzähler minus Hauszähler. Dazu gibt es Diagramme für Tag, Woche, Monat und Jahr, die Kosten und einen Vergleich mit den Vorjahren.',
      en: 'Two small readers on the electricity meters show what is being used and fed into the grid right now. The heat pump has no meter of its own. But as the two meters sit one behind the other, its consumption can be worked out: main meter minus house meter. There are also charts by day, week, month and year, the costs and a comparison with previous years.',
    },
    entstehung: {
      de: 'Die erste Fassung holte nur die Werte aus der Schnittstelle des Herstellers. Dann fiel auf, dass dort ein Tag erst um 1 Uhr nachts beginnt, das wird jetzt ausgeglichen. Die Wochenansicht, der Kalender und das Widget fürs iPhone kamen am nächsten Tag dazu, jeweils nachdem ich es am Handy ausprobiert hatte.',
      en: 'The first version simply fetched the readings from the manufacturer’s interface. Then it turned out that a day there only starts at 1 a.m., which is now corrected. The weekly view, the calendar and the iPhone widget followed the next day, each after I had tried things out on my phone.',
    },
  },
  {
    datum: '2026-12-13',
    titel: { de: 'Essensplan mit Rezepten', en: 'Meal plan with recipes' },
    text: {
      de: 'Der Essensplan der Woche steht auf der Wandanzeige. Tippt man auf das Gericht, öffnet sich ein Rezept mit Zutaten und Zubereitung. Plan und Rezepte lassen sich ausdrucken. Alte Rezepte wandern nach einer Woche in ein Archiv und können von dort wieder in den Plan übernommen werden.',
      en: 'The weekly meal plan is shown on the wall display. Tap the dish and a recipe opens with ingredients and instructions. The plan and the recipes can be printed. After a week, old recipes move to an archive, from where they can be put back on the plan.',
    },
    entstehung: {
      de: 'Den Plan füge ich als einfachen Text ein. Das Rezept schreibt die KI Claude, sie bekommt dafür nur den Namen des Gerichts. Am kniffligsten war das Drucken vom iPad: Als App auf dem Home-Bildschirm kann die Seite dort nicht drucken. Jetzt zeichnet der kleine PC die Seiten selbst und schickt sie direkt an den Drucker.',
      en: 'I paste the plan in as plain text. The recipe is written by the AI Claude, which is only given the name of the dish. The trickiest part was printing from the iPad: as an app on the home screen, the page cannot print there. Now the small PC draws the pages itself and sends them straight to the printer.',
    },
  },
  {
    datum: '2026-12-12',
    titel: { de: 'Die Wandanzeige', en: 'The wall display' },
    text: {
      de: 'Eine Seite für ein Tablet an der Wand: Uhrzeit, Wetter, Termine, Müllabfuhr, Wärmepumpen, Strom und das Essen des Tages auf einen Blick. Eine kleine Ampel sagt sogar, ob das Wasser zum Duschen warm genug ist.',
      en: 'A page for a tablet on the wall: time, weather, appointments, bin collection, heat pumps, electricity and today’s meal at a glance. A little traffic light even says whether the water is warm enough for a shower.',
    },
    entstehung: {
      de: 'Angefangen hat es mit Uhr, Temperaturen und Wärmepumpen. Am nächsten Tag kamen Wetter, Müll, Geburtstage, Unwetterwarnungen und der Regen der nächsten zwei Stunden dazu. Viel Arbeit steckt in der Größe: Die Seite soll auf dem iPad quer und hoch genauso passen wie auf dem Handy. Seit dem 14. Dezember gibt es das Wichtigste auch als Widget.',
      en: 'It began with a clock, temperatures and the heat pumps. The next day brought weather, bins, birthdays, severe weather warnings and the rain for the next two hours. A lot of work went into the sizing: the page has to fit an iPad in landscape and portrait as well as a phone. Since 14 December the essentials are also available as a widget.',
    },
  },
  {
    datum: '2026-12-12',
    titel: { de: 'Alles in einem', en: 'All in one' },
    text: {
      de: 'Irgendwann waren es so viele Dashboards, dass sie eine gemeinsame Seite brauchten. Dort stehen sie untereinander und lassen sich einzeln zuklappen.',
      en: 'At some point there were so many dashboards that they needed a page of their own. There they are listed one below the other and can be collapsed individually.',
    },
    entstehung: {
      de: 'Das Problem dabei: Eine sichere Internetseite darf keine unverschlüsselten Seiten aus dem Heimnetz einbetten, das verbietet der Browser. Deshalb gibt es zwei Ansichten. Unterwegs zeigt die Seite nur das Dashboard mit Terminen und Wetter. Zu Hause liefert ein kleiner Server dieselbe Seite aus, und dort erscheint alles.',
      en: 'The catch: a secure website is not allowed to embed unencrypted pages from the home network, the browser forbids it. That is why there are two views. When I am out, the page only shows the dashboard with appointments and weather. At home, a small server delivers the same page, and everything appears there.',
    },
  },
  {
    datum: '2026-12-12',
    titel: { de: 'Kameras auf einen Blick', en: 'Cameras at a glance' },
    text: {
      de: 'Ein Dashboard für die Funkkameras: letztes Bild, Temperatur und Akkustand. Wird ein Akku schwach, kommt eine Nachricht aufs Handy.',
      en: 'A dashboard for the wireless cameras: latest picture, temperature and battery level. When a battery runs low, a message goes to my phone.',
    },
    entstehung: {
      de: 'Für die Kameras gibt es keine offizielle Schnittstelle, deshalb steckt eine freie Programmbibliothek darunter. Die Kameras werden beim Abfragen nicht geweckt, das schont die Akkus. Nebenbei messen sie die Temperatur, daraus ist noch am selben Tag ein Verlauf geworden.',
      en: 'There is no official interface for the cameras, so an open-source library does the work underneath. Fetching the data does not wake the cameras, which saves their batteries. They also measure the temperature, and that became a chart the very same day.',
    },
  },
  {
    datum: '2026-12-11',
    titel: { de: 'FRITZ!Box-Dashboard', en: 'FRITZ!Box dashboard' },
    text: {
      de: 'Wie schnell ist das Internet gerade, wie viele Daten gehen durch, und welche Geräte sind im Netz? Das zeigt eine eigene Seite mit Verlauf und regelmäßigem Geschwindigkeitstest.',
      en: 'How fast is the internet right now, how much data is passing through, and which devices are on the network? A page of its own shows all this, with a history and a regular speed test.',
    },
    entstehung: {
      de: 'Vieles verrät die FRITZ!Box im Heimnetz ohne Anmeldung, damit ging es los. Für die vollständige Geräteliste kam später ein eigener Benutzer dazu. Eine Falle: Manche Geräte erschienen noch als verbunden, obwohl sie längst weg waren. Und die Wärmepumpen meldet die Box als inaktiv, obwohl sie laufen.',
      en: 'The FRITZ!Box reveals a lot within the home network without a login, and that was the starting point. A separate user for the full device list came later. One pitfall: some devices still showed up as connected long after they had gone. And the box reports the heat pumps as inactive although they are running.',
    },
  },
  {
    datum: '2026-12-10',
    titel: { de: 'Ein kleiner PC für alles', en: 'One small PC for everything' },
    text: {
      de: 'Die Dashboards laufen auf einem Mini-PC, der den ganzen Tag an ist. Er heißt R2D2.',
      en: 'The dashboards run on a mini PC that is on all day. Its name is R2D2.',
    },
    entstehung: {
      de: 'Am 10. Dezember ist die Wärmepumpen-Auswertung vom alten PC dorthin umgezogen. Danach kam fast jeden Tag etwas dazu. Entstanden ist alles im Gespräch mit Claude: Ich beschreibe, was ich haben möchte, Claude schreibt das Programm, ich probiere es aus und sage, was noch fehlt. Nach einem Stromausfall startet R2D2 von selbst wieder. Das habe ich getestet, indem ich ihm im Betrieb den Strom abgeschaltet habe.',
      en: 'On 10 December the heat pump analysis moved there from the old PC. After that, something new was added almost every day. All of it came about in conversation with Claude: I describe what I would like, Claude writes the program, I try it out and say what is still missing. After a power cut, R2D2 starts up again by itself. I tested that by switching off its power while it was running.',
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
  {
    datum: '2026-12-07',
    titel: { de: 'Das Dashboard für den Tag', en: 'The dashboard for the day' },
    text: {
      de: 'Termine, Wetter, Müllabfuhr, Feiertage und Ferien auf einer Seite, dazu oben ein kurzer Überblick in ganzen Sätzen. Die Seite ist mit einem Passwort geschützt.',
      en: 'Appointments, weather, bin collection, public holidays and school holidays on one page, with a short overview in full sentences at the top. The page is password protected.',
    },
    entstehung: {
      de: 'Die Daten werden jede Nacht und jeden Morgen neu zusammengestellt. Den Überblick schreibt Claude, und zwar nur aus diesen Daten. Veröffentlicht wird alles verschlüsselt, erst der Browser macht es mit dem Passwort lesbar.',
      en: 'The data is put together afresh every night and every morning. Claude writes the overview, using nothing but this data. Everything is published in encrypted form, and only the browser makes it readable with the password.',
    },
  },
  {
    datum: '2026-11-26',
    titel: { de: 'Das Haus-Männchen', en: 'The house figure' },
    text: {
      de: 'Im <a href="/haus/">Haus-Männchen</a> wohnt Herr Hausmann mit seiner Katze Minka in einem Haus voller Pixel. Er kocht, badet, bekommt Besuch und schläft nachts. Man kann ihm zusehen oder mitmachen. Das Wetter und die Tageszeit passen zu Stockhausen.',
      en: 'In the <a href="/en/house/">House figure</a>, Mr Hausmann lives with his cat Minka in a house full of pixels. He cooks, takes baths, has visitors and sleeps at night. You can watch him or join in. The weather and time of day match Stockhausen.',
    },
    entstehung: {
      de: 'Das Vorbild sind alte Heimcomputer-Spiele, die Farben stammen aus der Palette des C64. Am 26. November ging die erste Fassung online und wurde noch am selben Tag genauer gezeichnet. Seitdem wächst das Haus Stück für Stück. Inzwischen gibt es eine italienische Fassung und das Hausduell.',
      en: 'It is modelled on old home-computer games, and the colours come from the C64 palette. The first version went online on 26 November and was redrawn in more detail the very same day. The house has been growing bit by bit ever since. There is now an Italian version and the House Duel.',
    },
  },
  {
    datum: '2026-11-07',
    titel: { de: 'Was machen die Wärmepumpen?', en: 'What are the heat pumps up to?' },
    text: {
      de: 'Zwei Wärmepumpen heizen das Haus. Ein eigenes Dashboard zeigt, was sie gerade tun: Temperaturen, Warmwasser, Strom und Wärme. Eine <a href="/waermepumpe/">Auswertung vom Vortag</a> ist öffentlich.',
      en: 'Two heat pumps heat the house. A dashboard of its own shows what they are doing: temperatures, hot water, electricity and heat. A <a href="/waermepumpe/">report on the previous day</a> (in German) is public.',
    },
    entstehung: {
      de: 'Das Programm fragt beide Pumpen direkt im Heimnetz ab und liest nur, es verstellt nichts. Jede Messung wird gespeichert, inzwischen etwa alle zehn Sekunden. Jede Nacht um 1 Uhr lädt der PC den Bericht vom Vortag hoch. Die zwei gezeichneten Außengeräte oben auf der Seite spielen den ganzen Tag im Zeitraffer nach.',
      en: 'The program queries both pumps directly on the home network and only reads, it never changes any settings. Every reading is stored, by now about every ten seconds. Every night at 1 a.m. the PC uploads the report for the previous day. The two drawn outdoor units at the top of the page replay the whole day in time lapse.',
    },
  },
];

/** Sprungmarke eines Eintrags auf der Notizen-Seite (in beiden Sprachen gleich) */
export const marke = (n: { titel: Text }) =>
  n.titel.de.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
