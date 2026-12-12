// Ersatz für crypto.subtle (PBKDF2-SHA256 + AES-256-GCM), zum Entschlüsseln und Verschlüsseln.
// Wird nur geladen, wenn der Browser crypto.subtle nicht anbietet: das ist der Fall, wenn Dashboard oder Unterlagen in der
// Heimnetz-Vollansicht (http://…, kein „sicherer Kontext“) eingebettet sind. Auf https://www.ahne.de wird es nicht benutzt.
// Ergebnis wie WebCrypto: wirft bei falschem Schlüssel (Prüfsumme/Tag stimmt nicht).
// Schnell gerechnet mit 32-Bit-Zahlen: AES über Tabellen (T-Tabellen), GHASH über 4-Bit-Tabellen (wie mbedTLS).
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
    const key = pw.length > 64 ? zuBytes(sha256(pw)) : pw;
    const ipad = new Uint8Array(64).fill(0x36), opad = new Uint8Array(64).fill(0x5c);
    for (let i = 0; i < key.length; i++) { ipad[i] ^= key[i]; opad[i] ^= key[i]; }
    const vor = (pad) => { const h = new Uint32Array(IV), m = new Uint32Array(16), dv = new DataView(pad.buffer); for (let i = 0; i < 16; i++) m[i] = dv.getUint32(i * 4); block(h, m); return h; };
    const hi = vor(ipad), ho = vor(opad);
    // erste Runde: HMAC(salz || 00000001)
    const s1 = new Uint8Array(salz.length + 4); s1.set(salz); s1[s1.length - 1] = 1;
    const inner = (() => { const p = new Uint8Array(64 + s1.length); p.set(ipad); p.set(s1, 64); return sha256(p); })();
    const hm = (inner32) => { const p = new Uint8Array(96); p.set(opad); p.set(zuBytes(inner32), 64); return sha256(p); };
    const u = new Uint32Array(hm(inner)), t = new Uint32Array(u);
    // weitere Runden: Nachricht 32 Byte → je Hash genau ein Block nach dem vorberechneten Zustand
    const m = new Uint32Array(16); m[8] = 0x80000000; m[15] = (64 + 32) * 8;
    const h = new Uint32Array(8);
    for (let r = 1; r < runden; r++) {
      for (let i = 0; i < 8; i++) m[i] = u[i]; h.set(hi); block(h, m);
      for (let i = 0; i < 8; i++) m[i] = h[i]; h.set(ho); block(h, m);
      for (let i = 0; i < 8; i++) { u[i] = h[i]; t[i] ^= h[i]; }
    }
    return zuBytes(t);
  }

  // ---- AES-256 (nur Verschlüsseln; GCM braucht nur diese Richtung), mit T-Tabellen
  const SBOX = new Uint8Array(256);
  (() => { let p = 1, q = 1; do { p = p ^ ((p << 1) & 0xff) ^ (p & 0x80 ? 0x1b : 0); q ^= q << 1; q ^= q << 2; q ^= q << 4; q &= 0xff; if (q & 0x80) q ^= 0x09;
    const x = q ^ ((q << 1) | (q >> 7)) ^ ((q << 2) | (q >> 6)) ^ ((q << 3) | (q >> 5)) ^ ((q << 4) | (q >> 4)); SBOX[p] = (x ^ 0x63) & 0xff; } while (p !== 1); SBOX[0] = 0x63; })();
  const xt = (a) => ((a << 1) ^ (a & 0x80 ? 0x1b : 0)) & 0xff;
  const T0 = new Uint32Array(256), T1 = new Uint32Array(256), T2 = new Uint32Array(256), T3 = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    const s = SBOX[i], s2 = xt(s), s3 = s2 ^ s, v = ((s2 << 24) | (s << 16) | (s << 8) | s3) >>> 0;
    T0[i] = v; T1[i] = ((v >>> 8) | (v << 24)) >>> 0; T2[i] = ((v >>> 16) | (v << 16)) >>> 0; T3[i] = ((v >>> 24) | (v << 8)) >>> 0;
  }
  function schluesselplan(k) { // 60 Rundenschlüssel-Wörter (15 Runden à 4 Wörter)
    const w = new Uint8Array(240); w.set(k); let rcon = 1;
    for (let i = 32; i < 240; i += 4) {
      let a = w[i - 4], b = w[i - 3], c = w[i - 2], d = w[i - 1];
      if (i % 32 === 0) { const t = a; a = SBOX[b] ^ rcon; b = SBOX[c]; c = SBOX[d]; d = SBOX[t]; rcon = xt(rcon); }
      else if (i % 32 === 16) { a = SBOX[a]; b = SBOX[b]; c = SBOX[c]; d = SBOX[d]; }
      w[i] = w[i - 32] ^ a; w[i + 1] = w[i - 31] ^ b; w[i + 2] = w[i - 30] ^ c; w[i + 3] = w[i - 29] ^ d;
    }
    const rk = new Uint32Array(60);
    for (let i = 0; i < 60; i++) rk[i] = ((w[i * 4] << 24) | (w[i * 4 + 1] << 16) | (w[i * 4 + 2] << 8) | w[i * 4 + 3]) >>> 0;
    return rk;
  }
  // verschlüsselt den Block (a,b,c,d) (je 32 Bit, big-endian) und schreibt das Ergebnis nach aus[0..3]
  function aesWoerter(rk, a, b, c, d, aus) {
    let s0 = a ^ rk[0], s1 = b ^ rk[1], s2 = c ^ rk[2], s3 = d ^ rk[3], k = 4;
    for (let r = 1; r < 14; r++, k += 4) {
      const t0 = T0[s0 >>> 24] ^ T1[(s1 >>> 16) & 255] ^ T2[(s2 >>> 8) & 255] ^ T3[s3 & 255] ^ rk[k];
      const t1 = T0[s1 >>> 24] ^ T1[(s2 >>> 16) & 255] ^ T2[(s3 >>> 8) & 255] ^ T3[s0 & 255] ^ rk[k + 1];
      const t2 = T0[s2 >>> 24] ^ T1[(s3 >>> 16) & 255] ^ T2[(s0 >>> 8) & 255] ^ T3[s1 & 255] ^ rk[k + 2];
      const t3 = T0[s3 >>> 24] ^ T1[(s0 >>> 16) & 255] ^ T2[(s1 >>> 8) & 255] ^ T3[s2 & 255] ^ rk[k + 3];
      s0 = t0; s1 = t1; s2 = t2; s3 = t3;
    }
    aus[0] = ((SBOX[s0 >>> 24] << 24) | (SBOX[(s1 >>> 16) & 255] << 16) | (SBOX[(s2 >>> 8) & 255] << 8) | SBOX[s3 & 255]) ^ rk[56];
    aus[1] = ((SBOX[s1 >>> 24] << 24) | (SBOX[(s2 >>> 16) & 255] << 16) | (SBOX[(s3 >>> 8) & 255] << 8) | SBOX[s0 & 255]) ^ rk[57];
    aus[2] = ((SBOX[s2 >>> 24] << 24) | (SBOX[(s3 >>> 16) & 255] << 16) | (SBOX[(s0 >>> 8) & 255] << 8) | SBOX[s1 & 255]) ^ rk[58];
    aus[3] = ((SBOX[s3 >>> 24] << 24) | (SBOX[(s0 >>> 16) & 255] << 16) | (SBOX[(s1 >>> 8) & 255] << 8) | SBOX[s2 & 255]) ^ rk[59];
  }

  // ---- GHASH mit 4-Bit-Tabellen (Shoup), 128-Bit-Werte als vier 32-Bit-Wörter (z0 = höchstwertig)
  const LAST4 = [0x0000, 0x1c20, 0x3840, 0x2460, 0x7080, 0x6ca0, 0x48c0, 0x54e0, 0xe100, 0xfd20, 0xd940, 0xc560, 0x9180, 0x8da0, 0xa9c0, 0xb5e0];
  function ghashTabelle(h) { // h: Uint32Array(4) = E_K(0)
    const t = [new Uint32Array(16), new Uint32Array(16), new Uint32Array(16), new Uint32Array(16)];
    let v0 = h[0], v1 = h[1], v2 = h[2], v3 = h[3];
    t[0][8] = v0; t[1][8] = v1; t[2][8] = v2; t[3][8] = v3;
    for (let i = 4; i > 0; i >>= 1) {
      const r = (v3 & 1) ? 0xe1000000 : 0;
      v3 = ((v3 >>> 1) | (v2 << 31)) >>> 0; v2 = ((v2 >>> 1) | (v1 << 31)) >>> 0; v1 = ((v1 >>> 1) | (v0 << 31)) >>> 0; v0 = ((v0 >>> 1) ^ r) >>> 0;
      t[0][i] = v0; t[1][i] = v1; t[2][i] = v2; t[3][i] = v3;
    }
    for (let i = 2; i <= 8; i *= 2) for (let j = 1; j < i; j++) for (let w = 0; w < 4; w++) t[w][i + j] = t[w][i] ^ t[w][j];
    return t;
  }
  // y := (y ^ x) · H, y und x als Uint32Array(4)
  function ghashSchritt(T, y, x0, x1, x2, x3) {
    const a = [(y[0] ^ x0) >>> 0, (y[1] ^ x1) >>> 0, (y[2] ^ x2) >>> 0, (y[3] ^ x3) >>> 0];
    const H0 = T[0], H1 = T[1], H2 = T[2], H3 = T[3];
    let lo = a[3] & 0xf, z0 = H0[lo], z1 = H1[lo], z2 = H2[lo], z3 = H3[lo];
    for (let i = 15; i >= 0; i--) {
      const byte = (a[i >> 2] >>> ((3 - (i & 3)) * 8)) & 0xff, nlo = byte & 0xf, nhi = byte >>> 4;
      let rem;
      if (i !== 15) {
        rem = z3 & 0xf;
        z3 = ((z3 >>> 4) | (z2 << 28)) >>> 0; z2 = ((z2 >>> 4) | (z1 << 28)) >>> 0; z1 = ((z1 >>> 4) | (z0 << 28)) >>> 0; z0 = (z0 >>> 4) ^ (LAST4[rem] << 16);
        z0 ^= H0[nlo]; z1 ^= H1[nlo]; z2 ^= H2[nlo]; z3 ^= H3[nlo];
      }
      rem = z3 & 0xf;
      z3 = ((z3 >>> 4) | (z2 << 28)) >>> 0; z2 = ((z2 >>> 4) | (z1 << 28)) >>> 0; z1 = ((z1 >>> 4) | (z0 << 28)) >>> 0; z0 = (z0 >>> 4) ^ (LAST4[rem] << 16);
      z0 ^= H0[nhi]; z1 ^= H1[nhi]; z2 ^= H2[nhi]; z3 ^= H3[nhi];
    }
    y[0] = z0 >>> 0; y[1] = z1 >>> 0; y[2] = z2 >>> 0; y[3] = z3 >>> 0;
  }
  const wort = (b, o) => ((b[o] << 24) | (b[o + 1] << 16) | (b[o + 2] << 8) | b[o + 3]) >>> 0;

  // ---- GCM (12-Byte-IV, ohne Zusatzdaten), Tag 16 Byte am Ende
  function gcmVorbereiten(key, iv) {
    const rk = schluesselplan(key), h = new Uint32Array(4);
    aesWoerter(rk, 0, 0, 0, 0, h);
    return { rk, T: ghashTabelle(h), j0: [wort(iv, 0), wort(iv, 4), wort(iv, 8), 1] };
  }
  function gcmTag(rk, T, j0, ct) {
    const y = new Uint32Array(4), n = ct.length, voll = n - (n % 16);
    for (let o = 0; o < voll; o += 16) ghashSchritt(T, y, wort(ct, o), wort(ct, o + 4), wort(ct, o + 8), wort(ct, o + 12));
    if (voll < n) { const b = new Uint8Array(16); b.set(ct.subarray(voll)); ghashSchritt(T, y, wort(b, 0), wort(b, 4), wort(b, 8), wort(b, 12)); }
    const bits = n * 8;
    ghashSchritt(T, y, 0, 0, Math.floor(bits / 2 ** 32) >>> 0, bits >>> 0);
    const s = new Uint32Array(4); aesWoerter(rk, j0[0], j0[1], j0[2], j0[3], s);
    const tag = new Uint8Array(16);
    for (let w = 0; w < 4; w++) { const v = (y[w] ^ s[w]) >>> 0; tag[w * 4] = v >>> 24; tag[w * 4 + 1] = (v >>> 16) & 255; tag[w * 4 + 2] = (v >>> 8) & 255; tag[w * 4 + 3] = v & 255; }
    return tag;
  }
  function gcmCtr(rk, j0, ein) {
    const n = ein.length, aus = new Uint8Array(n), k = new Uint32Array(4);
    let zaehler = j0[3];
    for (let o = 0; o < n; o += 16) {
      zaehler = (zaehler + 1) >>> 0; // Zähler +1 (32 Bit)
      aesWoerter(rk, j0[0], j0[1], j0[2], zaehler, k);
      const ende = Math.min(16, n - o);
      for (let i = 0; i < ende; i++) aus[o + i] = ein[o + i] ^ ((k[i >> 2] >>> ((3 - (i & 3)) * 8)) & 255);
    }
    return aus;
  }
  function gcmEntschluesseln(key, iv, daten) {
    const { rk, T, j0 } = gcmVorbereiten(key, iv);
    const ct = daten.subarray(0, daten.length - 16), tag = daten.subarray(daten.length - 16);
    const erwartet = gcmTag(rk, T, j0, ct);
    let diff = 0; for (let i = 0; i < 16; i++) diff |= erwartet[i] ^ tag[i];
    if (diff) throw new Error('Prüfsumme falsch');
    return gcmCtr(rk, j0, ct);
  }
  function gcmVerschluesseln(key, iv, klar) {
    const { rk, T, j0 } = gcmVorbereiten(key, iv);
    const ct = gcmCtr(rk, j0, klar), aus = new Uint8Array(ct.length + 16);
    aus.set(ct); aus.set(gcmTag(rk, T, j0, ct), ct.length);
    return aus;
  }
  window.ErsatzKrypto = { pbkdf2, gcmEntschluesseln, gcmVerschluesseln, sha256: (b) => zuBytes(sha256(b)) };
})();
