// Zusatz für die Unterlagen in der Heimnetz-Vollansicht (8099). Wird von /unterlagen-voll/ geladen, BEVOR die
// unveränderte Originalseite /unterlagen/ läuft. Die Originalseite selbst wird nicht angefasst (sie wird von einem
// anderen Programm hochgeladen und würde Änderungen überschreiben).
// 1. Ohne sicheren Kontext (eingebettet in http://…:8099) fehlt crypto.subtle: hier ein Ersatz für genau die Aufrufe,
//    die die Unterlagen brauchen (PBKDF2 → AES-GCM entschlüsseln/verschlüsseln), gerechnet von /dashboard/ersatz-krypto.js.
// 2. Häkchen „Auf diesem Gerät merken“: Passwort im Speicher dieses Geräts (nur gültig eingebettet in der Vollansicht).
//    Zusätzlich werden die abgeleiteten Schlüssel je Salz gemerkt, damit das Öffnen nicht jedes Mal die langsame
//    Passwort-Ableitung (600 000 Runden) braucht. „Sperren“ löscht beides.
(function () {
  'use strict';
  const VOLL = window.self !== window.top && !window.isSecureContext;
  const MERK = 'merk-pw:unterlagen', CACHE = 'merk-schluessel:unterlagen';
  const speicher = {
    lesen(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    setzen(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
    loeschen(k) { try { localStorage.removeItem(k); } catch (e) {} },
  };
  const bytes = (x) => x instanceof Uint8Array ? x : ArrayBuffer.isView(x) ? new Uint8Array(x.buffer, x.byteOffset, x.byteLength) : new Uint8Array(x);
  const kopieBuffer = (u) => u.buffer.slice(u.byteOffset, u.byteOffset + u.byteLength);
  const zuB64 = (u) => { let s = ''; for (let i = 0; i < u.length; i++) s += String.fromCharCode(u[i]); return btoa(s); };
  const vonB64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  let merkenAn = false;   // abgeleitete Schlüssel nur merken, wenn auch das Passwort gemerkt wird/ist
  let ausstehend = {};    // neu abgeleitete Schlüssel; gespeichert erst nach erfolgreichem Öffnen
  function cacheLesen() { try { return JSON.parse(speicher.lesen(CACHE) || '{}'); } catch (e) { return {}; } }
  function cacheSichern() {
    const cache = Object.assign(cacheLesen(), ausstehend); ausstehend = {};
    const eintraege = Object.entries(cache).sort((a, b) => b[1].t - a[1].t).slice(0, 6); // höchstens 6 behalten
    speicher.setzen(CACHE, JSON.stringify(Object.fromEntries(eintraege)));
  }

  // ---- 1. crypto.subtle-Ersatz
  if (window.crypto && !window.crypto.subtle && window.ErsatzKrypto) {
    const E = window.ErsatzKrypto;
    const fehler = () => { const e = new Error('Entschlüsselung fehlgeschlagen'); e.name = 'OperationError'; return e; };
    function ableiten(pw, salz, runden) {
      const id = zuB64(E.sha256(new Uint8Array([...pw, 0, ...salz, 0, ...new TextEncoder().encode(String(runden))])));
      const cache = merkenAn ? cacheLesen() : {};
      if (cache[id]) return vonB64(cache[id].k);
      const k = E.pbkdf2(pw, salz, runden);
      if (merkenAn) ausstehend[id] = { k: zuB64(k), t: Date.now() };
      return k;
    }
    const subtle = {
      async importKey(format, daten, alg) {
        if (format !== 'raw') throw new Error('Nur raw-Schlüssel');
        const name = typeof alg === 'string' ? alg : alg.name;
        return { _ersatz: true, name, roh: new Uint8Array(bytes(daten)) };
      },
      async deriveKey(alg, basis) {
        if (alg.name !== 'PBKDF2' || basis.name !== 'PBKDF2') throw new Error('Nur PBKDF2');
        return { _ersatz: true, name: 'AES-GCM', roh: ableiten(basis.roh, bytes(alg.salt), alg.iterations) };
      },
      async decrypt(alg, key, daten) {
        try { return kopieBuffer(E.gcmEntschluesseln(key.roh, bytes(alg.iv), bytes(daten))); } catch (e) { throw fehler(); }
      },
      async encrypt(alg, key, daten) {
        return kopieBuffer(E.gcmVerschluesseln(key.roh, bytes(alg.iv), bytes(daten)));
      },
    };
    Object.defineProperty(window.crypto, 'subtle', { value: subtle, configurable: true });
  }

  // ---- 2. Passwort merken (nur in der Vollansicht)
  if (!VOLL) return;
  document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('login'), pw = document.getElementById('pw'), app = document.getElementById('app');
    const los = document.getElementById('los'), fehlerFeld = document.getElementById('fehler');
    if (!form || !pw || !app || !los) return;
    const stil = document.createElement('style');
    stil.textContent = '.merken{display:flex;align-items:center;gap:8px;margin-top:10px;color:#a9aecb;font-size:.9rem;cursor:pointer}' +
      '.sperren{margin-top:8px;border:1px solid rgb(255 255 255 / .12);background:transparent;border-radius:8px;padding:2px 10px;font-size:.8rem;cursor:pointer;color:#a9aecb}';
    document.head.append(stil);
    const zeile = document.createElement('label');
    zeile.className = 'merken';
    zeile.innerHTML = '<input type="checkbox" id="merken"> Auf diesem Gerät merken';
    form.insertBefore(zeile, los);
    const haken = zeile.querySelector('input');
    const kopf = app.querySelector('header');
    if (kopf) {
      const knopf = document.createElement('button');
      knopf.type = 'button'; knopf.className = 'sperren'; knopf.textContent = 'Sperren (gemerktes Passwort vergessen)';
      knopf.addEventListener('click', () => { speicher.loeschen(MERK); speicher.loeschen(CACHE); location.reload(); });
      kopf.append(knopf);
    }
    let versuch = null, automatisch = false;
    document.addEventListener('submit', (e) => {
      if (e.target !== form) return;
      versuch = pw.value; ausstehend = {};
      merkenAn = haken.checked || automatisch;
    }, true);
    // Erfolg: die Originalseite blendet #app ein
    new MutationObserver(() => {
      if (!app.hidden && versuch !== null) {
        if (haken.checked || automatisch) { speicher.setzen(MERK, versuch); cacheSichern(); }
        versuch = null; ausstehend = {};
      }
    }).observe(app, { attributes: true, attributeFilter: ['hidden'] });
    // Fehler: falsches gemerktes Passwort vergessen
    if (fehlerFeld) new MutationObserver(() => {
      if (automatisch && fehlerFeld.textContent && app.hidden) {
        automatisch = false; merkenAn = false;
        speicher.loeschen(MERK); speicher.loeschen(CACHE);
        fehlerFeld.textContent = 'Das gemerkte Passwort passt nicht mehr – bitte neu eingeben.';
      }
    }).observe(fehlerFeld, { childList: true, characterData: true, subtree: true });
    const gemerkt = speicher.lesen(MERK);
    if (gemerkt) {
      automatisch = true; haken.checked = true;
      pw.value = gemerkt;
      setTimeout(() => form.requestSubmit(), 0);
    }
  });
})();
