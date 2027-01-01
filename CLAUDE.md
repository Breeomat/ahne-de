# ahne-de

Persönliche Seite von Marc Ahne unter https://www.ahne.de. Astro 7, statisch, Hosting über GitHub Pages
(Workflow `.github/workflows/deploy.yml`, baut bei jedem Push auf `main`).

## Inhalte pflegen
- Zweisprachig: Deutsch unter `/`, Englisch unter `/en/`. Umschalter oben rechts springt auf das Gegenstück
  (Seitenpaare in `seiten`, Beschriftungen in `ui`: `src/lib/sprache.ts`). Jede Änderung immer in beiden Sprachen.
- Darstellung: fest „Modern“ (`data-stil="modern"` am `<html>` in `src/layouts/Basis.astro`, kein Umschalter mehr).
  Stil in `src/styles/global.css`: Grundregeln oben (frühere „Oldschool“-Ansicht, Fallback ohne das Attribut),
  darunter Abschnitt „Darstellung Modern“. Startseiten-Abschnitte in `<section class="block">`. Bewegung aus bei
  `prefers-reduced-motion`.
- Drohnenflug (Modern, nur Startseite): `src/components/Drohnenflug.astro` – Flugroute (`route`: Kartenpunkte,
  Zoom, Kurs, Ortsnamen je Sprache) und Anzeige; Karte `public/drohne/stockhausen.svg` aus der Grundkarte von
  stockhausen-online (`python3 scripts/drohnenkarte.py <pfad>/basis.svg`). Hinweis „© OpenStreetMap-Mitwirkende“
  unter dem Kontakt bleibt stehen. Route auf Wunsch nur vom Schloss über das Feuerwehrhaus nach Hause, Mühlweg 11a (`zuhause`, Haus leuchtet am Ende), mit fast gleichem Zoom – die frühere lange Route (Sportplatz … Stockhausen von oben) ruckelte, weil die Karte oft neu gezeichnet werden musste.
  Leistung: Die Karte wird nur gelegentlich neu gezeichnet (mit Rand `RAND`, bei Bedarf und 220 ms nach dem Scrollen);
  dazwischen bewegen CSS-Transformationen das fertige Bild. Keine Dauer-Animationen auf der Karte (kosten ständig Rechenzeit).
- Tageszeit: Der Drohnenflug zeigt Stockhausen zur echten Uhrzeit (Sonnenstand `src/scripts/tageszeit.ts`, ohne
  externen Dienst): nachts Laternen, Fensterlicht und Sterne, morgens Nebel über dem Bach, abends goldenes Licht.
  Stile in `global.css` (Abschnitt „Tageszeit“). Zum Testen `?zeit=nacht|daemmerung|morgen|tag|abend` anhängen.
- Überraschungen (Startseite): `src/components/Ueberraschungen.astro` – „112“ tippen oder 3× auf die Feuerwehr-Rolle →
  Einsatz (Blaulicht, Drohne zum Feuerwehrhaus); Hobbys mit `ei` in `src/lib/ueber-mich.ts`: Drohne (Looping), Urlaub (Flug über Korsika), Schalke (Tor + Flug übers Stadion), KI-Werkzeuge
  (Terminal, Claude Code/Gemini/Copilot schicken die Drohne einmal übers Dorf nach Hause – Ausflug `dorfrunde`),
  Kochen (Rezept des Tages aus `src/lib/rezepte.ts`, Auswahl im Browser je Tag, „Noch ein Rezept“ blättert).
- Wetterfenster: Der Drohnenflug zeigt das echte Wetter der aktuellen Stunde (Regen, Schnee mit weißen Dächern, Nebel,
  Wolken, Gewitter; Anzeige TMP/WX). `scripts/wetter.mjs` holt im Workflow vor dem Build die stündliche Vorhersage
  (Open-Meteo, 3 Tage) nach `src/data/wetter.json`; Platzhalter `{ "start": null }` = kein Wetter. Stile in `global.css`
  (Abschnitt „Wetterfenster“). Testen mit `?wetter=klar|wolkig|bedeckt|nebel|niesel|regen|schnee|gewitter`.
- „Brummi“ (Haustier-Drohne, Startseite): `src/components/Brummi.astro` – folgt Maus/Finger, landet bei Langeweile auf
  Überschriften, fliegt mit leerem Akku zur Ladestation (unten links, „Brummis Ladestation“), schläft nachts (Tageszeit des
  Drohnenflugs), antwortet beim Antippen, hält still wenn die Maus nahe kommt (damit man ihn anklicken kann), sagt
  alle 40–70 s von selbst etwas (`plaudern`). Ohne Bewegung bei `prefers-reduced-motion`.
- Ausflüge der Drohne (`ausfluege` in `Drohnenflug.astro`, zeitgesteuert): Korsika (Urlaub), Veltins-Arena (Schalke,
  gezeichnete Karte `public/drohne/schalke.svg`), England/Deutschland (Sprachwechsel auf der Startseite). Karten Korsika
  und Europa aus Natural Earth: `node scripts/korsikakarte.mjs …` bzw. `node scripts/europakarte.mjs …` (Pfade zu
  topojson-client und world-atlas, siehe Kopf der Skripte).
- Sprachwechsel: auf der Startseite erst Drohnenflug Stockhausen ↔ London (Ereignis `drohne:reise`, Skript in
  `Basis.astro`), dann normaler Seitenwechsel; auf den anderen Seiten direkt.
- „Was steht heute an?“ (KI-Tagesnotiz, Startseite unter der Einleitung, intern „logbuch“): `scripts/logbuch.mjs` läuft im Workflow vor dem Build (auch
  per Zeitplan 23:05 UTC, GitHub startet geplante Läufe oft Stunden später), holt Wetter (Open-Meteo, ohne Schlüssel) und Termine der nächsten 7 Tage
  (stockhausen-online.de/termine.ics) und lässt Claude (`claude-opus-5-5`, strukturierte Ausgabe) eine sachliche Notiz (Wetter + Termine)
  DE/EN schreiben → `src/data/logbuch.json`. Braucht das Repository-Secret `ANTHROPIC_API_KEY`; ohne Secret oder bei
  Fehlern bleibt der Platzhalter `{ "datum": null }` und der Abschnitt wird nicht angezeigt. Besucher senden nichts an eine KI.
- Visitenkarte mit Lebenslauf (versteckt): `/visitenkarte/` bzw. `/en/business-card/`, erreichbar über 5× schnell auf
  „Marc“ in der Überschrift der Startseite. Bewusst schlicht (`Basis` mit `schlicht`, ohne Drohne), druckbar, `noindex`
  und nicht in der Sitemap (`verborgen`, Filter in `astro.config.mjs`). Inhalte in `src/lib/lebenslauf.ts` (Quellen im
  Dateikopf); Seite `src/components/Visitenkarte.astro`. Beruf und Arbeitgeber nur hier, nicht auf der Startseite.
  Im Ausdruck/PDF unten Ort, Datum und Unterschriftslinie (`.vk__unterschrift`); die Unterschrift selbst NICHT
  veröffentlichen (Bild nur lokal beim Seiteninhaber).
- Browserspiel „Brummis Paketdienst“ (versteckt): `/spiel/` bzw. `/en/game/`, `src/components/Spiel.astro`. Pakete an
  echten Orten abholen/liefern (Koordinaten aus `dorfkarte.ts` von stockhausen-online), 2 Minuten, Akku → Ladestation am
  Sportplatz; Wind (Stärke/Richtung) und Regen aus `src/data/wetter.json`. `noindex`, nicht in der Sitemap, speichert nichts.
  Test: `?wetter=regen&wind=30&richtung=270`. Zugang: 3× schnell auf „Brummis Ladestation“ tippen (`Brummi.astro`), Brummi gibt ab und zu den Hinweis.
