/* Lettura del menù e funzioni comuni a index.html e gestione.html */
(function () {
  const valido = m => !!(m && m.locale && Array.isArray(m.locale.telefoni) && Array.isArray(m.categorie) &&
    m.categorie.every(c => c && c.nome && Array.isArray(c.piatti)));
  /* Elenco del Reg. UE 1169/2011: nei piatti si scrive il numero, per esempio 1-7 */
  const ALLERGENI = [
    ['glutine', 'Cereali contenenti glutine, cioè grano, segale, orzo, avena, farro, kamut o i loro ceppi ibridati, e prodotti derivati'],
    ['crostacei', 'Crostacei e prodotti a base di crostacei'], ['uova', 'Uova e prodotti a base di uova'], ['pesce', 'Pesce e prodotti a base di pesce'],
    ['arachidi', 'Arachidi e prodotti a base di arachidi'], ['soia', 'Soia e prodotti a base di soia'], ['latte', 'Latte e prodotti a base di latte (incluso lattosio)'],
    ['frutta a guscio', 'Frutta a guscio, vale a dire mandorle, nocciole, noci, noci di acagiù, noci di pecan, noci del Brasile, pistacchi, noci macadamia o noci del Queensland, e i loro prodotti'],
    ['sedano', 'Sedano e prodotti a base di sedano'], ['senape', 'Senape e prodotti a base di senape'], ['sesamo', 'Semi di sesamo e prodotti a base di semi di sesamo'],
    ['solfiti', 'Anidride solforosa e solfiti in concentrazioni superiori a 10 mg/kg o 10 mg/litro in termini di SO2 totale, da calcolarsi per i prodotti così come proposti pronti al consumo o ricostituiti conformemente alle istruzioni dei fabbricanti'],
    ['lupini', 'Lupini e prodotti a base di lupini'], ['molluschi', 'Molluschi e prodotti a base di molluschi']];
  window.Archivio = {
    ALLERGENI,
    allergeniEstesi: t => String(t || '').split(/[-,;\s]+/).every(x => +x >= 1 && +x <= 14) ? t.split(/[-,;\s]+/).map(x => `${ALLERGENI[x - 1][0]} (${+x})`).join(', ') : t,
    valido,
    copia: m => JSON.parse(JSON.stringify(m)),
    /* Il menù pubblicato. Con ?t= si evita di ricevere una copia vecchia */
    async leggi() {
      const r = await fetch('dati/menu.json?t=' + Date.now(), { cache: 'no-store' });
      if (!r.ok) throw new Error('menu');
      const m = await r.json(); if (!valido(m)) throw new Error('menu'); return m;
    },
    euro: n => n == null ? 'n.d.' : n.toFixed(2).replace('.', ',') + ' €',
    esc: s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';')
  };
})();
