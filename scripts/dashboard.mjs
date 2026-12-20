#!/usr/bin/env node
// Dashboard (/dashboard/, passwortgeschützt wie /unterlagen/) – läuft in GitHub Actions vor dem Build (deploy.yml).
// Sammelt die Inhalte (Termine der nächsten 3 Tage aus dem iCloud-Kalender, Dorftermine von stockhausen-online, Wetter für
// 3 Tage, Unwetterwarnungen des DWD, Feiertage und Schulferien in Hessen, Müllabfuhr der nächsten 14 Tage und eine kurze Tageszusammenfassung von Claude) und verschlüsselt
// sie mit dem Passwort im selben Format wie die Unterlagen (v2: zufälliger Datenschlüssel, mit PBKDF2/AES-GCM je Passwort
// verpackt) nach public/dashboard/daten.enc.json (nicht eingecheckt). Die Seite entschlüsselt erst im Browser.
//
// Repository-Secrets (Settings → Secrets and variables → Actions):
//   DASHBOARD_PASSWORT   – dasselbe Passwort wie bei den Unterlagen (mehrere Passwörter: je Zeile eines)
//   ICLOUD_KALENDER_URL  – geheime Adresse des freigegebenen iCloud-Kalenders (webcal://p…-caldav.icloud.com/published/2/…);
//                          mehrere Kalender: je Zeile eine Adresse
//   ANTHROPIC_API_KEY    – für die Tageszusammenfassung (ohne Schlüssel keine Zusammenfassung; die Termine gehen dabei an die Claude-API)
// Ohne Passwort wird nichts erzeugt (die Seite meldet dann „noch keine Daten“). Fehler beim Kalender oder Wetter
// verhindern die Veröffentlichung nicht.
//
//   DASHBOARD_PASSWORT=… ICLOUD_KALENDER_URL=… node scripts/dashboard.mjs
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs';
import { webcrypto as crypto } from 'node:crypto';
import Anthropic from '@anthropic-ai/sdk';
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod';
import { z } from 'zod';

const ZIEL = new URL('../public/dashboard/daten.enc.json', import.meta.url);
const ORT = { lat: 50.5615, lon: 9.4445, name: 'Stockhausen' };
const TAGE = 3, RUNDEN = 600000, TZ = 'Europe/Berlin', MUELL_TAGE = 14;
// Unwetterwarnungen des Deutschen Wetterdienstes: öffentliche Warnliste (JSONP), Warngebiet Vogelsbergkreis
const DWD_URL = 'https://www.dwd.de/DWD/warnungen/warnapp/json/warnings.json', DWD_KREIS = '106535000';
// Abfallkalender Herbstein (mein-abfallkalender.online) für Stockhausen – die Adresse darf öffentlich sein (Wunsch des Seiteninhabers)
const MUELL_URL = 'https://herbstein.mein-abfallkalender.online/ical.ics?sid=10719&cd=inline&ft=6&fu=webcal_apple_ical&fp=next_30&wids=850,187,205,223&uid=12854&pwid=d28010027f&cid=33';
const zeilen = (s) => (s || '').split(/\r?\n/).map((z) => z.trim()).filter(Boolean);
const passwoerter = zeilen(process.env.DASHBOARD_PASSWORT);
if (!passwoerter.length) { console.log('Dashboard: kein Passwort (Secret DASHBOARD_PASSWORT) – übersprungen.'); process.exit(0); }

