(async function () {
  const $ = id => document.getElementById(id), { esc, copia } = Archivio;
  const C = window.MENU_CONFIG, CHIAVE = 'gallo-gestione';
  let sito, shaMenu, salvato, m, vista, inModifica = null, tAvviso;

  const errori = new Set();
  const freccia = { su: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 15l7-7 7 7"/></svg>', giu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9l7 7 7-7"/></svg>' };
  const id = () => 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const scrivi = n => n == null ? '' : n.toFixed(2).replace('.', ',');
  /* "8,50", "8.50", "8" e "8,50 €" vanno bene. Vuoto = n.d. Restituisce undefined se non è un prezzo */
  const prezzo = t => { t = t.replace(/[€\s]/g, '').replace(',', '.'); if (!t || /^n\.?d\.?$/i.test(t)) return null; return /^\d{1,4}(\.\d{1,2})?$/.test(t) ? +t : undefined; };
  const diverso = () => JSON.stringify(m) !== JSON.stringify(salvato);

  function stato() {
    const d = diverso() || errori.size > 0;
    $('salva').classList.toggle('da-salvare', d);
    $('b-salva').disabled = !d || errori.size > 0; $('b-annulla').disabled = !d;
    $('stato').textContent = errori.size ? 'C’è un prezzo da correggere: scrivilo così, 8,50' : d ? 'Hai modifiche non ancora salvate' : 'Tutto salvato';
  }
  function avvisa(t, rip) {
    const a = $('avviso'), b = a.lastElementChild; a.firstElementChild.textContent = t; b.hidden = !rip; b.onclick = () => { rip(); a.hidden = true; };
    a.hidden = false; clearTimeout(tAvviso); tAvviso = setTimeout(() => a.hidden = true, rip ? 8000 : 3500);
  }
  const categoria = () => m.categorie.find(c => c.id === vista);
  function sposta(l, i, d) { const j = i + d; if (j < 0 || j >= l.length) return; [l[i], l[j]] = [l[j], l[i]]; }

  function disegna() {
    errori.clear();
    if (vista[0] !== '_' && !categoria()) vista = m.categorie[0]?.id || '_sezioni';
    $('schede').innerHTML = [...m.categorie.map(c => [c.id, c.nome]), ['_sezioni', 'Sezioni'], ['_contatti', 'Contatti'], ['_copia', 'Copia']]
      .map(([k, n]) => `<button type="button" data-v="${esc(k)}"${k === vista ? ' aria-current="page"' : ''}>${esc(n)}</button>`).join('');
    const c = categoria(), b = $('corpo');
    if (c) b.innerHTML = `<div class="testa"><h2>${esc(c.nome)}</h2><button type="button" class="pieno" data-a="nuovo">Aggiungi piatto</button></div>` +
      (c.piatti.length ? `<ul class="righe">${c.piatti.map((p, i) => riga(p, i, c)).join('')}</ul>` : '<p>Questa sezione è vuota. Finché non aggiungi un piatto, i clienti non la vedono.</p>');
    else if (vista === '_sezioni') b.innerHTML = `<div class="testa"><h2>Sezioni del menù</h2><button type="button" class="pieno" data-a="nuova-cat">Aggiungi sezione</button></div>` +
      m.categorie.map((c, i) => `<div class="cat" data-i="${i}"><label>Nome<input data-c="nome" value="${esc(c.nome)}" maxlength="40"></label><label>Prezzi<select data-c="colonne"><option value="1">Uno solo</option><option value="2"${c.colonne == 2 ? ' selected' : ''}>${esc(m.colonne.join(' e '))}</option></select></label><span class="ord"><button type="button" data-a="cat-su" aria-label="Sposta su ${esc(c.nome)}"${i ? '' : ' disabled'}>${freccia.su}</button><button type="button" data-a="cat-giu" aria-label="Sposta giù ${esc(c.nome)}"${i < m.categorie.length - 1 ? '' : ' disabled'}>${freccia.giu}</button></span><button type="button" class="elimina" data-a="cat-del">Elimina</button></div>`).join('');
    else if (vista === '_contatti') { const l = m.locale; b.innerHTML = `<div class="testa"><h2>Contatti e avvisi</h2></div><div class="modulo">
      <label>Titolo in apertura<input data-l="titolo" value="${esc(l.titolo)}" maxlength="40"></label>
      <label>Primo telefono<input data-t="0" inputmode="tel" value="${esc(l.telefoni[0])}"></label>
      <label>Secondo telefono<input data-t="1" inputmode="tel" value="${esc(l.telefoni[1])}"></label>
      <label>Indirizzo<input data-l="indirizzo" value="${esc(l.indirizzo)}"></label>
      <label>Coperto<input data-coperto inputmode="decimal" value="${scrivi(l.coperto)}" placeholder="vuoto se non c’è"></label>
      <label>Avviso in fondo al menù<textarea data-l="avviso" rows="4" placeholder="es. orari, giorno di chiusura, informazioni sugli allergeni">${esc(l.avviso)}</textarea></label></div>`; }
    else b.innerHTML = `<h2>Copia di sicurezza</h2>
      <div class="blocco"><h3>Scarica il menù salvato</h3><p class="aiuto">Scarica un file chiamato menu.json con prezzi, piatti e sezioni, da tenere come copia di sicurezza.</p><button type="button" class="pieno" data-a="scarica">Scarica menu.json</button></div>
      <div class="blocco"><h3>Carica una copia</h3><p class="aiuto">Scegli un file menu.json scaricato in precedenza. Potrai controllarlo prima di salvare.</p><label class="bottone leggero">Scegli il file<input type="file" id="importa" accept=".json,.js"></label></div>`;
    stato();
  }
  function riga(p, i, c) {
    const camp = (k, et) => `<label>${esc(et)}<input data-p="${k}" inputmode="decimal" placeholder="n.d." value="${scrivi(p[k])}"></label>`;
    return `<li class="r" data-i="${i}" data-s="${esc(p.stato)}">${p.mini ? `<img src="${esc(p.mini)}" alt="" loading="lazy">` : '<span class="no"></span>'}<span class="n">${esc(p.nome)}</span>
      <div class="lato"><span class="ord"><button type="button" data-a="su" aria-label="Sposta su ${esc(p.nome)}"${i ? '' : ' disabled'}>${freccia.su}</button><button type="button" data-a="giu" aria-label="Sposta giù ${esc(p.nome)}"${i < c.piatti.length - 1 ? '' : ' disabled'}>${freccia.giu}</button></span><button type="button" class="leggero" data-a="modifica" aria-label="Modifica ${esc(p.nome)}">Modifica</button></div>
      <div class="campi">${c.colonne == 2 ? camp('prezzo', m.colonne[0]) + camp('maxi', m.colonne[1]) : camp('prezzo', p.prefisso || 'Prezzo')}<label>Nel menù<select data-p="stato">${['disponibile', 'esaurito', 'nascosto'].map(s => `<option value="${s}"${s === p.stato ? ' selected' : ''}>${s[0].toUpperCase() + s.slice(1)}</option>`).join('')}</select></label></div></li>`;
  }

  $('schede').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (errori.size) return avvisa('Prima correggi il prezzo evidenziato.'); vista = b.dataset.v; disegna(); scrollTo(0, 0); $('schede').querySelector('[aria-current]').scrollIntoView({ inline: 'center', block: 'nearest' }); };

  $('corpo').addEventListener('input', e => {
    const t = e.target, d = t.dataset;
    if (d.p === 'prezzo' || d.p === 'maxi') {
      const v = prezzo(t.value), k = t.closest('.r').dataset.i + d.p; t.setAttribute('aria-invalid', v === undefined);
      if (v === undefined) errori.add(k); else { errori.delete(k); categoria().piatti[t.closest('.r').dataset.i][d.p] = v; }
    } else if (d.p === 'stato') { const r = t.closest('.r'); categoria().piatti[r.dataset.i].stato = r.dataset.s = t.value; }
    else if (d.c) { const c = m.categorie[t.closest('.cat').dataset.i]; if (d.c === 'colonne') c.colonne = +t.value; else if (t.value.trim()) c.nome = t.value.trim(); }
    else if ('coperto' in d) { const v = prezzo(t.value); t.setAttribute('aria-invalid', v === undefined); if (v === undefined) errori.add('coperto'); else { errori.delete('coperto'); m.locale.coperto = v; } }
    else if (d.l) m.locale[d.l] = t.value;
    else if (d.t) m.locale.telefoni[d.t] = t.value.trim();
    stato();
  });
  $('corpo').addEventListener('focusout', e => {
    const t = e.target, d = t.dataset;
    if ((d.p === 'prezzo' || d.p === 'maxi') && prezzo(t.value) !== undefined) t.value = scrivi(prezzo(t.value));
    if (d.c === 'nome') { t.value = m.categorie[t.closest('.cat').dataset.i].nome; const b = $('schede').children[t.closest('.cat').dataset.i]; b.textContent = t.value; }
  });
  $('corpo').addEventListener('change', async e => {
    if (e.target.id !== 'importa') return;
    try {
      const x = (await e.target.files[0].text()).replace(/^\s*window\.MENU_FILE\s*=\s*/, '').replace(/;\s*$/, ''), n = JSON.parse(x);
      if (!Archivio.valido(n)) throw 0; m = n; vista = m.categorie[0]?.id || '_sezioni'; disegna(); avvisa('Copia caricata. Controllala e premi Salva modifiche.');
    } catch (_) { e.target.value = ''; avvisa('Questo file non è una copia del menù. Scegli un menu.js scaricato da qui.'); }
  });
  $('corpo').addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
    if (errori.size) return avvisa('Prima correggi il prezzo evidenziato.');
    const r = b.closest('.r,.cat'), i = r ? +r.dataset.i : -1, c = categoria();
    const muovi = (l, d, sel) => { sposta(l, i, d); disegna(); const n = document.querySelectorAll(sel)[i + d]; const q = n?.querySelector(`[data-a="${a}"]`); (q?.disabled ? n.querySelector('.ord button:not(:disabled)') : q)?.focus(); };
    if (a === 'su') muovi(c.piatti, -1, '.r'); if (a === 'giu') muovi(c.piatti, 1, '.r');
    if (a === 'cat-su') muovi(m.categorie, -1, '.cat'); if (a === 'cat-giu') muovi(m.categorie, 1, '.cat');
    if (a === 'modifica') apri(c.piatti[i], c);
    if (a === 'nuovo') apri(null, c);
    if (a === 'nuova-cat') { m.categorie.push({ id: id(), nome: 'Nuova sezione', colonne: 1, piatti: [] }); disegna(); const x = [...document.querySelectorAll('.cat input')].pop(); x.focus(); x.select(); }
    if (a === 'cat-del') {
      const x = m.categorie[i]; if (x.piatti.length) return avvisa(`“${x.nome}” contiene ancora ${x.piatti.length === 1 ? 'un piatto' : x.piatti.length + ' piatti'}. Prima spostali o eliminali.`);
      m.categorie.splice(i, 1); disegna(); avvisa(`Sezione “${x.nome}” eliminata.`, () => { m.categorie.splice(i, 0, x); disegna(); });
    }
    if (a === 'scarica') {
      if (diverso()) return avvisa('Prima premi Salva modifiche, poi scarica la copia.');
      const u = URL.createObjectURL(new Blob([JSON.stringify(salvato, null, 1)], { type: 'application/json' })), l = document.createElement('a'); l.href = u; l.download = 'menu.json'; l.click(); setTimeout(() => URL.revokeObjectURL(u), 4000);
    }
  });

  /* ---- scheda del singolo piatto ---- */
  let foto;
  function mostraFoto() { $('e-img').hidden = !foto.foto; $('e-no').hidden = !!foto.foto; if (foto.foto) $('e-img').src = foto.foto; $('e-togli').hidden = !foto.foto; }
  function colonne() {
    const c = m.categorie.find(x => x.id === $('e-cat').value), due = c.colonne == 2;
    $('e-l1').textContent = due ? 'Prezzo ' + m.colonne[0].toLowerCase() : 'Prezzo'; $('e-l2').textContent = 'Prezzo ' + m.colonne[1].toLowerCase(); $('e-w2').hidden = !due; $('e-wp').hidden = due;
  }
  function apri(p, c) {
    inModifica = { p, c }; $('e-tit').textContent = p ? p.nome : 'Nuovo piatto';
    foto = p ? { foto: p.foto, mini: p.mini, illustrazione: p.illustrazione } : { foto: '', mini: '', illustrazione: false };
    $('e-nome').value = p?.nome || ''; $('e-ingr').value = p?.ingredienti || ''; $('e-all').value = p?.allergeni || ''; $('e-sur').checked = !!p?.surgelato; $('e-pre').value = p?.prefisso || '';
    $('e-p1').value = scrivi(p?.prezzo); $('e-p2').value = scrivi(p?.maxi);
    $('e-cat').innerHTML = m.categorie.map(x => `<option value="${esc(x.id)}"${x === c ? ' selected' : ''}>${esc(x.nome)}</option>`).join('');
    $('e-del').hidden = !p; $('e-err').textContent = $('e-ferr').textContent = ''; $('e-file').value = '';
    ['e-nome', 'e-p1', 'e-p2'].forEach(k => $(k).removeAttribute('aria-invalid'));
    colonne(); mostraFoto(); $('editor').showModal(); $('editor').scrollTop = 0; if (!p) $('e-nome').focus();
  }
  $('e-cat').onchange = colonne;
  $('e-esci').onclick = () => $('editor').close();
  $('e-togli').onclick = () => { foto = { foto: '', mini: '', illustrazione: false }; mostraFoto(); };
  $('e-file').onchange = async e => {
    const f = e.target.files[0]; if (!f) return; $('e-ferr').textContent = '';
    try {
      const img = await createImageBitmap(f, { imageOrientation: 'from-image' }), l = Math.min(img.width, img.height);
      const taglia = n => { const k = document.createElement('canvas'); k.width = k.height = n; const x = k.getContext('2d'); x.imageSmoothingQuality = 'high'; x.fillStyle = '#fff'; x.fillRect(0, 0, n, n); x.drawImage(img, (img.width - l) / 2, (img.height - l) / 2, l, l, 0, 0, n, n); return k.toDataURL('image/jpeg', .84); };
      foto = { foto: taglia(Math.min(1000, l)), mini: taglia(240), illustrazione: false }; mostraFoto();
    } catch (_) { $('e-ferr').textContent = 'Questo file non si apre come foto. Usa un’immagine JPG o PNG.'; }
    e.target.value = '';
  };
  $('e-form').onsubmit = e => {
    e.preventDefault();
    const dest = m.categorie.find(x => x.id === $('e-cat').value), due = dest.colonne == 2, nome = $('e-nome').value.trim(), a = prezzo($('e-p1').value), b = due ? prezzo($('e-p2').value) : null;
    $('e-nome').setAttribute('aria-invalid', !nome); $('e-p1').setAttribute('aria-invalid', a === undefined); $('e-p2').setAttribute('aria-invalid', b === undefined);
    const err = !nome ? ['Scrivi il nome del piatto.', 'e-nome'] : a === undefined ? ['Scrivi il prezzo così: 8,50', 'e-p1'] : b === undefined ? ['Scrivi il prezzo così: 8,50', 'e-p2'] : null;
    if (err) { $('e-err').textContent = err[0]; $(err[1]).focus(); return; }
    const { p, c } = inModifica, n = p || { id: id(), stato: 'disponibile' };
    Object.assign(n, { nome, ingredienti: $('e-ingr').value.trim(), prezzo: a, maxi: due ? b : (p?.maxi ?? null), prefisso: due ? (p?.prefisso || '') : $('e-pre').value.trim(), allergeni: $('e-all').value.trim(), surgelato: $('e-sur').checked }, foto);
    if (!p) dest.piatti.push(n); else if (dest !== c) { c.piatti.splice(c.piatti.indexOf(p), 1); dest.piatti.push(n); }
    vista = dest.id; $('editor').close(); disegna();
  };
  $('e-del').onclick = () => {
    const { p, c } = inModifica, i = c.piatti.indexOf(p); c.piatti.splice(i, 1); $('editor').close(); disegna();
    avvisa(`“${p.nome}” eliminato.`, () => { c.piatti.splice(i, 0, p); if (!m.categorie.includes(c)) m.categorie.push(c); vista = c.id; disegna(); });
  };

  /* Salva sul sito: prima le foto nuove, poi il menù. I clienti vedono le modifiche entro 1-2 minuti */
  $('b-salva').onclick = async () => {
    $('b-salva').disabled = true; $('b-annulla').disabled = true;
    try {
      const pronto = copia(m), piatti = pronto.categorie.flatMap(c => c.piatti), nuove = piatti.filter(p => /^data:/.test(p.foto || ''));
      for (const [i, p] of nuove.entries()) {
        $('stato').textContent = `Caricamento foto ${i + 1} di ${nuove.length}…`;
        const nome = `immagini/caricate/${p.id}-${Date.now().toString(36)}`;
        for (const k of ['foto', 'mini']) {
          const percorso = `${nome}${k === 'mini' ? '-mini' : ''}.jpg`;
          await Sito.scrivi(sito, percorso, p[k].split(',')[1], null, `Foto: ${p.nome}`); p[k] = percorso;
        }
      }
      $('stato').textContent = 'Salvataggio del menù…'; pronto.aggiornato = Date.now();
      shaMenu = await Sito.scrivi(sito, 'dati/menu.json', Sito.testo64(JSON.stringify(pronto, null, 1) + '\n'), shaMenu, 'Menù aggiornato dalla gestione');
      salvato = pronto; m = copia(pronto); $('avviso').hidden = true; disegna(); avvisa('Modifiche salvate. Il menù online si aggiorna entro 1-2 minuti.');
    } catch (e) { stato(); avvisa(e.message); }
  };
  $('b-annulla').onclick = () => { const prima = m; m = copia(salvato); disegna(); avvisa('Modifiche annullate.', () => { m = prima; disegna(); }); };
  addEventListener('beforeunload', e => { if (diverso()) e.preventDefault(); });
  /* ---- accesso: la password apre la chiave che permette di salvare sul sito ---- */
  async function avvia(token) {
    sito = { owner: C.owner, repo: C.repo, branch: C.branch, token };
    const f = await Sito.leggi(sito, 'dati/menu.json'); shaMenu = f.sha;
    salvato = JSON.parse(f.testo); m = copia(salvato); vista = m.categorie[0]?.id || '_sezioni';
    $('accesso').hidden = true; disegna();
  }
  await new Promise(fatto => {
    const err = t => { $('a-err').textContent = t; $('a-entra').disabled = false; $('a-entra').textContent = 'Entra'; };
    if (!C) { err('Il pannello non è ancora configurato: chi gestisce il sito deve aprire setup.html.'); $('a-entra').disabled = true; return; }
    let ricordato = null; try { ricordato = localStorage.getItem(CHIAVE); } catch (_) {}
    if (ricordato) avvia(ricordato).then(fatto, e => { try { localStorage.removeItem(CHIAVE); } catch (_) {} err(e.message); });
    else $('a-pw').focus();
    $('f-accesso').onsubmit = async e => {
      e.preventDefault(); $('a-entra').disabled = true; $('a-err').textContent = ''; $('a-entra').textContent = 'Verifica in corso…';
      let token;
      try { token = await Sito.decifra(C.cifrato, $('a-pw').value); } catch (_) { return err('Password sbagliata. Riprova.'); }
      try { await avvia(token); } catch (e) { return err(e.message); }
      if ($('a-resta').checked) try { localStorage.setItem(CHIAVE, token); } catch (_) {}
      $('a-pw').value = ''; fatto();
    };
  });
  $('esci').onclick = () => { if (diverso()) return avvisa('Hai modifiche non salvate: salvale, oppure premi Annulla modifiche.'); try { localStorage.removeItem(CHIAVE); } catch (_) {} location.reload(); };
})();