- „Hausduell“ / „House Duel“ (öffentlich, in der Sitemap, Link oben auf den Haus-Seiten „🎮 Hausduell“): `/duell/` bzw. `/en/duel/`,
  `src/components/Duell.astro`; italienisch „Duello in casa“ mit Mario und Laura unter `/it/duello/` (Texte `tIt`, „Italiano“ in der
  Sprachwahl über `italienisch` in `Basis.astro`, Link von `/it/casa/`). Eigener Entwurf im Stil alter Split-Screen-Heimcomputer-Spiele (Wunsch: „wie Spy vs Spy“) –
  bewusst KEINE Nachbildung (eigener Name, eigene Figuren, eigenes Haus, eigene Fallen und Töne). Herr Hausmann (oben) gegen
  Minka (unten), Haus aus 3 × 3 Räumen (`RAUM`, Treppen `VERT`, Türen zwischen Nachbarräumen), je Raum 2–3 Möbel
  (`zeichneMoebel`). Vier Picknick-Sachen (Wurst, Käse, Milch, Fisch) in zufälligen Möbeln; wer alle vier hat und durch die
  Haustür im Flur geht, gewinnt (Uhr 5 Minuten leicht, 4 Minuten schwer). Treffen sich beide, raufen sie (Kissen bzw. Pfote, Gegner lässt etwas fallen). Fallen (je höchstens 3, 5–6 s Pause): je Spieler drei für Möbel und drei für Türen, der Reihe nach (`REIHE`, Wirkung in `ARTEN`):
  Herr Hausmann Gurke/Wecker/Wasserspritze (Möbel), Staubsauger/Seifenschaum/Wassereimer (Tür); Minka Katzenhaare/Spielzeugmaus/Federn,
  Wollknäuel/Milchpfütze/Blumentopf. Wirkungen: benommen (Sache fällt herunter), langsam (5 s), verwirrt (links/rechts vertauscht),
  rutschen (zurück durch die Tür); Texte `arten` je Sprache. Schwierigkeit (`STUFE`, Knöpfe auf der Starttafel, im Browser gemerkt,
  Test `?stufe=leicht|schwer`): „Leicht“ (Standard, auf Wunsch – das Spiel war zu schwer) mit langsamerem Computer, weniger Fallen,
  kürzerer Benommenheit, 5 Minuten, Häkchen an selbst durchsuchten Möbeln und Punkten im Mini-Plan für Räume mit versteckten Sachen;
  „Schwer“ wie die erste Fassung. Spielarten: gegen den Computer
  (`kiDenken`: sucht Möbel ab, jagt den Träger, stellt Fallen) oder zwei Spieler an einer Tastatur; Tastenhilfe unter dem Bild (`tastenhilfe()`, passend zur Spielart, auf Touch-Geräten ausgeblendet); Knöpfe für Handys.
  Pixel-Grafik 320 × 200 (3-fach gezeichnet), Ton im Browser (aus). Test: `?modus=mann|katze|zwei`, `?zeit=30`.
