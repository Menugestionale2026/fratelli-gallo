(async function () {
  const $ = id => document.getElementById(id), { esc, euro } = Archivio;
  const semplice = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  let menu, elenco = [], attuale = 0, spia, attesa;

  function disegna() {
    const l = menu.locale;
    $('titolo').textContent = l.titolo;
    const tel = l.telefoni.filter(Boolean), num = t => 'tel:' + t.replace(/[^\d+]/g, '');
    $('consegna').innerHTML = tel.map((t, i) => `<a href="${esc(num(t))}">${i ? '' : 'Chiama '}${esc(t)}</a>`).join('');
    const cat = menu.categorie.map(c => ({ ...c, piatti: c.piatti.filter(p => p.stato !== 'nascosto') })).filter(c => c.piatti.length);
    $('voci').innerHTML = cat.map(c => `<a href="#${esc(c.id)}">${esc(c.nome)}</a>`).join('');
    $('menu').innerHTML = cat.map(c => `<section id="${esc(c.id)}"${c.piatti.some(p => p.foto) ? '' : ' class="senza-foto"'}><div class="fascia"><h2>${esc(c.nome)}</h2>${c.colonne == 2 ? ['colonne sx', 'colonne'].map(k => `<div class="${k}" aria-hidden="true">${menu.colonne.map(x => `<span>${esc(x)}</span>`).join('')}</div>`).join('') : ''}</div><ul class="elenco">${c.piatti.map(p => riga(p, c)).join('')}</ul></section>`).join('');
    const illu = cat.some(c => c.piatti.some(p => p.illustrazione && p.foto));
    $('piede').innerHTML = (tel.length ? `<h2>Consegna a domicilio</h2>${tel.map(t => `<a class="tel" href="${esc(num(t))}">${esc(t)}</a>`).join('')}` : '') +
      (l.indirizzo ? `<a class="via" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(l.nome + ' ' + l.indirizzo)}">${esc(l.indirizzo)}</a>` : '') +
      (l.coperto ? `<p class="avviso">Coperto ${euro(l.coperto)}</p>` : '') +
      `<details class="avviso"><summary>Allergeni e prodotti surgelati</summary><p>I numeri accanto ai piatti indicano gli allergeni (Reg. UE 1169/2011). Dove manca il numero, chiedi al personale.</p><ol>${Archivio.ALLERGENI.map(a => `<li>${esc(a[1])}</li>`).join('')}</ol><p>I piatti contrassegnati con * sono preparati con materia prima congelata o surgelata all’origine.</p></details>` +
      (l.avviso ? `<p class="avviso">${esc(l.avviso)}</p>` : '') + (illu ? '<p class="illu">Alcune immagini sono illustrative.</p>' : '');
    osserva(); filtra();
  }

  function riga(p, c) {
    const prezzo = (n, et) => `<span class="${n == null ? 'nd' : ''}" aria-label="${esc((et ? et + ' ' : '') + (n == null ? 'non disponibile' : euro(n)))}">${euro(n)}</span>`;
    const prezzi = c.colonne == 2 ? prezzo(p.prezzo, menu.colonne[0]) + prezzo(p.maxi, menu.colonne[1])
      : (p.prefisso ? `<small>${esc(p.prefisso)}</small>` : '') + prezzo(p.prezzo, '');
    const fin = p.stato === 'esaurito';
    const tag = p.foto ? 'button type="button" aria-haspopup="dialog"' : 'div', sigla = (p.allergeni || '') + (p.surgelato ? '*' : '');
    return `<li><${tag} class="piatto${fin ? ' finito' : ''}${fin || p.ingredienti ? '' : ' solo'}" data-id="${esc(p.id)}"><span class="mini">${p.mini ? `<img src="${esc(p.mini)}" alt="" loading="lazy" width="72" height="72">` : ''}</span><span class="nome">${esc(p.nome)}${sigla ? `${sigla === "*" ? "&nbsp;" : " "}<small>${esc(sigla)}</small>` : ''}</span><span class="prezzi">${prezzi}</span><span class="ingr">${fin ? '<b>Oggi esaurito</b>' : ''}${esc(p.ingredienti)}</span></${p.foto ? 'button' : 'div'}></li>`;
  }

  function filtra() {
    const parole = semplice($('cerca').value).split(/\s+/).filter(Boolean); elenco = []; let visti = 0;
    document.querySelectorAll('#menu section').forEach(s => {
      const c = menu.categorie.find(x => x.id === s.id); let n = 0;
      s.querySelectorAll('.piatto').forEach(b => {
        const p = c.piatti.find(x => x.id === b.dataset.id), t = semplice(p.nome + ' ' + p.ingredienti), ok = parole.every(w => t.includes(w));
        b.parentElement.hidden = !ok; b.parentElement.style.display = ok ? '' : 'none';
        if (ok) { n++; visti++; if (p.foto) elenco.push({ p, c, b }); }
      });
      s.hidden = !n;
    });
    $('vuoto').hidden = visti > 0;
    $('vuoto').firstElementChild.textContent = parole.length ? `Nessun piatto con “${$('cerca').value.trim()}”.` : 'Il menù è vuoto.';
  }

  function osserva() {
    spia && spia.disconnect();
    const link = [...$('voci').children];
    const segna = id => link.forEach(a => {
      const si = a.hash === '#' + id; if (si === a.hasAttribute('aria-current')) return;
      a.toggleAttribute('aria-current', si);
      if (si) $('voci').scrollTo({ left: a.offsetLeft - 60 });
    });
    spia = new IntersectionObserver(v => v.forEach(e => e.isIntersecting && segna(e.target.id)), { rootMargin: '-25% 0px -70% 0px' });
    document.querySelectorAll('#menu section').forEach(s => spia.observe(s));
    if (link[0]) link[0].setAttribute('aria-current', '');
  }

  function mostra(i) {
    attuale = (i + elenco.length) % elenco.length;
    const { p, c } = elenco[attuale], f = $('s-foto');
    /* Subito la miniatura come sfondo, poi la foto grande appena è scaricata */
    f.classList.remove('pronta'); f.parentElement.style.backgroundImage = p.mini ? `url("${p.mini}")` : '';
    f.hidden = !p.foto; $('s-senza').hidden = !!p.foto;
    if (p.foto) { f.alt = p.nome; f.src = p.foto; if (f.complete && f.naturalWidth) f.classList.add('pronta'); } else f.removeAttribute('src');
    $('s-nome').textContent = p.nome; $('s-ingr').textContent = p.ingredienti;
    $('s-all').textContent = 'Allergeni: ' + (p.allergeni ? Archivio.allergeniEstesi(p.allergeni) : 'chiedi al personale') + '.';
    $('s-prezzi').innerHTML = (c.colonne == 2 ? [[menu.colonne[0], p.prezzo], [menu.colonne[1], p.maxi]] : [[p.prefisso || 'Prezzo', p.prezzo]])
      .filter(x => x[1] != null).map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${euro(b)}</dd></div>`).join('');
    $('s-nota').textContent = [p.stato === 'esaurito' && 'Oggi esaurito.', p.surgelato && '* Preparato con materia prima congelata o surgelata all’origine.', p.foto && p.illustrazione && 'Immagine illustrativa.'].filter(Boolean).join(' ');
    const n = elenco.length, v = k => elenco[(attuale + k + n) % n].p.nome;
    $('prima').lastElementChild.textContent = v(-1); $('dopo').firstElementChild.textContent = v(1);
    document.querySelector('.passi').hidden = n < 2; document.querySelector('.passi').style.display = n < 2 ? 'none' : '';
    $('scheda').scrollTop = 0;
    clearTimeout(attesa); attesa = setTimeout(() => [1, n - 1].forEach(k => { new Image().src = elenco[(attuale + k) % n].p.foto; }), 600);
  }
  $('s-foto').onload = () => $('s-foto').classList.add('pronta');

  const chiudi = () => { const b = elenco[attuale].b; clearTimeout(attesa); $('scheda').close(); b.scrollIntoView({ block: 'nearest' }); b.focus({ preventScroll: true }); };

  $('menu').addEventListener('click', e => {
    const b = e.target.closest('button.piatto'); if (!b) return;
    mostra(elenco.findIndex(x => x.b === b)); $('scheda').showModal();
  });
  $('chiudi').onclick = chiudi;
  $('prima').onclick = () => mostra(attuale - 1);
  $('dopo').onclick = () => mostra(attuale + 1);
  $('scheda').addEventListener('cancel', e => { e.preventDefault(); chiudi(); });
  $('scheda').addEventListener('click', e => { if (e.target === $('scheda')) chiudi(); });
  $('scheda').addEventListener('keydown', e => { if (e.key === 'ArrowLeft') mostra(attuale - 1); if (e.key === 'ArrowRight') mostra(attuale + 1); });
  let x0 = null, y0;
  $('scheda').addEventListener('touchstart', e => { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; y0 = e.touches[0].clientY; }, { passive: true });
  $('scheda').addEventListener('touchend', e => {
    if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
    if (Math.abs(dx) > 55 && Math.abs(dx) > 2 * Math.abs(dy) && elenco.length > 1) mostra(attuale + (dx < 0 ? 1 : -1));
  });
  $('cerca').addEventListener('input', () => { filtra(); const y = $('menu').offsetTop - 110; if (scrollY > y) scrollTo({ top: y, behavior: 'instant' }); });
  $('vuoto').lastElementChild.onclick = () => { $('cerca').value = ''; filtra(); };

  const aggiorna = async () => { let m; try { m = await Archivio.leggi(); } catch (e) { if (!menu) $('menu').innerHTML = '<p class="vuoto">Il menù non si è caricato. Controlla la connessione e ricarica la pagina.</p>'; return; } if (!menu || m.aggiornato !== menu.aggiornato) { if ($('scheda').open) $('scheda').close(); menu = m; disegna(); } };
  await aggiorna();
  /* Quando si torna sulla pagina, controlla se i proprietari hanno cambiato qualcosa */
  addEventListener('focus', aggiorna);
  document.addEventListener('visibilitychange', () => document.hidden || aggiorna());
})();