// ---- Zeit: Datum in deutscher Zeit
const ortTag = (d) => new Intl.DateTimeFormat('sv-SE', { timeZone: TZ }).format(d); // JJJJ-MM-TT
const ortUhr = (d) => new Intl.DateTimeFormat('de-DE', { timeZone: TZ, hour: '2-digit', minute: '2-digit' }).format(d);
const heute = ortTag(new Date());
const tagPlus = (iso, n) => { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const ende = tagPlus(heute, TAGE); // erster Tag nach dem Zeitraum

// Ortszeit (Europe/Berlin) → echter Zeitpunkt
function berlinZuDatum(j, mo, t, h = 0, mi = 0, s = 0) {
  const ziel = Date.UTC(j, mo - 1, t, h, mi, s);
  let ts = ziel;
  for (let i = 0; i < 2; i++) { // Versatz der Zeitzone zu diesem Zeitpunkt einrechnen
    const teile = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: TZ, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }).formatToParts(new Date(ts)).map((p) => [p.type, p.value]));
    const alsUtc = Date.UTC(+teile.year, +teile.month - 1, +teile.day, +teile.hour, +teile.minute, +teile.second);
    ts += ziel - alsUtc;
  }
  return new Date(ts);
}
// ICS-Zeitangabe lesen: {datum, ganztag}
function icsZeit(zeile) {
  if (!zeile) return null;
  const [kopf, wert] = [zeile.slice(0, zeile.indexOf(':')), zeile.slice(zeile.indexOf(':') + 1).trim()];
  const m = wert.match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})(Z)?)?$/);
  if (!m) return null;
  const [, j, mo, t, h, mi, s, z] = m;
  if (!h) return { datum: berlinZuDatum(+j, +mo, +t), ganztag: true, tag: `${j}-${mo}-${t}` };
  if (z) return { datum: new Date(Date.UTC(+j, +mo - 1, +t, +h, +mi, +s)), ganztag: false };
  // TZID=… wird wie deutsche Zeit behandelt (iCloud-Kalender hier: Europe/Berlin)
  return { datum: berlinZuDatum(+j, +mo, +t, +h, +mi, +s), ganztag: false, tzid: /TZID=/.test(kopf) };
}
const WT = { SU: 0, MO: 1, TU: 2, WE: 3, TH: 4, FR: 5, SA: 6 };
// Wiederholungen (RRULE) im Zeitraum aufzählen – DAILY, WEEKLY (mit BYDAY), MONTHLY, YEARLY, INTERVAL, COUNT, UNTIL.
// Gerechnet wird in Ortszeit (Uhrzeit bleibt über die Zeitumstellung gleich), sonst passen EXDATE/RECURRENCE-ID nicht.
function vorkommen(start, rrule, bis) {
  if (!rrule) return [start];
  const t = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: TZ, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }).formatToParts(start).map((p) => [p.type, p.value]));
  const ort = new Date(Date.UTC(+t.year, +t.month - 1, +t.day, +t.hour, +t.minute, +t.second)); // Ortszeit als „UTC“
  const zurueck = (d) => berlinZuDatum(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate(), d.getUTCHours(), d.getUTCMinutes(), d.getUTCSeconds());
  return vorkommenOrt(ort, rrule, bis, zurueck);
}
function vorkommenOrt(start, rrule, bis, zurueck) {
  if (!rrule) return [start];
  const r = Object.fromEntries(rrule.split(';').map((p) => p.split('=')));
  const iv = +(r.INTERVAL || 1), anzahl = r.COUNT ? +r.COUNT : Infinity, freq = r.FREQ;
  const until = r.UNTIL ? icsZeit('X:' + r.UNTIL)?.datum : null;
  const tage = r.BYDAY ? r.BYDAY.split(',').map((x) => WT[x.slice(-2)]) : null;
  const liste = []; let n = 0;
  const dazu = (o) => { const d = zurueck(o); if (n >= anzahl || (until && d > until) || d > bis) return false; n++; liste.push(d); return true; };
  const s0 = new Date(start);
  for (let i = 0; i < 4000; i++) {
    if (freq === 'WEEKLY' && tage) {
      const woche = new Date(s0); woche.setUTCDate(s0.getUTCDate() - s0.getUTCDay() + i * 7 * iv);
      let weiter = true;
      for (const wt of [...tage].sort()) { const d = new Date(woche); d.setUTCDate(woche.getUTCDate() + wt); if (d < s0) continue; if (!dazu(d)) { weiter = false; break; } }
      if (!weiter) break;
      continue;
    }
    const d = new Date(s0);
    if (freq === 'DAILY') d.setUTCDate(s0.getUTCDate() + i * iv);
    else if (freq === 'WEEKLY') d.setUTCDate(s0.getUTCDate() + i * 7 * iv);
    else if (freq === 'MONTHLY') d.setUTCMonth(s0.getUTCMonth() + i * iv);
    else if (freq === 'YEARLY') d.setUTCFullYear(s0.getUTCFullYear() + i * iv);
    else return [zurueck(start)];
    if (!dazu(d)) break;
  }
  return liste;
}
async function kalender(url, tage = TAGE) {
  const adresse = url.replace(/^webcal:/i, 'https:');
  const text = adresse.startsWith('file:') ? readFileSync(new URL(adresse), 'utf8') : await (await fetch(adresse)).text();
  const ics = text.replace(/\r?\n[ \t]/g, '');
  const von = berlinZuDatum(...heute.split('-').map(Number)), bis = berlinZuDatum(...tagPlus(heute, tage).split('-').map(Number));
  const termine = [], ausnahmen = new Map();
  const ereignisse = ics.split('BEGIN:VEVENT').slice(1).map((ev) => ev.split('END:VEVENT')[0]);
  const feld = (ev, n) => ev.match(new RegExp(`^${n}[;:].*$`, 'm'))?.[0];
  const wert = (ev, n) => { const z = feld(ev, n); return z ? z.slice(z.indexOf(':') + 1).replace(/\\n/gi, ' ').replace(/\\([,;\\])/g, '$1').trim() : ''; };
  for (const ev of ereignisse) { const rid = feld(ev, 'RECURRENCE-ID'); if (rid) { const uid = wert(ev, 'UID'); if (!ausnahmen.has(uid)) ausnahmen.set(uid, new Set()); ausnahmen.get(uid).add(icsZeit(rid)?.datum?.getTime()); } }
  for (const ev of ereignisse) {
    if (/^STATUS:CANCELLED/m.test(ev)) continue;
    const st = icsZeit(feld(ev, 'DTSTART')); if (!st) continue;
    const en = icsZeit(feld(ev, 'DTEND')), dauer = en ? en.datum - st.datum : (st.ganztag ? 86400000 : 0);
    const uid = wert(ev, 'UID'), istAusnahme = !!feld(ev, 'RECURRENCE-ID');
    const ex = new Set();
    for (const z of ev.match(/^EXDATE.*$/gm) || []) for (const teil of z.slice(z.indexOf(':') + 1).split(',')) { const d = icsZeit('X:' + teil.trim()); if (d) ex.add(d.datum.getTime()); }
    const liste = istAusnahme ? [st.datum] : vorkommen(st.datum, wert(ev, 'RRULE'), bis);
    for (const d of liste) {
      if (ex.has(d.getTime()) || (!istAusnahme && ausnahmen.get(uid)?.has(d.getTime()))) continue;
      const e = new Date(d.getTime() + dauer);
      if (e <= von || d >= bis) continue;
      termine.push({ tag: ortTag(d < von ? von : d), beginn: st.ganztag ? '' : ortUhr(d), ende: st.ganztag || !dauer ? '' : ortUhr(e), ganztag: st.ganztag,
        titel: wert(ev, 'SUMMARY') || '(ohne Titel)', ort: wert(ev, 'LOCATION'), zeit: d.getTime() });
    }
  }
  return termine;
}
// ---- Feiertage in Hessen (selbst berechnet) und Schulferien (OpenHolidays, ohne Schlüssel)
function ostern(j) { // Gaußsche Osterformel (Gregorianischer Kalender)
  const a = j % 19, b = Math.floor(j / 100), c = j % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const monat = Math.floor((h + l - 7 * m + 114) / 31), tag = ((h + l - 7 * m + 114) % 31) + 1;
  return `${j}-${String(monat).padStart(2, '0')}-${String(tag).padStart(2, '0')}`;
}
function feiertageHessen(j) {
  const o = ostern(j);
  return [[`${j}-01-01`, 'Neujahr'], [tagPlus(o, -2), 'Karfreitag'], [o, 'Ostersonntag'], [tagPlus(o, 1), 'Ostermontag'], [`${j}-05-01`, 'Tag der Arbeit'],
    [tagPlus(o, 39), 'Christi Himmelfahrt'], [tagPlus(o, 49), 'Pfingstsonntag'], [tagPlus(o, 50), 'Pfingstmontag'], [tagPlus(o, 60), 'Fronleichnam'],
    [`${j}-10-03`, 'Tag der Deutschen Einheit'], [`${j}-12-24`, 'Heiligabend (kein Feiertag)'], [`${j}-12-25`, '1. Weihnachtstag'], [`${j}-12-26`, '2. Weihnachtstag'],
    [`${j}-12-31`, 'Silvester (kein Feiertag)']].map(([tag, name]) => ({ tag, name }));
}
async function schulferien() {
  const url = new URL('https://openholidaysapi.org/SchoolHolidays');
  url.search = new URLSearchParams({ countryIsoCode: 'DE', subdivisionCode: 'DE-HE', languageIsoCode: 'DE', validFrom: tagPlus(heute, -40), validTo: tagPlus(heute, 120) });
  const a = await fetch(url, { headers: { accept: 'application/json' } }); if (!a.ok) throw new Error(`HTTP ${a.status}`);
  return (await a.json()).map((f) => ({ von: f.startDate, bis: f.endDate, name: (f.name || []).find((n) => n.language === 'DE')?.text || f.name?.[0]?.text || 'Schulferien' }))
    .filter((f) => f.bis >= heute).sort((x, y) => x.von.localeCompare(y.von));
}
async function dwdWarnungen() {
  const a = await fetch(DWD_URL); if (!a.ok) throw new Error(`HTTP ${a.status}`);
  const text = await a.text(), json = JSON.parse(text.slice(text.indexOf('(') + 1, text.lastIndexOf(')')));
  const jetzt = Date.now();
  const gebiet = (liste) => liste?.[DWD_KREIS] || Object.values(liste || {}).find((v) => /vogelsberg/i.test(v?.[0]?.regionName || '')) || []; // Nummer, sonst Gebietsname
  return [...gebiet(json.warnings).map((w) => ({ ...w, vorab: false })), ...gebiet(json.vorabInformation).map((w) => ({ ...w, vorab: true }))]
    .filter((w) => !w.end || w.end > jetzt)
    .sort((x, y) => (y.level || 0) - (x.level || 0) || (x.start || 0) - (y.start || 0))
    .map((w) => ({ stufe: w.level || 1, ereignis: w.event || '', titel: w.headline || w.event || 'Warnung', text: w.description || '', hinweis: w.instruction || '',
      von: w.start || null, bis: w.end || null, gebiet: w.regionName || '', vorab: w.vorab }));
}
async function wetter() {
  const url = new URL('https://api.open-meteo.com/v1/forecast');
  url.search = new URLSearchParams({ latitude: ORT.lat, longitude: ORT.lon, timezone: TZ, forecast_days: String(TAGE),
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,sunrise,sunset' });
  const a = await fetch(url); if (!a.ok) throw new Error(`HTTP ${a.status}`);
  const d = (await a.json()).daily;
  return d.time.map((tag, i) => ({ tag, code: d.weather_code[i], max: Math.round(d.temperature_2m_max[i]), min: Math.round(d.temperature_2m_min[i]),
    regen: Math.round(d.precipitation_sum[i] * 10) / 10, regenWahrsch: d.precipitation_probability_max[i], wind: Math.round(d.wind_speed_10m_max[i]),
    aufgang: d.sunrise[i].slice(11, 16), untergang: d.sunset[i].slice(11, 16) }));
}

const daten = { stand: new Date().toISOString(), ort: ORT.name, tage: Array.from({ length: TAGE }, (_, i) => tagPlus(heute, i)), termine: [], wetter: [], fehler: [] };
const kalenderUrls = zeilen(process.env.ICLOUD_KALENDER_URL);
if (!kalenderUrls.length) daten.fehler.push('Kein Kalender eingerichtet (Secret ICLOUD_KALENDER_URL).');
for (const u of kalenderUrls) { try { daten.termine.push(...await kalender(u)); } catch (e) { daten.fehler.push('Kalender nicht erreichbar: ' + e.message); } }
const ordnen = (liste) => { liste.sort((a, b) => a.tag.localeCompare(b.tag) || (a.ganztag ? -1 : b.ganztag ? 1 : a.zeit - b.zeit)); liste.forEach((t) => delete t.zeit); return liste; };
ordnen(daten.termine);
try { daten.dorf = ordnen(await kalender('https://stockhausen-online.de/termine.ics')); } catch (e) { daten.dorf = []; daten.fehler.push('Dorftermine nicht erreichbar: ' + e.message); }
try { daten.wetter = await wetter(); } catch (e) { daten.fehler.push('Wetter nicht erreichbar: ' + e.message); }
{ const j = +heute.slice(0, 4); daten.feiertage = [...feiertageHessen(j), ...feiertageHessen(j + 1)].filter((f) => f.tag >= heute && f.tag <= tagPlus(heute, 60)); }
try { daten.ferien = await schulferien(); } catch (e) { daten.ferien = null; daten.fehler.push('Schulferien nicht erreichbar: ' + e.message); }
try { daten.warnungen = await dwdWarnungen(); } catch (e) { daten.warnungen = null; daten.fehler.push('DWD-Warnungen nicht erreichbar: ' + e.message); }
try { daten.muell = ordnen(await kalender(MUELL_URL, MUELL_TAGE)).map((t) => ({ tag: t.tag, art: t.titel })); } catch (e) { daten.muell = []; daten.fehler.push('Abfallkalender nicht erreichbar: ' + e.message); }

// ---- Tageszusammenfassung („Heute im Überblick“) von Claude
if (process.env.ANTHROPIC_API_KEY) {
  try {
    const antwort = await new Anthropic().messages.parse({
      model: 'claude-opus-5-5',
      max_tokens: 2000,
      output_config: { effort: 'low', format: zodOutputFormat(z.object({ absaetze: z.array(z.string()).describe('Zusammenfassung auf Deutsch, ein Absatz je Thema bzw. Tag, je 1 bis 2 Sätze') })) },
      system:
        'Du schreibst für das private Dashboard von Marc aus Stockhausen (Ortsteil von Herbstein im Vogelsberg) eine kurze ' +
        'Zusammenfassung „Heute im Überblick“, damit er gut durch den Tag kommt. Sprich ihn mit du an. Gliedere in Absätze: je Thema ' +
        'bzw. Tag ein eigener Absatz (in dieser Reihenfolge, nur wenn es etwas zu sagen gibt: Wetter, heute, morgen, übermorgen, ' +
        'Dorf, Müll), jeder Absatz 1 bis 2 kurze Sätze, insgesamt höchstens 6 Absätze. Inhalt: das Wetter heute ' +
        '(und morgen nur, wenn es wichtig ist, z. B. Regen, Schnee, Glätte, Sturm, starke Temperaturänderung) – gibt es Unwetterwarnungen ' +
        'des DWD, nenne sie im Wetter-Absatz zuerst mit Zeitraum –, seine Termine heute ' +
        'mit Uhrzeit, danach kurz, was morgen und übermorgen ansteht, und Termine im Dorf, falls es welche gibt. Müllabfuhr: wird ' +
        'morgen etwas abgeholt, erinnere daran, die Tonne heute Abend rauszustellen; wird heute abgeholt, sag es. Feiertage und ' +
        'Schulferien: nur erwähnen, wenn heute oder in den nächsten 3 Tagen ein Feiertag ist oder Ferien beginnen bzw. enden. Ton: sachlich, ' +
        'freundlich, knapp. Verwende nur die gelieferten Daten, erfinde nichts (keine Personen, Orte, Zeiten, Zahlen). Steht nichts ' +
        'an, sag das. Kein Markdown, keine Emojis, keine Überschrift, kein Datum am Anfang.',
      messages: [{ role: 'user', content: JSON.stringify({ heute, wochentag: new Intl.DateTimeFormat('de-DE', { timeZone: TZ, weekday: 'long' }).format(new Date()), wetter: daten.wetter, meine_termine: daten.termine, dorftermine: daten.dorf, dwd_warnungen: (daten.warnungen || []).map(({ titel, von, bis, stufe }) => ({ titel, stufe, von: von && new Date(von).toLocaleString('de-DE', { timeZone: TZ }), bis: bis && new Date(bis).toLocaleString('de-DE', { timeZone: TZ }) })), feiertage_naechste_tage: daten.feiertage.filter((f) => f.tag <= tagPlus(heute, TAGE)), schulferien: (daten.ferien || []).slice(0, 2), muellabfuhr_naechste_tage: daten.muell.filter((m) => m.tag <= tagPlus(heute, TAGE)) }) }],
    });
    if (antwort.parsed_output && antwort.stop_reason !== 'refusal') daten.notiz = antwort.parsed_output.absaetze.map((a) => a.trim()).filter(Boolean);
  } catch (e) { daten.fehler.push('Zusammenfassung nicht möglich: ' + e.message); }
}

// ---- verschlüsseln (Format v2 wie die Unterlagen)
const b64 = (buf) => Buffer.from(buf).toString('base64');
const roh = crypto.getRandomValues(new Uint8Array(32));
const datenKey = await crypto.subtle.importKey('raw', roh, { name: 'AES-GCM' }, false, ['encrypt']);
const zugaenge = [];
// Festes Salz je Passwort-Platz (nicht geheim, zufällig gewählt): So bleibt der aus dem Passwort abgeleitete Schlüssel über
// Veröffentlichungen hinweg gleich, und die Heimnetz-Vollansicht (8099, langsamer Ersatz in JavaScript) kann ihn sich merken.
// Datenschlüssel und IVs sind weiterhin jedes Mal neu.
const SALZ_BASIS = Buffer.from('q1tjSP+TGUS31TXlFfZkjw==', 'base64');
for (const [nr, pw] of passwoerter.entries()) {
  const salz = new Uint8Array(await crypto.subtle.digest('SHA-256', Buffer.concat([SALZ_BASIS, Buffer.from([nr])]))).slice(0, 16), iv = crypto.getRandomValues(new Uint8Array(12));
  const basis = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']);
  const kek = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: salz, iterations: RUNDEN, hash: 'SHA-256' }, basis, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
  zugaenge.push({ salz: b64(salz), iv: b64(iv), schluessel: b64(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, kek, roh)) });
}
const iv = crypto.getRandomValues(new Uint8Array(12));
const paket = { v: 2, runden: RUNDEN, zugaenge, iv: b64(iv), daten: b64(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, datenKey, new TextEncoder().encode(JSON.stringify(daten)))) };
mkdirSync(new URL('.', ZIEL), { recursive: true });
writeFileSync(ZIEL, JSON.stringify(paket));
console.log(`Dashboard: ${daten.termine.length} Termine, ${daten.dorf.length} Dorftermine, ${daten.muell.length} Abfuhrtermine, ${daten.warnungen ? daten.warnungen.length : '–'} DWD-Warnungen, ${daten.feiertage.length} Feiertage, ${daten.ferien ? daten.ferien.length : '–'} Ferienabschnitte, ${daten.wetter.length} Wettertage${daten.notiz ? ', Zusammenfassung' : ''} verschlüsselt${daten.fehler.length ? ' – Hinweise: ' + daten.fehler.join(' | ') : ''}.`);