- „Haus-Männchen“ (öffentlich, Link im Seitenfuß; oben Knopf „← Zurück zu ahne.de“, `.haus__zurueck`; Knöpfe, Gruppen, Anzeigeleiste, Rahmen, Tagebuch, Zeitung und Sternkarte im Stil der Startseite: Glas-Karten mit Goldrand, Pillen-Knöpfe, Goldverlauf, Farben aus den Tokens in `global.css`): `/haus/` bzw. `/en/house/`, `src/components/Haus.astro`. Eigener
  Entwurf (keine Nachbildung eines bestehenden Spiels). Dreistöckiges Haus im Querschnitt, Pixel-Grafik (Spielkoordinaten 320×240, gezeichnet
  in Viertelpixeln auf 1280×960, angezeigt 1:1 ohne Glättung; Figuren (Herr Hausmann, Gäste, Kinder, Minka) werden je
  Haltung/Mimik/Farben einmal fein vorgezeichnet und zwischengespeichert (`figur()`, `figurMalen()`, `katzeBild()`):
  Gesicht mit Augen, Brauen, Nase, Mund, Ohr, Mimik nach Laune (froh, müde, hungrig, traurig, erschrocken beim Alarm,
  blinzeln, Mund offen beim Sprechen), Hemd mit Kragen, Knöpfen, Tasche, Gürtel, Hände; Möbel noch in halben Pixeln; Mauer, Dach und Wandeinrichtung einmal vorgezeichnet
  (`statisch()`), Spielfeld breiter als die Textspalte; sichtbare Welt auf Wunsch nach links verbreitert (`L` = 80, `XL` = −80, `WV` = 400 breit, Leinwand 1600×960 bzw. 3200×1920): das Haus bleibt bei x 30–290, links davon freie Fläche mit Landschaft, Feldern, Dorfhäusern und Garten für neue Ideen; Gäste kommen von `RAUS_X` (−95), Fahrzeuge fahren über die ganze Breite; Schrift und Sprechblasen scharf auf der großen Leinwand, Größe passt sich der Bildschirmbreite an).
  Männchen „Herr Hausmann“ (EN „Mr Hausmann“) mit Bedürfnissen lebt seinen Tag (kochen, essen, lesen, fernsehen, basteln, duschen, schlafen; Schlafenszeit
  22:30–6:30 Uhr), Sprechblasen (Wetter, Gradzahl, Jahreszeit/Fest, Laune – keine Termine, Wunsch des Seiteninhabers). Mitmachen: Gegenstände anklicken, Essen hinstellen, Licht, Anklopfen, Brief (Antwort aus
  festen Sätzen, nichts wird gesendet/gespeichert), Dorfzeitung. Echtes Wetter (`src/data/wetter.json`), Sonnenstand
  und Uhrzeit des Besuchers, Blick aufs Dorf aus den Fenstern, Termine der nächsten 14 Tage aus stockhausen-online
  (`scripts/termine.mjs` im Workflow → `src/data/termine.json`, Platzhalter `{ "termine": [] }`).
  Jahreszeiten und Feiertage nach dem echten Datum (`FEST`, `JAHRESZEIT`): Baum im Garten blüht/grün/bunt/kahl,
  fallende Blätter im Herbst, Lichterkette am Dach (1. Advent bis 6. Januar), Adventskranz mit passender Kerzenzahl,
  Weihnachtsbaum statt Stehlampe (24.12.–6.1., Geschenke 24.–26.12.), Nikolausstiefel, Silvester-Feuerwerk, Ostern
  (Karfreitag–Ostermontag: Eier im Garten, Osterstrauß), Halloween-Kürbis (25.–31.10.).
  Katze „Minka“: läuft selbst durchs Haus (auch Treppen), schläft auf Sofa/Bett/Kisten, sitzt auf Fensterbänken,
  frisst am Napf im Flur (wartet miauend, wenn er leer ist – dann füttert sie das Männchen), wird vom Männchen gestreichelt.
  Knöpfe „Katze füttern“, „Wollknäuel werfen“; Klick auf die Katze streichelt sie (Herzchen).
  Wellensittich „Pieps“ (EN „Pip“, IT „Pio“, `VNAME`, `welt.vogel`): Käfig auf dem Kühlschrank (`kaefig` in `OBJ`,
  `vogelKaefigZeichnen`: Kuppel, Gitter, Sitzstange, Schaukel, Futter- und Wassernapf, Tür; nachts mit Tuch abgedeckt),
  Vogel (`vogelZeichnen`: grün-gelb mit Wellen, blaue Wachshaut, langer Schwanz) sitzt, schaukelt, pickt. Herr Hausmann
  füttert ihn (Tätigkeit `vogel`, von selbst wenn der Napf leer wird, Knopf „Pieps füttern“). Büxt alle 7–15 Min. aus
  (oder Knopf „Käfig öffnen“, `vogelFrei`): fliegt zu Landeplätzen im Erdgeschoss (`VPLATZ`: Gardinenstangen, Lampe,
  Fernseher, Sofa, Tisch, Garderobe, Kaminsims), Minka jagt hinterher („Mau-mau-mau!“, `vogelJagd`), nach einigen Plätzen
  holt Herr Hausmann ihn auf die Hand (`vogelfangen`) und setzt ihn zurück (`vogelzurueck`); sonst fliegt er nach einer
  Weile von selbst heim. Währenddessen kein Besuch. Zwitschern bei Ton an (`ton.zwitschern`), „piep“ über dem Vogel.
  Minka setzt sich manchmal vor den Kühlschrank und schaut hoch (`KPLATZ` `kaefig`). Knöpfe in der Gruppe „Minka und Pieps“.
  Besuch (7:30–21 Uhr alle 2,5–5 Minuten, `besuchUpdate`, Liste `GAST` mit Uhrzeitfenster, Kleidung, Sätzen; dieselben
  Gäste nicht kurz hintereinander; Post, Paket, Kaffeebesuch, Freund, Pizza, Heizungsbauer und Schornsteinfeger höchstens einmal
  am Tag – `EINMAL_AM_TAG`; passt zur Uhrzeit niemand, kommt keiner): Postbote, Paketbotin (Paket im Flur → Herr Hausmann packt aus), Nachbar mit Hund,
  Kaffeebesuch (14–17:30, Esstisch, Hund unter dem Tisch, Minka flüchtet), Nachbarin mit Apfelkuchen, Freund zum
  Abendessen (17–20:30, Teller am Tisch), Pizzabote (18–21), Heizungsbauer (geht mit in den Keller zu den Wärmepumpen,
  nennt die Werte von gestern), Schornsteinfeger (danach auf dem Dach), Feuerwehrkamerad, Wanderin, Nachbarskinder
  (Halloween: verkleidet, „Süßes oder Saures!“), bei Schnee schippt der Nachbar den Weg. Gespräche als Sprechblasen.
  Tempo (auf Wunsch ruhiger): Tätigkeiten doppelt so lang, Bedürfnisse sinken halb so schnell, kurze Pause nach jeder
  Tätigkeit, Plaudern alle 50–90 s.
  Dachboden (neu, Viertelpixel): Holzwände mit Fugen, Maserung, Nägeln, Sparren, Kehlbalken und Stützen; Truhe (Herr
  Hausmann stöbert: Fotoalbum, Teddy, Briefe), Plattenspieler mit Boxen, Werkbank mit Lochwand, Schraubstock, Lampe und
  Drohne (Brummi lädt hier), Fernrohr mit Sternkarte, Schaukelstuhl mit Häkeldecke, Modelleisenbahn (Gleisoval, Häuschen,
  Bäume, Zug mit Dampf; fährt beim Spielen und läuft nach, `welt.zug`), Schaukelpferd (wippt, auch wenn Minka darauf
  sitzt). Töne: Pfeife, Rattern, Knarren, Quietschen.
  Wohnzimmer (neu, Viertelpixel): Lowboard mit Flachbildfernseher (Programme: Naturfilm, Nachrichten, Fußball) und
  Soundbar, Aquarium mit Fischen, Pflanzen und Blasen (Aktion „Fische füttern“: Futterflocken, Fische kommen hoch),
  Wandregal mit Büchern, Pendeluhr (zeigt die Uhrzeit, Pendel schwingt, Ticken bei Ton an), Sofa mit Wolldecke,
  Couchtisch mit Puzzle (Aktion „puzzeln“, je Runde ein Viertel fertig, `welt.puzzle`), grüner Ohrensessel (Aktion
  „im Sessel lesen“, Stehlampe geht an, nickt am Ende ein; Minka schläft dort auch), Natursteinkamin mit Sims (Fotos,
  Uhr, Kerze), Funken. Weihnachtsbaum steht an der Stelle der Zimmerpflanze. Klick wählt bei Überlappung das kleinste Objekt.
  Schlafzimmer, Bad, Arbeitszimmer, Küche (neu, Viertelpixel; Keller bleibt vorerst): Schlafzimmer mit Patchworkdecke,
  Nachttisch mit Wecker (klingelt nach dem Aufstehen, `welt.wecker`), Kommode mit Spieluhr (Aktion `spieluhr`, Tänzerin,
  Melodie), Hanteln/Matte (`gymnastik`, Hampelmann, einmal morgens 7–9:30), Kleiderschrank (`umziehen`: Türen auf,
  danach anderes Hemd, `HEMDEN`/`welt.hemd`). Bad: Badewanne mit Löwenfüßen und Vorhang (Duschen per Klick, Schaumbad
  `baden` zufällig bei Hygiene), Spiegelschrank (`rasieren`, Schaum im Gesicht, einmal morgens). Toilette zwischen (verkürzter) Badewanne und Waschbecken (`toilette`: Spülkasten, Klopapier; tagsüber gelegentlich mit Zeitung, nachts als Nacht-Ereignis `klo` verschlafen; danach Spülung und Händewaschen, nachts zurück ins Bett; Test `?zeit=nacht&nacht=klo`, `?tun=toilette`). Arbeitszimmer: Pinnwand
  (Fotos `welt.fotos`), Schreibtischlampe, Fotodrucker (`drucken` → neues Foto an der Pinnwand), Globus auf dem Regal
  (`globus`, dreht sich, Reiseziel-Spruch), feineres Bücherregal. Küche: Kühlschrank mit Kinderbild/Zettel, Herd mit
  Backofen (`backen`: Kuchen geht auf, dann wird gegessen), Spüle, Kaffeemaschine (`kaffeemaschine`), karierte
  Tischdecke, Hängeschrank mit Glastür. Klickflächen über dem Boden mit `ab` (Höhe) in `OBJ`. Hund des Nachbarn
  (`hundBild`, steht/läuft/liegt, wedelt) und Brummi (`brummiZeichnen`, Ringschutz, Rotoren, Kamera, Kufen) in Viertelpixeln.
  Test: `?tun=baden|spieluhr|gymnastik|umziehen|rasieren|drucken|globus|backen|kaffeemaschine|…` (startet nach 2 s).
  Flur, Keller, Außen (neu, Viertelpixel): Flur mit Holzrahmen-Spiegel, Schlüsselbrett, Schuhbank, Kleiderständer,
  Napf mit Pfote; Haustür mit Glas, Briefschlitz, Klinke, Lampe unterm Vordach, Stufen zum Weg. Keller: Wärmepumpen mit
  Schutzgitter und Anzeige, Speicher mit Manometer, Ausdehnungsgefäß, Akku-Module mit Ladebalken, Wechselrichter mit
  Kühlrippen, Waschmaschine mit Bedienleiste, Metallregal mit Einmachgläsern, neue Gefriertruhe (Aktion `eis`, Deckel
  auf, kalter Dampf, Eis in der Hand; öfter bei Hitze). Mauer in vier Ziegeltönen, Efeu, Regenrinnen und Fallrohr links,
  Dachziegel mit Moos, Ortgang, Schornstein mit Ruß, Holztreppen mit Stäben und Pfosten. Landschaft: Sonne mit Strahlen,
  Wolken aus Bällchen, Vögel, ferne Berge, Wald auf den Hügeln, Dorfbäume, Häuser mit Fachwerk/Fenstern/Türen, Kirche mit
  Uhr, Straße mit Mittellinie, feinere Fahrzeuge (Bus, Bäckerwagen, Löschfahrzeug, Traktor). Garten: Apfelbaum mit Rinde,
  Büscheln, Äpfeln (ab August), Lattenzaun, Briefkasten mit Fähnchen, Blumenbeet, Erde mit Steinen und Regenwurm, Igel.
  Leistung: Unbewegtes der Landschaft liegt in `LANDSTATISCH` (neu nur bei Wechsel von Tageszeit, Wetter, Jahreszeit oder
  alle 5 Spielminuten wegen der Dorflichter), Bewegtes zeichnet `landMalen` je Ausschnitt; Garten in `GARTEN`
  (`gartenMalen`). Kopiert werden nur die sichtbaren Ränder ums Haus. Alte Zeichen-Sprites (`sprite`, `KOPF`, `BEINE`,
  `HUND`, `KATZE_*`) entfernt.
  Erkältung (`welt.krank` 0…1): an manchen kalten Tagen (Winter oder unter 4 °C, je Datum festgelegt) oder nach einem
  Einsatz bei Regen/Schnee/Kälte. Niest alle ~40 s, rote Nase und Schal, müde Mimik, legt sich oft hin, kocht Kräutertee
  (`tee`, Wasserkessel auf dem Herd), Wärmflasche im Bett, sagt den Feuerwehr-Alarm ab, fährt nicht einkaufen. „Essen
  hinstellen“ wird zur Suppe und hilft stark; klingt sonst von selbst ab (im Bett schneller). Test: `?krank=1`.
  Einkaufsfahrt (Knopf „Einkaufen schicken“ oder einmal am Tag Mo–Sa 9–17 Uhr): geht zur Haustür hinaus (nutzt den
  Ablauf von `man.alarm` mit `art: 'einkauf'`), sein blaues Auto fährt auf der Dorfstraße weg und zurück (`welt.auto`),
  kommt mit Tüten wieder und räumt den Kühlschrank ein (`einraeumen`). Platz für eine Garage gibt es neben dem Haus nicht,
  das Auto steht außerhalb des Bildes. Fahrrad im Keller (`fahrrad`: repariert, Hinterrad dreht sich, Werkzeug, Ölkanne).
  Test: `?tun=einkaufen`, `?tun=fahrrad`.
  Kopfansichten (`kopfAnsicht`, `kopfFront`, `kopfSeite`, `kopfFein`, Feld `ansicht` in `figur()`): beim Gehen im Profil
  (ein Auge, Nase steht vor, Ohr in der Mitte), beim Sprechen (solange die Sprechblase steht) von vorn (zwei Augen, Nase
  mittig, beide Ohren), sonst schräg wie bisher – auf Wunsch, weil er in der Schrägansicht komisch schaute. Gilt auch für
  Gäste und Kinder; Zubehör (rote Nase, Schnurrbart, Taucherbrille) richtet sich danach.
  Gehen (`GANG`, `gangBein`, `gangBeine`, Feld `phase` 0–3 in `figur()`): menschlicher Schrittzyklus in vier Phasen –
  vorderes Bein setzt mit der Ferse auf, hinteres drückt mit der Spitze ab, beim Durchschwingen beugt sich das Knie und der
  Fuß hebt ab; Bein aus Ober- und Unterschenkel, Schuh rollt ab, Arme schwingen gegenläufig, beim Durchschwingen etwas
  höher. Gilt für Herrn Hausmann, Gäste und Kinder (Treppe von hinten bleibt wie bisher).
  Feine Figuren (Achtelpixel): Herr Hausmann, Gäste, Kinder und Minka werden ab Zeichenmaßstab `RS` ≥ 8 doppelt so fein
  gemalt (`figurFein`, `katzeFein`, glattere Umrisse mit `ellipseFein`; eigener Cache-Schlüssel `|fein`): Augen mit Iris,
  Pupille, Lid und Glanz, Haarsträhnen, Ohrmuschel, Nasenloch, Unterlippe, kariertes Hemd, glänzende Knöpfe, Gürtellöcher,
  Finger, Schnürsenkel und Sohlen; Minka mit Fellhärchen, Schlitzpupillen, Innenohr, feinen Schnurrhaaren und Zehen. Alles
  andere bleibt im Viertelpixel-Raster. `RS` = 8 beim Heranzoomen (die Ansicht wird dann direkt in den Puffer gezeichnet,
  `frame()`; während des weichen Übergangs wie früher vergrößert) und auf großen Bildschirmen (`aufloesung()`: Leinwand
  2560×1920 bei ≥ 1500 Gerätepixeln Breite, S = 8). Läuft die große Leinwand zu langsam (unter ca. 35 Bildern/s, gemessen über 60 Bilder), schaltet sie
  auf 1280×960 zurück (`zuLangsam`). Sprechblasen und Schrift wachsen mit (`S / 4`). Hund und Brummi noch nicht fein.
  Zoom (Knopf „Heranzoomen“/„Ganzes Haus“): zeigt den Raum, in dem Herr Hausmann ist, doppelt so groß und folgt ihm weich
  (`ZOOM`, `ansicht()`, `ANS`); Schrift, Sprechblasen, Computer-Video und Klicks werden über `ANS` umgerechnet. Ist er
  außer Haus, zeigt die Kamera das ganze Haus.
  Träume (`traumZeichnen`, `TRAEUME`): schläft er im Bett, erscheint über dem Bett eine Gedankenblase mit einer kleinen
  Szene (je ca. 22 s, dann 15–35 s Pause, nie zweimal dieselbe hintereinander): mit Brummi über den Vogelsberg fliegen,
  Riesen-Minka, Tor in letzter Minute, Kühlschrank auf Beinen kommt zu Besuch, Schweben im Weltall, Riesenkuchen,
  Löschfahrzeug fahren, Tauchen mit den Fischen. Blase hell über der nächtlichen Abdunklung, im Schlaf „hihi“/„mmh …“;
  nach dem Aufwachen erzählt er oft vom letzten Traum. Test: `?zeit=nacht&traum=flug|katze|tor|kuehl|weltall|kuchen|feuerwehr|fische`.
  Wetterchaos (roter Knopf „Nicht drücken!“ / „Do not press!“, `chaosStarten`, `chaosZeichnen`, `welt.chaos`): die
  Wettermaschine im Keller (`wettermaschine`, Oszilloskop, Zeiger, Lämpchen, roter Knopf, Antenne mit Funken) rattert los,
  vier zufällige Räume bekommen eigenes Wetter (Regen mit Pfütze, Schnee mit Schneeschicht, Sonne mit Sonnenbrille,
  Gewitter mit Blitzen, Wind mit Blättern/Papier, Nebel). Herr Hausmann wacht ggf. auf, nimmt den Regenschirm, läuft in
  den Keller und haut auf den Aus-Knopf (`maschine`); Minka flüchtet auf die Truhe im Dachboden. Spätestens nach 45 s
  schaltet sich die Maschine selbst ab (z. B. wenn er außer Haus ist). Töne: Sirene, Summen, Regen, Donner.
  Drohnen-Lichtshow (Knopf „Drohnen-Lichtshow“, `showStarten`, `showPunkte`, `showZeichnen`, `welt.show`, Tätigkeit `show`):
  Herr Hausmann geht an den Drohnentisch (Werkbank im Dachboden) und nimmt die Fernbedienung; 180 Leuchtdrohnen (`SHOW_N`)
  steigen einzeln aus der Kiste rechts auf dem Tisch auf (Deckel offen, leuchtet) (kein „Laserstrahl“), schweben in einer kleinen Wolke zum Rundfenster und fliegen in Bögen hinaus und formen am Himmel links oben
  nacheinander Herz, Katze, Haus, Stern und „STOCKHAUSEN“ (`SHOW_FORM`, je 10 s, gemächlich auf Wunsch, ca. 85 s gesamt, in echten Sekunden über `spielzeit` – `welt.t` läuft doppelt so schnell; Punkte aus einer kleinen Leinwand gewählt), Finale stiebt bunt auseinander, dann
  landen alle wieder auf dem Tisch. Minka schaut im Dachboden zu, Walzer bei Ton an. Hell auch nachts (nach der Abdunklung gezeichnet).
  U-Boot (Knopf „Abtauchen!“, `flutStarten`, `flutZeichnen`, `flutPegel`, `welt.flut`, ca. 56 s): Wasser steigt vom Keller
  bis unters Dach (nur im Haus, `hausClip`), Wellen, Blasen, sechs Fische schwimmen frei durch die Räume, Herr Hausmann
  schwebt mit Taucherbrille und Schnorchel (`getaucht`), Minka sitzt beleidigt auf dem Schornstein (`flutKatze`), danach
  läuft das Wasser durch den Briefschlitz in den Garten ab.
  Zeitreise (Knopf „Zeitreise“ oder Klick auf die Pendeluhr, `zeitreiseStarten`, `welt.zeit`, 60 s, abwechselnd 1900 und
  2200, Zeitstrudel beim Sprung `zeitTon`): 1900 in Sepia mit Petroleumlampen (`zeitLampen`), Pferdekutsche auf der
  Dorfstraße (`zeitKutsche`), Herr Hausmann mit Schnurrbart und Melone; 2200 bläulich mit fliegenden Autos (`zeitAutos`),
  schwebendem Auto auf der Straße, Roboter-Staubsaugern, goldenem Brummi (`zeitZukunft`) und Visier.
  Hausrakete (Knopf „Abheben!“, `raketeStarten`, `raketeLage`, `welt.rakete`, ca. 46 s): Countdown mit Rütteln und Rauch,
  drei Triebwerke unter dem Keller (`raketeFlammen`), das Haus wird kleiner, der Boden fällt weg, Himmel wird zum All
  (`raketeHimmel`, auch in den Fenstern), Erde und Mond ziehen vorbei (`raketeHintergrund`), drinnen schwebt alles
  (`schwerkraftAus(true, 34)`), Rückkehr am rot-weißen Fallschirm (`fallschirm`), sanfte Landung. Schrift und
  Sprechblasen folgen der Verkleinerung (`schrift()`).
  Im Fernseher (Knopf „Ab in den Fernseher!“, `tvReiseStarten`, `welt.tvreise`, ca. 27 s): Herr Hausmann stellt sich vor
  den Fernseher und wird mit Drehung hineingesogen (`tvReiseZeichnen`), springt winzig durch drei Programme
  (`tvReiseBild`, je 8 s mit Rauschen dazwischen): Naturfilm mit Elefant, der ihn nass spritzt, Fußball mit Tor („TOR!“),
  Nachrichten mit Sprecher, er winkt; Minka sitzt davor und tippt mit der Pfote („Miau? Wo bist du?“), dann purzelt er heraus.
  Zaubersuppe (Knopf „Zaubersuppe“, Tätigkeit `zaubersuppe` am Herd, `welt.suppe`, 45 s): bunte Blasen über dem Topf,
  Regenbogendampf breitet sich im Haus aus (`suppeZeichnen`), dann leichter Farbschleier mit Glitzer; Herr Hausmann
  (Hautfarbe, `mannFarben`), Minka (Fell, `katzeVariante`) und Pieps bekommen je eine andere Farbe aus `SUPPE_FARBEN`
  (grün, lila, orange, blau, pink, gelb), bei jedem Nieser (alle 5–8 s) wechseln alle weiter.
  Die drei schließen sich gegenseitig und mit Chaos, Schwerkraft und Lichtshow aus (`sonderFrei`, ebenso Fernseher und Zaubersuppe); währenddessen kein
  Besuch und kein Plaudern; Ablauf in `sonderUpdate`.
  Konfetti-Falle (Knopf): macht die Kanone über der Haustür scharf (`konfettiScharfMachen`, holt den nächsten Besuch
  näher heran); beim Türöffnen Knall, Konfettiregen, der bleibt eine Weile liegen, Konfetti auf der Kleidung, je Gast ein
  eigener Satz (`konfettiZuenden`), der Schornsteinfeger wird bunt (`BUNT`). Schwerkraft aus (Knopf, `schwerkraftAus`):
  20 s schweben Herr Hausmann, Minka, Besuch und Krempel (Bücher, Kissen, Teller, Socken, Fisch in Wasserblase) mit
  Drehung (`schwebend`, `krempelZeichnen`), dann plumpst alles, „Autsch!“, er räumt auf (`aufraeumen`). Disco im Keller
  (Knopf an/aus, 45 s, `discoAn`/`discoAus`): Discokugel, bunte Lichtkegel, Nebel, Wärmepumpen-Ventilatoren und
  Waschmaschine laufen mit, Herr Hausmann tanzt (`disco`), Minka kommt zuschauen, Disco-Musik bei Ton an.
  Hausarbeit (auch per Klick): Blumen gießen (Zimmerpflanze), Staubsaugen im Wohnzimmer (Sauger steht im Flur),
  Wäsche (Waschmaschine im Keller läuft, danach Wäscheleine im Keller), Abwaschen nach dem Essen (Geschirr auf der
  Spüle), abends gegen 22 Uhr Zähneputzen.
  Brummi zu Besuch (Drohne von der Startseite, gleiches Aussehen; tagsüber alle 10–18 Min. oder Knopf „Brummi rufen“):
  fliegt durchs Rundfenster in den Dachboden, lädt auf der Werkbank (Ladeanzeige), Herr Hausmann grüßt, Minka springt
  nach ihr, danach fliegt Brummi wieder hinaus (`brummiUpdate`, Summen bei Ton an).
  Kaminfeuer brennt herunter (`welt.glut`, ca. 3 Min.), Flammen werden kleiner; Herr Hausmann legt rechtzeitig nach
  oder zündet es später neu an (abends oder unter 6 °C); daneben ein Holzkorb, ohne Feuer nur Asche.
  Keller (Geschoss 0, Treppe vom Erdgeschoss): zwei Wärmepumpen, Warmwasserspeicher, Stromspeicher, Wechselrichter,
  Waschmaschine, Regal. Die Wärmepumpen zeigen den echten Zustand von gestern zur selben Uhrzeit: die Seite lädt
  `/waermepumpe/` und liest dort die eingebetteten Messwerte (`var DD=…,ENDE=`); Ventilator dreht bei Verdichter an,
  Lampe nach Betriebsart. Herr Hausmann schaut nach (Sprechblase mit Vorlauf/Außentemperatur von gestern). Kein Link mehr auf /waermepumpe/ im Hinweistext der Haus-Seite (Wunsch des Seiteninhabers).
  PV-Anlage auf der rechten Dachschräge (bei Schnee weiß) und Stromspeicher: SIMULIERT aus Sonnenstand und Wetter
  (`PV`, 9,9 kWp, 10 kWh, Akku im Spiel 30× schneller), Anzeige oben „PV … kW · Akku … %“, Energiefluss am Kabel.
  Feuerwehr-Alarm (Knopf): Piepser, Herr Hausmann läuft doppelt so schnell zur Haustür, zieht Jacke und Helm an, ist
  ca. eine halbe Minute weg; das Feuerwehrauto mit Blaulicht fährt auf der Dorfstraße in der Landschaft vorbei (in den
  Fenstern und neben dem Haus zu sehen), Martinshorn bei Ton an; danach kommt er müde zurück. Kein Besuch währenddessen.
  Zeitraffer (Knopf): 24 Stunden in 120 s ab 6 Uhr (`RAFFER`, `stunde()`), Figuren und Besuch 5× so schnell (Sprechblasen
  in Echtzeit, `spielzeit`), nur die festen Besuche; Himmel, Wärmepumpen (Vortag), PV und Akku
  laufen mit; Post um 10 Uhr, Kaffeebesuch um 15 Uhr; endet von selbst.
  Dorfleben in der Landschaft (auch durch die Fenster): Felder je Jahreszeit (Saat, Getreide, Stoppeln, Schnee), Traktor
  sät/erntet/pflügt werktags 8–18 Uhr bei trockenem Wetter vor Wohn- und Arbeitszimmerfenster (nicht im Winter),
  Schulbus Mo–Fr gegen 7 und 13 Uhr, Bäckerwagen samstags 8–10 Uhr (Glocke bei Ton an), Lichter in den Dorfhäusern
  gehen nach Sonnenuntergang nach und nach an und spät wieder aus (`dorfFelder`, `dorfFahrzeuge`, `hausLicht`).
  Nachts (`nachtUpdate`, alle 2,5–4 Minuten ein Ereignis, nie zwei gleichzeitig, nie dasselbe zweimal hintereinander – `welt.letzteNacht`): Igel läuft im Garten neben dem Haus bis zur Hauswand und kehrt um (nicht vor dem Keller), Minka jagt eine Motte, Herr Hausmann holt sich
  verschlafen ein Glas Milch und geht zurück ins Bett, bei Vollmond (echte Mondphase) schaut er einmal aus dem
  Schlafzimmerfenster. Der Mond am Himmel zeigt die echte Phase. Nachts plaudert er nicht.
  Weitere Nacht-Ereignisse (`nachtStarten`, im selben Takt wie oben):
  Eule fliegt auf den Apfelbaum (leuchtende Augen, dreht den Kopf, „Huhu“), Fledermäuse ums Dach, Minka schaut aus dem
  Wohnzimmerfenster (`euleZeichnen`); Schlafwandeln: steht mit geschlossenen Augen
  auf, geht langsam mit vorgestreckten Armen los und schläft am falschen Ort weiter (Badewanne, Sofa, Ohrensessel, neben
  dem Napf, Schaukelstuhl; `wandelschlaf`), wacht verwirrt auf und geht zurück ins Bett; Kampf um die Bettdecke: Minka
  legt sich aufs Bett und zieht die Decke weg (Schlafanzug sichtbar), er zieht im Schlaf zurück, am Ende schläft sie
  schnurrend auf seinem Bauch (`deckeVersatz`). Test: `?zeit=nacht&nacht=eule|wandeln|decke`.
  Foto (Knopf): Blitz, „Bitte lächeln!“, speichert das Bild mit Leiste (Name, Adresse, Datum) als PNG auf dem Gerät des
  Besuchers – nichts wird hochgeladen.
  Hof links neben dem Haus (`hofZeichnen`): Garage im Querschnitt (`GAR`, x −79…−46, `garageZeichnen`: Regal, Werkzeug,
  Reifenstapel, Seitentür rechts, Schwingtor links `welt.garage.tor`, Lampe) mit Herrn Hausmanns blauem Auto in
  Menschengröße (`autoGross`); Einkaufsfahrt startet jetzt dort (Phasen `ausfahrt`/`einfahrt`: Tor auf, er sitzt im Auto
  `imAuto`, fährt links hinaus bzw. kommt zurück, steigt mit Tüten aus). Hühnerstall (`STALL`, `stallZeichnen`) auf Stelzen
  mit Hühnerleiter, Legenest mit Eiern (`welt.eier`, morgens 2–3 neue) und Maschendrahtzaun; Hahn und zwei Hühner
  (`welt.huehner`, `huhnZeichnen`, `huehnerUpdate`) laufen herum und picken, nachts im Stall; der Hahn kräht morgens
  („Kikeriki!“, `kraehen`, `ton.kraehen`), Pieps antwortet. Arbeiten draußen (`man.alarm` mit `art: 'draussen'`,
  `DRAUSSEN`, `draussenStarten`, `draussenUpdate`, Requisiten `draussenVorne`): Auto waschen (Schaum, Eimer, danach Glanz),
  Reifen wechseln (Winter-/Sommerreifen), am Motor schrauben (Haube offen), Eier holen (Korb, danach Rührei wenn hungrig),
  Hühner füttern (Futterschale in der Hand, wirft mit erhobenem Arm alle 1,6 s einen Fächer Körner, die auf der Wiese liegen bleiben; Hühner laufen herbei). Von selbst (`draussenAuto`: Eier 7–10:30, Füttern vormittags und
  nachmittags, Garage gelegentlich) oder per Knopf („In die Garage“, „Eier holen“, „Hühner füttern“; Gruppe „Tiere“).
  Nachbarschaftshilfe (Gast `hilfe`, höchstens einmal am Tag, 9–18 Uhr, auch per Besuch-Knopf „Nachbar braucht Hilfe“):
  Der Nachbar klingelt und bittet um Hilfe (`hilfeTuer`), Herr Hausmann geht links hinaus (`man.alarm` mit `art: 'hilfe'`),
  die Szene spielt rechts im Garten am Apfelbaum (`hilfeSzene`, `hilfeZeichnen`, Sprechblase des Nachbarn `welt.hilfeBlase`):
  „katze“ – Nachbars rot getigerte Katze Mimi sitzt im Apfelbaum (`mimiZeichnen`), Herr Hausmann steigt die Leiter hoch, der
  Nachbar hält sie; „leiter“ – der Nachbar steigt hoch, pflückt Äpfel in den Korb (nur wenn der Baum Äpfel trägt,
  `aepfelDa`) oder hängt ein Vogelhäuschen auf (bleibt danach im Baum, `welt.vogelhaus`, `hilfeDeko`); „auto“ – das rote Auto
  des Nachbarn steckt im Schnee/Matsch fest oder hat eine leere Batterie, Herr Hausmann schiebt, es fährt hupend davon.
  Danach kommt er links wieder herein, mehr Spaß, etwas müder. Test: `?besuch=hilfe&hilfe=katze|leiter|auto`.
  Besucher kommen und gehen nur über den Weg links neben dem Haus (nicht vor dem Keller entlang).
  Jahreszeit und Feste auch per Knopf (`kalender()`, „Heute (echt)“ setzt zurück; Silvester stellt auf Abend).
  Besuch auch per Knopf (alle Gäste; „Schnee schippen“ nur bei Schnee).
  Extras: Computer → auf dem Bildschirm läuft eine eigene kleine Animation (Küstenstadt im Sonnenuntergang, Sportwagen;
  bewusst keine Inhalte aus echten Spielen wie GTA – urheberrechtlich geschützt); Fernrohr → echter Sternenhimmel über
  Stockhausen zur aktuellen Uhrzeit (helle Sterne mit Koordinaten, Sternbilder, Mond mit Phase, vereinfachte Bahn);
  Plattenspieler → Rock/Walzer/Disco, das Männchen tanzt passend. Ton (Knopf „🔈 Ton an“ ganz vorn in der Anzeigeleiste über dem Haus, `.haus__tonknopf`, standardmäßig aus): im Browser erzeugt
  (Web Audio, kein Dienst): Schritte, Miauen, Fauchen, Schnurren, Klingel, Klopfen, Tür, Hundebellen, Regen, Donner,
  Kaminknistern, Feuerwerk, Brutzeln, Wasser, Waschmaschine, Tastatur, Fernseher, Schnarchen, Essen, Igel, Traktor,
  Schulbus-Hupe, Bäckerglocke, Martinshorn, Piepser, Staubsauger, Brummi-Summen, eigene kleine Melodien am Plattenspieler.
  Sprechen: jede Sprechblase klingt als kurze Fantasiesprache (Silbentöne, Tonhöhe je Figur, `STIMME`, `ton.plappern`),
  dazu bewegt sich der Mund (`KOPF_OFFEN`, `redet()`); Kinder hoch, Heizungsbauer tief, Brummi piepsig.
  Italienische Fassung „La casa di Mario“ (`/it/casa/`, `src/pages/it/casa/`, Haus.astro mit `sprache="it"`): Herr Hausmann
  heißt Mario, Minka heißt Laura. „Italiano“ erscheint nur auf den Haus-Seiten in der Sprachwahl oben (`Basis.astro`:
  `sprache` darf 'it' sein, Rahmentexte dann englisch) und als Knopf neben „Zurück“. Seitentexte im `texte`-Zweig `it`;
  Spieltexte laufen über das Wörterbuch `src/lib/haus-it.json` (englischer Text → italienisch; `exakt` und `muster`
  mit Platzhaltern), angewandt in `tr()`, `sag()`, `kSag()`, Tagebuch und Sprechblasen (`itTxt`). Neue englische
  Spieltexte immer auch dort übersetzen; `node scripts/haus-it-luecken.mjs` listet fehlende (Satzlisten der Form
  `[[deutsch…], [englisch…]][DE ? 0 : 1]` erkennt es nicht – die von Hand prüfen).
  Test: `?wetter=…` wie beim Drohnenflug, `?zeit=nacht|morgen|tag|abend`, `?datum=JJJJ-MM-TT`,
  `?besuch=post|paket|nachbar|kaffee|nachbarin|freund|pizza|klempner|feger|kamerad|wanderer|kinder|schippen` (Besuch nach 3 s), `?igel=links|rechts`.
