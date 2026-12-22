/* Salvataggio sul sito: la chiave GitHub è cifrata con la password dei proprietari
   (AES-GCM + PBKDF2) e serve solo a scrivere i file del menù nel repository. */
window.Sito = (() => {
  const te = new TextEncoder(), td = new TextDecoder();
  const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };
  const daB64 = s => Uint8Array.from(atob(s.replace(/\s/g, '')), c => c.charCodeAt(0));
  async function chiave(pw, sale, giri) {
    const k = await crypto.subtle.importKey('raw', te.encode(pw), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: sale, iterations: giri, hash: 'SHA-256' }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  async function cifra(testo, pw) {
    const sale = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12)), giri = 600000;
    const d = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await chiave(pw, sale, giri), te.encode(testo)));
    return { v: 1, giri, sale: b64(sale), iv: b64(iv), dati: b64(d) };
  }
  async function decifra(c, pw) {
    return td.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: daB64(c.iv) }, await chiave(pw, daB64(c.sale), c.giri), daB64(c.dati)));
  }
  const errore = n => n === 401 ? 'La chiave di accesso del sito non è più valida, forse è scaduta. Contatta chi ha realizzato il sito.'
    : n === 403 ? 'Il sito non ha il permesso di salvare. Contatta chi ha realizzato il sito.'
    : n === 404 ? 'File del menù non trovato. Contatta chi ha realizzato il sito.'
    : n === 409 || n === 422 ? 'Il menù è stato salvato da un altro dispositivo nel frattempo. Ricarica la pagina e rifai la modifica.'
    : n === 0 ? 'Connessione assente. Controlla internet e riprova.' : `Errore imprevisto (${n}). Riprova tra poco.`;
  async function api(r, percorso, metodo = 'GET', corpo) {
    const url = `https://api.github.com/repos/${r.owner}/${r.repo}/contents/${percorso.split('/').map(encodeURIComponent).join('/')}` + (metodo === 'GET' ? `?ref=${r.branch}&t=${Date.now()}` : '');
    let x;
    try { x = await fetch(url, { method: metodo, cache: 'no-store', headers: { Authorization: `Bearer ${r.token}`, Accept: 'application/vnd.github+json', ...(corpo ? { 'Content-Type': 'application/json' } : {}) }, body: corpo && JSON.stringify(corpo) }); }
    catch (_) { const e = new Error(errore(0)); e.status = 0; throw e; }
    if (!x.ok) { const e = new Error(errore(x.status)); e.status = x.status; throw e; }
    return x.json();
  }
  async function leggi(r, p) { const j = await api(r, p); return { testo: td.decode(daB64(j.content)), sha: j.sha }; }
  async function sha(r, p) { try { return (await api(r, p)).sha; } catch (e) { if (e.status === 404) return null; throw e; } }
  /* contenuto in base64: testo già codificato oppure immagine */
  async function scrivi(r, p, contenuto64, shaVecchio, messaggio) {
    const j = await api(r, p, 'PUT', { message: messaggio, content: contenuto64, branch: r.branch, ...(shaVecchio ? { sha: shaVecchio } : {}) });
    return j.content.sha;
  }
  const testo64 = s => b64(te.encode(s));
  return { cifra, decifra, leggi, sha, scrivi, testo64 };
})();
