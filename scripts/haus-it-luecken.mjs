// Listet englische Texte des Haus-Männchens (tr(…, 'englisch') und DE ? … : englisch), für die in
// src/lib/haus-it.json noch keine italienische Übersetzung steht. Aufruf: node scripts/haus-it-luecken.mjs
// Neue Übersetzung: in "exakt" als ["englisch", "italienisch"] eintragen; Texte mit Platzhaltern in "muster"
// als [regulärer Ausdruck mit (.+?) je Platzhalter, "italienisch mit {0} {1} …"]. Herr Hausmann = Mario, Minka = Laura.
import fs from 'fs';
import * as acorn from 'acorn';
const src = fs.readFileSync(new URL('../src/components/Haus.astro', import.meta.url), 'utf8');
const a = src.indexOf('<script define:vars'), s0 = src.indexOf('>', a) + 1, s1 = src.indexOf('</script>', s0);
const ast = acorn.parse(src.slice(s0, s1), { ecmaVersion: 'latest' });
const d = JSON.parse(fs.readFileSync(new URL('../src/lib/haus-it.json', import.meta.url), 'utf8'));
const exakt = new Map(d.exakt), muster = d.muster.map(([q]) => new RegExp('^' + q + '$', 's'));
const text = (n) => n.type === 'Literal' && typeof n.value === 'string' ? n.value
  : n.type === 'TemplateLiteral' ? n.quasis.map((q, i) => q.value.cooked + (i < n.expressions.length ? `{${i}}` : '')).join('') : null;
const beispiel = (t) => t.replace(/\{\d\}/g, 'X');
const fehlt = new Set();
const pruefe = (t) => { if (t && /[A-Za-z]{2}/.test(t) && !/^#|^rgba?\(/.test(t) && !exakt.has(t) && !muster.some((r) => r.test(beispiel(t)))) fehlt.add(t); };
const alle = (n) => { if (!n || typeof n !== 'object') return; const t = text(n); if (t !== null) { pruefe(t); if (n.type === 'Literal') return; }
  for (const k in n) { const v = n[k]; if (Array.isArray(v)) v.forEach(alle); else if (v && typeof v === 'object' && k !== 'type') alle(v); } };
(function walk(n) {
  if (!n || typeof n !== 'object') return;
  if (n.type === 'CallExpression' && n.callee.name === 'tr' && n.arguments[1]) alle(n.arguments[1]);
  if (n.type === 'ConditionalExpression' && n.test.type === 'Identifier' && n.test.name === 'DE') alle(n.alternate);
  for (const k in n) { const v = n[k]; if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object' && k !== 'type') walk(v); }
})(ast);
if (fehlt.size) { console.log(`${fehlt.size} Texte ohne italienische Übersetzung:`); for (const t of fehlt) console.log(' ', JSON.stringify(t)); }
else console.log('Alle englischen Texte haben eine italienische Übersetzung.');