- Logo: goldener Stempel „MA“ mit „Stockhausen · Vogelsberg“ im Ring, `src/components/Logo.astro` (Startseite neben dem
  Namen). Browser-Symbol vereinfacht ohne Ringtext: `public/favicon.svg`; `favicon-32.png`, `favicon-192.png` und
  `apple-touch-icon.png` (dunkler Grund) daraus per Playwright erzeugt.
- Wärmepumpe (/waermepumpe/, auf Wunsch kein Link mehr im Seitenfuß; die Seite bleibt, das Haus-Männchen liest dort die Werte): kommt NICHT aus dem Build, sondern vom PC des Seiteninhabers.
  `scripts/waermepumpe/waermepumpe_hochladen.py` liegt dort neben `waermepumpen_dashboard.py` und
  `waermepumpen_auswertung.py` (Ordner `logs` mit den Logdateien und `waermepumpen_strom_verlauf.csv`) und läuft nachts
  um 1 Uhr per Aufgabenplanung (`waermepumpe_hochladen.bat`). Es schreibt in EINEM Commit per GitHub-API (Token in
  `github_token.txt` auf dem PC, nur Contents read/write) EINE Seite `public/waermepumpe/index.html`: die Dashboard-Ansicht
  (Seite `SEITE` aus `waermepumpen_dashboard.py`) im Design von ahne.de (`ahne_stil()`: dunkel, Gold, Schrift Inter aus
  `public/schriften/`). Alle Abfragen werden vorab über `Handler.do_GET` des Dashboards berechnet und eingebettet.
  Nur die 24 Stunden des Vortags (endet um Mitternacht), keine Zeitraum-Auswahl, kein Strom & COP, keine „Auswertung je Tag,
  Woche, Monat“, keine „Alle Messwerte“, kein aktueller
  Betriebszustand (Verdichter an/aus, Betriebsart) – Wunsch des Seiteninhabers. Oben zwei gezeichnete Außengeräte
  (`WP_ANIMATION`, `WP_GERAET`) als Zeitraffer des Vortags (24 h in ca. 48 s, Regler, Pause): Ventilator dreht, wenn der
  Verdichter zu der Uhrzeit lief, Leuchtfarbe nach Betriebsart – Wiedergabe, keine Live-Anzeige. Ohne Dashboard-Skript
  nur die Tagesauswertung des Vortags (`waermepumpen_auswertung.py`) als index.html. `noindex`, nicht in der
  Sitemap, keine IP-Adressen. Meta-Beschreibung für Link-Vorschauen: `BESCHREIBUNG` im Skript (Kopie auf dem PC muss aktuell sein). Die Dateien nicht von Hand bearbeiten, sie werden jede Nacht überschrieben.
