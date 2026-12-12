// Ersatz für crypto.subtle (PBKDF2-SHA256 + AES-256-GCM), zum Entschlüsseln (und für die Unterlagen auch zum Verschlüsseln).
// Wird nur geladen, wenn der Browser crypto.subtle nicht anbietet: das ist der Fall, wenn das Dashboard in der
// Heimnetz-Vollansicht (http://…, kein „sicherer Kontext“) eingebettet ist. Auf https://www.ahne.de wird es nicht benutzt.
// Ergebnis wie WebCrypto: wirft bei falschem Schlüssel (Prüfsumme/Tag stimmt nicht).
(function () {
  'use strict';
  // ---- SHA-256
  const K = new Uint32Array([0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2]);
  const IV = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
  const W = new Uint32Array(64);
  function block(h, m) { // h: Uint32Array(8), m: Uint32Array(16) – verändert h
    for (let i = 0; i < 16; i++) W[i] = m[i];
    for (let i = 16; i < 64; i++) {
      const a = W[i - 15], b = W[i - 2];
      W[i] = (((a >>> 7) | (a << 25)) ^ ((a >>> 18) | (a << 14)) ^ (a >>> 3)) + W[i - 7] + (((b >>> 17) | (b << 15)) ^ ((b >>> 19) | (b << 13)) ^ (b >>> 10)) + W[i - 16];
    }
    let a = h[0], b = h[1], c = h[2], d = h[3], e = h[4], f = h[5], g = h[6], k = h[7];
    for (let i = 0; i < 64; i++) {
      const t1 = (k + (((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7))) + ((e & f) ^ (~e & g)) + K[i] + W[i]) | 0;
      const t2 = ((((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10))) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
      k = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
    }
    h[0] += a; h[1] += b; h[2] += c; h[3] += d; h[4] += e; h[5] += f; h[6] += g; h[7] += k;
  }
  function sha256(bytes) {
    const n = bytes.length, gesamt = Math.ceil((n + 9) / 64) * 64, p = new Uint8Array(gesamt);
    p.set(bytes); p[n] = 0x80;
    const bits = n * 8; new DataView(p.buffer).setUint32(gesamt - 4, bits >>> 0); new DataView(p.buffer).setUint32(gesamt - 8, Math.floor(bits / 2 ** 32));
    const h = new Uint32Array(IV), m = new Uint32Array(16), dv = new DataView(p.buffer);
    for (let o = 0; o < gesamt; o += 64) { for (let i = 0; i < 16; i++) m[i] = dv.getUint32(o + i * 4); block(h, m); }
    return h;
  }
  const zuBytes = (h) => { const r = new Uint8Array(h.length * 4), dv = new DataView(r.buffer); h.forEach((w, i) => dv.setUint32(i * 4, w)); return r; };
  // ---- PBKDF2-HMAC-SHA256 (nur 32 Byte Ergebnis = ein Block), innere/äußere Zustände vorberechnet
  function pbkdf2(pw, salz, runden) {
    let key = pw.length > 64 ? zuBytes(sha256(pw)) : pw;
    const ipad = new Uint8Array(64).fill(0x36), opad = new Uint8Array(64).fill(0x5c);
    for (let i = 0; i < key.length; i++) { ipad[i] ^= key[i]; opad[i] ^= key[i]; }
    const vor = (pad) => { const h = new Uint32Array(IV), m = new Uint32Array(16), dv = new DataView(pad.buffer); for (let i = 0; i < 16; i++) m[i] = dv.getUint32(i * 4); block(h, m); return h; };
    const hi = vor(ipad), ho = vor(opad);
    // erste Runde: HMAC(salz || 00000001)
    const s1 = new Uint8Array(salz.length + 4); s1.set(salz); s1[s1.length - 1] = 1;
    const inner = (() => { const p = new Uint8Array(64 + s1.length); p.set(ipad); p.set(s1, 64); return sha256(p); })();
    const hm = (inner32) => { const p = new Uint8Array(96); p.set(opad); p.set(zuBytes(inner32), 64); return sha256(p); };
    let u = hm(inner); const t = new Uint32Array(u);
    // weitere Runden: Nachricht 32 Byte → je Hash genau ein Block nach dem vorberechneten Zustand
    const m = new Uint32Array(16); m[8] = 0x80000000; m[15] = (64 + 32) * 8;
    const h = new Uint32Array(8);
    for (let r = 1; r < runden; r++) {
      for (let i = 0; i < 8; i++) m[i] = u[i]; h.set(hi); block(h, m);
      for (let i = 0; i < 8; i++) m[i] = h[i]; h.set(ho); block(h, m);
      u = h; for (let i = 0; i < 8; i++) t[i] ^= h[i];
      u = new Uint32Array(h);
    }
    return zuBytes(t);
  }
  // ---- AES-256 (nur Verschlüsseln eines Blocks; GCM braucht nur diese Richtung)
  const SBOX = new Uint8Array(256);
  (() => { let p = 1, q = 1; do { p = p ^ ((p << 1) & 0xff) ^ (p & 0x80 ? 0x1b : 0); q ^= q << 1; q ^= q << 2; q ^= q << 4; q &= 0xff; if (q & 0x80) q ^= 0x09;
    const x = q ^ ((q << 1) | (q >> 7)) ^ ((q << 2) | (q >> 6)) ^ ((q << 3) | (q >> 5)) ^ ((q << 4) | (q >> 4)); SBOX[p] = (x ^ 0x63) & 0xff; } while (p !== 1); SBOX[0] = 0x63; })();
  const xt = (a) => ((a << 1) ^ (a & 0x80 ? 0x1b : 0)) & 0xff;
  function schluesselplan(k) { // 15 Rundenschlüssel à 16 Byte
    const w = new Uint8Array(240); w.set(k); let rcon = 1;
    for (let i = 32; i < 240; i += 4) {
      let a = w[i - 4], b = w[i - 3], c = w[i - 2], d = w[i - 1];
      if (i % 32 === 0) { const t = a; a = SBOX[b] ^ rcon; b = SBOX[c]; c = SBOX[d]; d = SBOX[t]; rcon = xt(rcon); }
      else if (i % 32 === 16) { a = SBOX[a]; b = SBOX[b]; c = SBOX[c]; d = SBOX[d]; }
      w[i] = w[i - 32] ^ a; w[i + 1] = w[i - 31] ^ b; w[i + 2] = w[i - 30] ^ c; w[i + 3] = w[i - 29] ^ d;
    }
    return w;
  }
  function aesBlock(w, inp) {
    const s = new Uint8Array(16); for (let i = 0; i < 16; i++) s[i] = inp[i] ^ w[i];
    const t = new Uint8Array(16);
    for (let r = 1; r <= 14; r++) {
      for (let i = 0; i < 16; i++) s[i] = SBOX[s[i]];
      for (let c = 0; c < 4; c++) for (let z = 0; z < 4; z++) t[c * 4 + z] = s[((c + z) % 4) * 4 + z]; // ShiftRows
      if (r < 14) for (let c = 0; c < 4; c++) { // MixColumns
        const a0 = t[c * 4], a1 = t[c * 4 + 1], a2 = t[c * 4 + 2], a3 = t[c * 4 + 3], x = a0 ^ a1 ^ a2 ^ a3;
        s[c * 4] = a0 ^ x ^ xt(a0 ^ a1); s[c * 4 + 1] = a1 ^ x ^ xt(a1 ^ a2); s[c * 4 + 2] = a2 ^ x ^ xt(a2 ^ a3); s[c * 4 + 3] = a3 ^ x ^ xt(a3 ^ a0);
      } else s.set(t);
      for (let i = 0; i < 16; i++) s[i] ^= w[r * 16 + i];
    }
    return s;
  }
  // ---- GCM (12-Byte-IV, ohne Zusatzdaten), Tag 16 Byte am Ende
  const big = (b) => b.reduce((a, x) => (a << 8n) | BigInt(x), 0n);
  const R = 0xe1n << 120n;
  function gmul(x, y) { let z = 0n, v = y; for (let i = 127n; i >= 0n; i--) { if ((x >> i) & 1n) z ^= v; v = v & 1n ? (v >> 1n) ^ R : v >> 1n; } return z; }
  function gcmTag(w, H, j0, ct) {
    let y = 0n;
    for (let o = 0; o < ct.length; o += 16) { const b = new Uint8Array(16); b.set(ct.subarray(o, o + 16)); y = gmul(y ^ big(b), H); }
    y = gmul(y ^ BigInt(ct.length * 8), H);
    const s = aesBlock(w, j0), tag = new Uint8Array(16);
    for (let i = 15; i >= 0; i--) { tag[i] = Number(y & 0xffn) ^ s[i]; y >>= 8n; }
    return tag;
  }
  function gcmCtr(w, j0, ein) {
    const aus = new Uint8Array(ein.length), z = new Uint8Array(j0);
    for (let o = 0; o < ein.length; o += 16) {
      for (let i = 15; i >= 12; i--) { if (++z[i] !== 256) break; z[i] = 0; } // Zähler +1 (32 Bit)
      const k = aesBlock(w, z); for (let i = 0; i < 16 && o + i < ein.length; i++) aus[o + i] = ein[o + i] ^ k[i];
    }
    return aus;
  }
  function gcmVorbereiten(key, iv) {
    const w = schluesselplan(key), H = big(aesBlock(w, new Uint8Array(16)));
    const j0 = new Uint8Array(16); j0.set(iv); j0[15] = 1;
    return { w, H, j0 };
  }
  function gcmEntschluesseln(key, iv, daten) {
    const { w, H, j0 } = gcmVorbereiten(key, iv);
    const ct = daten.subarray(0, daten.length - 16), tag = daten.subarray(daten.length - 16);
    const erwartet = gcmTag(w, H, j0, ct);
    let diff = 0; for (let i = 0; i < 16; i++) diff |= erwartet[i] ^ tag[i];
    if (diff) throw new Error('Prüfsumme falsch');
    return gcmCtr(w, j0, ct);
  }
  // Verschlüsseln (für die Aufträge der Unterlagen in der Vollansicht); Ergebnis wie WebCrypto: Geheimtext + 16 Byte Tag
  function gcmVerschluesseln(key, iv, klar) {
    const { w, H, j0 } = gcmVorbereiten(key, iv);
    const ct = gcmCtr(w, j0, klar), aus = new Uint8Array(ct.length + 16);
    aus.set(ct); aus.set(gcmTag(w, H, j0, ct), ct.length);
    return aus;
  }
  window.ErsatzKrypto = { pbkdf2, gcmEntschluesseln, gcmVerschluesseln, sha256: (b) => zuBytes(sha256(b)) };
})();