- Unterlagen (/unterlagen/, Dokumentenablage, Karte „📁 Unterlagen“ im Seitenfuß mit `rel="nofollow"`, `noindex, nofollow`):
  eigenständiges HTML `public/unterlagen/index.html` mit Passwortfeld; Daten in `public/unterlagen/daten.enc.json`, erst im
  Browser entschlüsselt (`crypto.subtle`, Passwort geht an keinen Server). Format v2: zufälliger Datenschlüssel (AES-GCM 256)
  für die Daten, je Passwort in `zugaenge` verpackt (PBKDF2-SHA256, 600 000 Runden, eigenes Salz) – mehrere Passwörter möglich;
  Format v1 (ein Salz, Schlüssel direkt aus dem Passwort) wird noch gelesen. Inhalt nach dem Entschlüsseln: `dokumente`
  (Titel, Absender, Datum, Betrag, Person, Kategorie/Unterkategorie, Tags, Volltext, Link zur Datei), `kategorien`,
  `unterkategorien`, `stand`, `auftrag`. Ansicht mit Volltextsuche, Filter Person/Jahr, Sortierung, Kategorie-Chips.
  `daten.enc.json` entsteht NICHT im Build: sie kommt als eigener Commit per GitHub-API („Unterlagen: daten.enc.json
  aktualisiert“) vom PC des Seiteninhabers. Die Skripte liegen NICHT in diesem Repository, sondern auf Google Drive unter
  `G:\Meine Ablage\AI Ordner\_System\ablage\`: `ablage.py` (Ablage), `webseite.py` (verschlüsselt und lädt `daten.enc.json` bzw.
  `index.html` hoch), `seite.html` (Vorlage der Seite), `register.js`, `auftraege.py` (führt Löschen/Verschieben aus),
  `absender.py`, `unterkategorien.py`; `automatisch.py` läuft per `pythonw.exe` aus `C:\Users\marc\.ki-ablage\venv`.
  Entstanden in der Claude-Sitzung „AI-gesteuerte Dokumentenablage“ (20.11.2026, auf dem PC). Änderungen an der Seite dort in
  `seite.html` machen, sonst überschreibt der nächste Upload sie. Nicht von Hand bearbeiten.
  Löschen/Verschieben: Die Seite legt verschlüsselte Aufträge (`auftraege/<zeit>-<id>.json`, mit dem Datenschlüssel) per
  GitHub-API in einem privaten Repository ab (Repository und Token nur in `DATEN.auftrag`, also im verschlüsselten Teil); der PC
  führt sie zur vollen/halben Stunde aus (Meldung auf der Seite sagt „innerhalb von 15 Minuten“). Bis dahin „vorgemerkt“,
  zurücknehmbar. `public/robots.txt` sperrt nur `daten.enc.json`. In der Datenschutzerklärung erwähnt.
- Dashboard (/dashboard/, Link im Seitenfuß neben „Unterlagen“ mit `rel="nofollow"`, `noindex`): passwortgeschützt mit demselben Passwort wie /unterlagen/.
  `public/dashboard/index.html` (Stil wie die Unterlagen, Kacheln in `KACHELN` – neue Inhalte dort ergänzen) entschlüsselt
  `daten.enc.json` erst im Browser (Format v2 wie die Unterlagen: zufälliger Datenschlüssel, je Passwort mit PBKDF2
  600 000 Runden/AES-GCM verpackt). Die Datei erzeugt `scripts/dashboard.mjs` im Workflow vor dem Build (nicht eingecheckt,
  `.gitignore`): Termine der nächsten 3 Tage aus dem iCloud-Kalender (geheime Freigabe-Adresse, Serientermine mit
  RRULE/EXDATE, ganztägige Termine), Dorftermine von stockhausen-online (eigene Kachel „Im Dorf“), Unwetterwarnungen des DWD (öffentliche Warnliste `DWD_URL`, Warngebiet
  Vogelsbergkreis `DWD_KREIS` 106535000; Kachel über dem Wetter, Farbe nach Warnstufe 1–4, auch Vorabinformationen; ohne
  Warnung „Derzeit keine Warnungen“; Claude nennt sie zuerst), Feiertage in Hessen (selbst berechnet mit Osterformel, `feiertageHessen`; dazu Heiligabend
  und Silvester als „kein Feiertag“) und Schulferien Hessen (OpenHolidays, `schulferien`, ohne Schlüssel) – Kachel „Feiertage und Ferien“
  für die nächsten 30 Tage, Hinweis „Morgen ist …“ / „Morgen beginnen die …“; Müllabfuhr der nächsten 14 Tage aus dem Abfallkalender Herbstein
  (`MUELL_URL` im Skript, darf öffentlich sein; Kachel „Müllabfuhr“ mit Hinweis „Morgen: … – Tonne heute Abend rausstellen“, Tonnenfarbe
  nach Art), Wetter für 3 Tage
  (Open-Meteo, Tageswerte) und oben „Heute im Überblick“: Absätze je Thema bzw. Tag (Wetter, heute, morgen, übermorgen, Dorf, Müll; je 1–2 Sätze) von Claude (`claude-opus-5-5`, strukturierte Ausgabe,
  nur aus den gelieferten Daten; braucht das vorhandene Secret `ANTHROPIC_API_KEY`, dabei gehen Termine und Wetter an die
  Claude-API). Braucht die Repository-Secrets
  `DASHBOARD_PASSWORT` (dasselbe Passwort wie bei den Unterlagen; mehrere je Zeile) und `ICLOUD_KALENDER_URL` (mehrere
  Kalender je Zeile). Ohne Passwort-Secret keine Daten. Aktualisiert bei jedem Push, nachts mit dem Zeitplan und zusätzlich morgens (cron `7 5 * * *`, ca. 6 Uhr Winterzeit;
  GitHub startet geplante Läufe oft verspätet). Serientermine werden in Ortszeit berechnet (`vorkommen`), damit
  EXDATE/RECURRENCE-ID nach der Zeitumstellung passen.
- „Wärmepumpen live“ (Seitenfuß, `Basis.astro`): Link (Karte im Seitenfuß) auf das lokale Dashboard http://192.168.178.75:8080/ – nur im
  Heimnetz erreichbar (Wunsch des Seiteninhabers). Daneben „FRITZ!Box“ → eigenes FRITZ!Box-Dashboard http://192.168.178.75:8081/ (ebenfalls nur im Heimnetz).
  Beide stehen auch in der Datenschutzerklärung.
- „Alles in einem“ (`/alles/`, Link im Seitenfuß klein mit `rel="nofollow"`, `noindex`): alle Dashboards auf einer Seite,
  eigenständiges HTML `public/alles/index.html` (Stil wie das Dashboard, Liste `TEILE`: Dashboard,
  Wärmepumpen live (Wärmepumpe Vortag auf Wunsch nicht), Temperatur (Shelly, Port 8090 auf dem PC), Fernbedienung (Port 8087), FRITZ!Box; je Abschnitt eingebettet in einem Rahmen, „Neues Fenster“, Zuklappen – gemerkt im Browser).
  Zwei Ansichten: Auf www.ahne.de (HTTPS, „Unterwegs-Ansicht“) dürfen Browser die http-Heimnetz-Dashboards nicht einbetten
  oder prüfen (Mixed Content) – dort nur das Dashboard, die anderen mit Hinweis und Knopf „Vollansicht öffnen“.
  „Vollansicht“ (`VOLL` = http://`PC_IP`:8099/, Heimnetz oder VPN; 8090 belegt das Shelly-Dashboard): `scripts/alles/alles_server.py` (nur Python-
  Standardbibliothek, Port 8099, `alles_server.bat` für die Aufgabenplanung beim Start) liefert auf dem PC dieselbe Seite aus
  (holt https://www.ahne.de/alles/ alle 10 Minuten, Kopie `alles.html` als Rückfall); dort prüft die Seite per Abruf, welche
  Heimnetz-Dashboards erreichbar sind, und bettet sie ein. Weil eine http-Seite im Heimnetz kein „sicherer Kontext“ ist (kein
  `crypto.subtle`), entschlüsselt das Dashboard dann mit `public/dashboard/ersatz-krypto.js` (PBKDF2-SHA256 und AES-GCM in
  reinem JavaScript, wird nur bei Bedarf geladen, ca. 1 s). Später geplant: Heimnetz-Dashboards auf HTTPS umstellen.
- Name, E-Mail, Anschrift (Impressum und Visitenkarte), Telefon (nur Visitenkarte): `src/lib/site.ts`.
- Texte „über mich“ (Einleitung, Ehrenamt, Hobbys) je Sprache: `src/lib/ueber-mich.ts`. Einleitung nach Konzept „Variante C“
  (Dezember 2026): zwei Absätze `einleitung` und `testfeld` (HTML, Links auf stockhausen-online.de und das Haus-Männchen). Nichts über Beruf und
  Arbeitgeber (Wunsch des Seiteninhabers) – das steht nur auf der versteckten Visitenkarte.
- „Stockhausen in 3D“ (`/stockhausen-3d/`, öffentlich, nur Deutsch, Karte „🚲 Stockhausen in 3D“ im Seitenfuß, seit 24.12.2026): fertiges
  Spiel in `public/stockhausen-3d/`, NICHT hier bearbeiten. Quelle auf dem PC des Seiteninhabers: Ordner `stockhausen-3d`, übertragen mit
  `python nach-ahne-de.py` dort. Three.js und Schrift liegen mit im Ordner (keine fremden Server). Hinweis auf OpenStreetMap und HVBG bleibt sichtbar.
- Notizen (`/notizen/`, `/en/notes/`, öffentlich, in der Sitemap): kurze Einträge zum „Testfeld“ (was hier ausprobiert wurde
  und was auf stockhausen-online.de übernommen wurde) in `src/lib/notizen.ts` (neueste zuerst, DE und EN), Seite
  `src/components/Notizen.astro`. Nichts erfinden, nur Umgesetztes. `entstehung` (optional) = zweiter Absatz „So ist es
  entstanden“. Die drei neuesten stehen mit Datum und erstem Satz auf der Startseite („Neu in den Notizen“, `neueNotizen` in
  `Startseite.astro`), Link über `marke()`. Öffentlich, darum keine Heimnetz-Adressen, Kamera-Standorte oder Anwesenheit.
- Seitenfuß (`Basis.astro`): oben Abschnitt „Mehr auf ahne.de“ (EN „More on ahne.de“, IT „Altro su ahne.de“) mit Karten (Liste `dashboards`: Symbol, Name, Hinweis, Marke
  öffentlich/Passwort/nur im Heimnetz; Stile `.fuss__dash`, `.dashkarte` in `global.css`): Haus-Männchen, Stockhausen in 3D, Notizen,
  Dashboard, Alles in einem, Unterlagen (diese drei `rel="nofollow"`), Wärmepumpen live (:8080), Temperatur (Shelly, :8090),
  Stromzähler (Poweropti, :8085), Fernbedienung (Fernseher, :8087), Wandanzeige (:8081/wand), Blink (Kameras, :8083), FRITZ!Box (:8081) – auf Wunsch „schön dargestellt“; alle Karten öffnen in einem neuen Tab (`target="_blank"`, `rel` mit `noopener`).
  Darunter nur ©, rechts Impressum · Datenschutz. Neue Heimnetz-Links auch in der Datenschutzerklärung nennen. Auf der Startseite
  extra Platz unten für Brummis Ladestation.
- Seitentitel: Startseite „Marc Ahne · Stockhausen im Vogelsberg“ (`titelZusatz` in `ui`), sonst „<titel> · Marc Ahne“;
  Haus-Seiten mit eigenem `seitentitel` (Überschrift bleibt `titel`). Meta-Beschreibungen 120–155 Zeichen.
  `public/robots.txt` sperrt nur die verschlüsselten JSON-Dateien (`/unterlagen/daten.enc.json`, `/dashboard/daten.enc.json`);
  noindex-Seiten NICHT per Disallow sperren (sonst sieht Google das noindex nicht).
- Seiten liegen als Komponenten in `src/components/` (Startseite, Impressum, Datenschutz); `src/pages/` und
  `src/pages/en/` binden sie nur mit `sprache` ein. Neue Seite: Komponente + beide Seiten + Eintrag in `seiten`.
- Impressum und Datenschutz: bei neuen externen Diensten (Formulare, Statistik, eingebettete Inhalte)
  die Datenschutzerklärung in beiden Sprachen anpassen; die deutsche Fassung ist maßgeblich.
- Nichts erfinden. Fehlende Angaben als `<span class="fehlt">[fehlt: …]</span>` markieren.
- Später erweiterbar (Blog, Profilseiten): neue Seiten unter `src/pages/`, gleiches Layout `src/layouts/Basis.astro`.

## Technik
- Links immer über `url()` aus `src/lib/site.ts` (Basis-Pfad).
- Farben/Schriften: Tokens in `src/styles/global.css`, Schriften lokal (Fontsource), keine externen Dienste.
- Vor dem Push: `npm run build` muss fehlerfrei laufen.
- Astro 7 (seit Dezember 2026, vorher 5): `compressHTML: true` in `astro.config.mjs` nicht entfernen, sonst kleben Wörter zusammen.
  Im CSS `-webkit-backdrop-filter` immer VOR `backdrop-filter` schreiben, sonst fällt die Unschärfe beim Verkleinern weg.
- Der Workflow baut immer den neuesten Stand von `main` (`ref: main` beim Checkout), damit verspätete Läufe älterer
  Commits keine neuere Veröffentlichung überschreiben.
- Veröffentlichen bricht ohne Meldung ab („veroeffentlichen“ nach 1–2 s, keine Schritte)? Dann erlaubt die Umgebung
  `github-pages` (Settings → Environments → Deployment branches) den Zweig `main` nicht.

## Domain
Die Seite läuft unter https://www.ahne.de (`astro.config.mjs`: `site`, `base: '/'`; `public/CNAME` = `www.ahne.de`).
GitHub → Settings → Pages → Source „GitHub Actions“, Custom domain `www.ahne.de`, „Enforce HTTPS“ an.
DNS bei Ionos: `www` als CNAME auf `breeomat.github.io`; für `ahne.de` (ohne www) A-Records 185.199.108.153,
185.199.109.153, 185.199.110.153, 185.199.111.153 und AAAA 2606:50c0:8000::153, 2606:50c0:8001::153,
2606:50c0:8002::153, 2606:50c0:8003::153. MX- und sonstige Mail-Einträge (marc@ahne.de) NICHT ändern.
