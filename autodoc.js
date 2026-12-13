// ==UserScript==
// @name         Autodoc - Brand & Price Filter (✖ / ✔) + Amazon Price
// @name:pl      Autodoc - Filtr marek i ceny (✖ / ✔) + Sprawdź na Amazon
// @name:de      Autodoc - Marken- & Preisfilter (✖ / ✔) + Amazon-Preis
// @name:fr      Autodoc - Filtre marques et prix (✖ / ✔) + Prix Amazon
// @name:es      Autodoc - Filtro de marcas y precio (✖ / ✔) + Precio Amazon
// @name:it      Autodoc - Filtro marche e prezzo (✖ / ✔) + Prezzo Amazon
// @namespace    Violentmonkey Scripts
// @author       Vsx06
// @license      MIT
// @match        *://*.autodoc.parts/*
// @match        *://*.autodoc.pl/*
// @match        *://*.autodoc.de/*
// @match        *://*.autodoc.co.uk/*
// @match        *://*.autodoc.eu/*
// @match        *://*.autodoc.fr/*
// @match        *://*.autodoc.es/*
// @match        *://*.autodoc.it/*
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// @version      5.18
// @description  Collapses budget brands & overpriced items (✖), highlights OEM brands (✔), and adds a compact Amazon search button
// @description:pl Zwija budżetówki i za drogie części (✖), wyróżnia producentów OEM (✔) oraz dodaje przycisk wyszukiwania na Amazon
// @description:de Marken- & Preisfilter (✖ / ✔) + Amazon-Preis
// @description:fr Filtre marques et prix (✖ / ✔) + Prix Amazon
// @description:es Filtro de marcas y precio (✖ / ✔) + Precio Amazon
// @description:it Filtro marche e prezzo (✖ / ✔) + Prezzo Amazon
// @run-at       document-idle
// ==/UserScript==
(function () {
  'use strict';
  const I18N = {
    pl: { menuEditBlocked: '🚫 Edytuj CZARNĄ listę (✖)', menuEditTrusted: '✅ Edytuj ZIELONĄ listę (✔)', menuMaxPrice: '💰 Ustaw maks. cenę (0 = wyłącz)', menuReset: '♻️ Przywróć domyślne', promptBlocked: 'Marki do ukrycia (przecinki):', promptTrusted: 'Marki na zielono (przecinki):', promptPrice: 'Maksymalna cena (0 = wyłącz):', confirmReset: (b, t) => `Przywrócić listy (${b} / ${t}) i wyłączyć limit ceny?`, hiddenLabel: (r) => `Ukryty: <b>${r}</b> (rozwiń)`, collapseLabel: (r) => `Zwiń (<b>${r}</b>)`, priceReason: (p, m) => `Cena ${p} > ${m}`, tooltipToggle: 'Pokaż/ukryj', oemBadge: (b) => `✔ OEM (${b})`, amazonBtn: '🛒 Sprawdź na Amazon', amazonDomain: 'amazon.pl' },
    en: { menuEditBlocked: '🚫 Edit BLACKLIST (✖)', menuEditTrusted: '✅ Edit WHITELIST (✔)', menuMaxPrice: '💰 Set max price (0 = disable)', menuReset: '♻️ Reset defaults', promptBlocked: 'Brands to hide (comma-separated):', promptTrusted: 'Brands to highlight (comma-separated):', promptPrice: 'Max price (0 = disable):', confirmReset: (b, t) => `Reset lists (${b} / ${t}) and price limit?`, hiddenLabel: (r) => `Hidden: <b>${r}</b> (expand)`, collapseLabel: (r) => `Collapse (<b>${r}</b>)`, priceReason: (p, m) => `Price ${p} > ${m}`, tooltipToggle: 'Show/hide', oemBadge: (b) => `✔ OEM (${b})`, amazonBtn: '🛒 Check on Amazon', amazonDomain: 'amazon.de' },
    de: { menuEditBlocked: '🚫 SCHWARZE Liste (✖)', menuEditTrusted: '✅ GRÜNE Liste (✔)', menuMaxPrice: '💰 Maximalpreis (0 = aus)', menuReset: '♻️ Zurücksetzen', promptBlocked: 'Marken ausblenden (Komma):', promptTrusted: 'Marken hervorheben (Komma):', promptPrice: 'Maximalpreis (0 = aus):', confirmReset: (b, t) => `Listen (${b} / ${t}) und Preis zurücksetzen?`, hiddenLabel: (r) => `Ausgeblendet: <b>${r}</b> (aufklappen)`, collapseLabel: (r) => `Einklappen (<b>${r}</b>)`, priceReason: (p, m) => `Preis ${p} > ${m}`, tooltipToggle: 'Ein-/ausblenden', oemBadge: (b) => `✔ OEM (${b})`, amazonBtn: '🛒 Auf Amazon prüfen', amazonDomain: 'amazon.de' },
    fr: { menuEditBlocked: '🚫 Liste NOIRE (✖)', menuEditTrusted: '✅ Liste VERTE (✔)', menuMaxPrice: '💰 Prix max (0 = désactiver)', menuReset: '♻️ Réinitialiser', promptBlocked: 'Marques à masquer (virgules) :', promptTrusted: 'Marques en vert (virgules) :', promptPrice: 'Prix max (0 = désactiver) :', confirmReset: (b, t) => `Réinitialiser (${b} / ${t}) et prix ?`, hiddenLabel: (r) => `Masqué : <b>${r}</b> (afficher)`, collapseLabel: (r) => `Réduire (<b>${r}</b>)`, priceReason: (p, m) => `Prix ${p} > ${m}`, tooltipToggle: 'Afficher/masquer', oemBadge: (b) => `✔ OEM (${b})`, amazonBtn: '🛒 Voir sur Amazon', amazonDomain: 'amazon.fr' },
    es: { menuEditBlocked: '🚫 Lista NEGRA (✖)', menuEditTrusted: '✅ Lista VERDE (✔)', menuMaxPrice: '💰 Precio máx (0 = desactivar)', menuReset: '♻️ Restablecer', promptBlocked: 'Marcas a ocultar (comas):', promptTrusted: 'Marcas en verde (comas):', promptPrice: 'Precio máx (0 = desactivar):', confirmReset: (b, t) => `¿Restablecer (${b} / ${t}) y precio?`, hiddenLabel: (r) => `Oculto: <b>${r}</b> (desplegar)`, collapseLabel: (r) => `Contraer (<b>${r}</b>)`, priceReason: (p, m) => `Precio ${p} > ${m}`, tooltipToggle: 'Mostrar/ocultar', oemBadge: (b) => `✔ OEM (${b})`, amazonBtn: '🛒 Ver en Amazon', amazonDomain: 'amazon.es' },
    it: { menuEditBlocked: '🚫 Lista NERA (✖)', menuEditTrusted: '✅ Lista VERDE (✔)', menuMaxPrice: '💰 Prezzo max (0 = disattiva)', menuReset: '♻️ Ripristina', promptBlocked: 'Marche da nascondere (virgole):', promptTrusted: 'Marche in verde (virgole):', promptPrice: 'Prezzo max (0 = disattiva):', confirmReset: (b, t) => `Ripristinare (${b} / ${t}) e prezzo?`, hiddenLabel: (r) => `Nascosto: <b>${r}</b> (espandi)`, collapseLabel: (r) => `Comprimi (<b>${r}</b>)`, priceReason: (p, m) => `Prezzo ${p} > ${m}`, tooltipToggle: 'Mostra/nascondi', oemBadge: (b) => `✔ OEM (${b})`, amazonBtn: '🛒 Cerca su Amazon', amazonDomain: 'amazon.it' }
  };
  function detectLanguage() {
    const h = (document.documentElement.lang || '').slice(0, 2).toLowerCase();
    if (I18N[h]) return h;
    const host = location.hostname;
    if (host.endsWith('.pl')) return 'pl';
    if (host.endsWith('.de')) return 'de';
    if (host.endsWith('.fr')) return 'fr';
    if (host.endsWith('.es')) return 'es';
    if (host.endsWith('.it')) return 'it';
    if (host.endsWith('.co.uk') || host.endsWith('.parts')) return 'en';
    const n = (navigator.language || 'en').slice(0, 2).toLowerCase();
    return I18N[n] ? n : 'en';
  }
  const T = I18N[detectLanguage()];
  const AMAZON_HOST = location.hostname.endsWith('.co.uk') ? 'amazon.co.uk' : T.amazonDomain;
  const DEFAULT_BLOCKED = ['RIDEX','RIDEX PLUS','STARK','TOPRAN','MAXGEAR','FEBEST','KAMOKA','JAPANPARTS','ASHIKA','JAPKO','DENCKERMANN','FAST','HART','OYODO','NTY','OPTIMAL','KRAFT AUTOMOTIVE','VAICO','VIKA','ABAKUS','BSG','BTA','CAFFARO','DR.MOTOR AUTOMOTIVE','ESEN SKV','GSP','JPN','KAVO PARTS','LPR','MAPCO','MASTER-SPORT','MEAT & DORIA','METZGER','NIPPARTS','NK','PATRON','POLCAR','PROFIT','QUINTON HAZELL','ROTINGER','SAMKO','SRL','STELLOX','SWAG','TRISCAN','TRUCKTEC','WAI','ZEKKERT'];
  const DEFAULT_TRUSTED = ['MANN-FILTER','MAHLE','KNECHT','HENGST','PURFLUX','UFI','FILTRON','BOSCH','DENSO','DELPHI','LEMFÖRDER','LEMFORDER','TRW','SACHS','BILSTEIN','KYB','KAYABA','MONROE','KONI','MEYLE','FAG','SKF','SNR','INA','TIMKEN','ATE','TEXTAR','BREMBO','ZIMMERMANN','FERODO','JURID','PAGID','GALFER','CONTINENTAL','CONTITECH','GATES','DAYCO','LITENS','HEPU','AISIN','PIERBURG','VALEO','HELLA','BEHR','NISSENS','NRF','NGK','BERU','CHAMPION','VDO','SIEMENS','HITACHI','MARELLI','MAGNETI MARELLI','OSRAM','PHILIPS','EXIDE','VARTA','YUASA','LUK','EXEDY','SPIDAN','GKN','LOBRO','LÖBRO','ELRING','VICTOR REINZ','REINZ','CORTECO','AJUSA','LIQUI MOLY','MOTUL','CASTROL','SHELL','MOBIL','TOTAL','ELF','RAVENOL'];
  let blockedBrands = GM_getValue('autodocBlockedBrands', DEFAULT_BLOCKED);
  let trustedBrands = GM_getValue('autodocTrustedBrands', DEFAULT_TRUSTED);
  let maxPriceLimit = Number(GM_getValue('autodocMaxPrice', 0)) || 0;
  GM_registerMenuCommand(T.menuEditBlocked, () => { const i = prompt(T.promptBlocked, blockedBrands.join(', ')); if (i !== null) { blockedBrands = i.split(',').map(b => b.trim().toUpperCase()).filter(Boolean); GM_setValue('autodocBlockedBrands', blockedBrands); location.reload(); } });
  GM_registerMenuCommand(T.menuEditTrusted, () => { const i = prompt(T.promptTrusted, trustedBrands.join(', ')); if (i !== null) { trustedBrands = i.split(',').map(b => b.trim().toUpperCase()).filter(Boolean); GM_setValue('autodocTrustedBrands', trustedBrands); location.reload(); } });
  GM_registerMenuCommand(T.menuMaxPrice, () => { const i = prompt(T.promptPrice, String(maxPriceLimit)); if (i !== null) { const p = parseFloat(i.replace(',', '.').replace(/[^0-9.]/g, '')); maxPriceLimit = !isNaN(p) && p > 0 ? p : 0; GM_setValue('autodocMaxPrice', maxPriceLimit); location.reload(); } });
  GM_registerMenuCommand(T.menuReset, () => { if (confirm(T.confirmReset(DEFAULT_BLOCKED.length, DEFAULT_TRUSTED.length))) { GM_setValue('autodocBlockedBrands', DEFAULT_BLOCKED); GM_setValue('autodocTrustedBrands', DEFAULT_TRUSTED); GM_setValue('autodocMaxPrice', 0); location.reload(); } });
  function getSearchText(el) { let c = el.innerText || ''; el.querySelectorAll('img[alt], img[title]').forEach(img => { c += ' ' + (img.alt || '') + ' ' + (img.title || ''); }); return c.toUpperCase(); }
  function matchBrand(txt, list) { return list.find(b => new RegExp(`(^|[^A-Z0-9ĄĆĘŁŃÓŚŹŻÖÜÄÀÂÉÈÊËÎÏÔÙÛÇÑ])${b.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^A-Z0-9ĄĆĘŁŃÓŚŹŻÖÜÄÀÂÉÈÊËÎÏÔÙÛÇÑ]|$)`, 'i').test(txt)); }
  function extractPrice(box) {
    const prices = [], ignore = /(RRP|UVP|PVC|PVP|compared to|Price per|Cena za|Preis pro|Prix par|Prezzo per|Precio por|VAT|MWST|inkl\.|incl\.|excl\.)/i;
    box.querySelectorAll('[class*="price"], [data-price], p, div, span, strong, b').forEach(el => {
      if (el.closest('del, s, strike') || el.querySelectorAll('div, p, li').length > 2) return;
      if ((getComputedStyle(el).textDecorationLine || '').includes('line-through')) return;
      const t = (el.textContent || '').replace(/\s+/g, ' ').trim();
      if (t.length > 35 || ignore.test(t) || !/(zł|PLN|€|EUR|£|GBP|\$|USD|CHF|Kč|SEK|NOK|DKK)/i.test(t)) return;
      const m = t.match(/([0-9]{1,5}(?:[\s.,][0-9]{3})*(?:[.,][0-9]{2})?)/);
      if (m) { let n = m[1].replace(/\s+/g, ''); n = (n.includes(',') && n.includes('.')) ? n.replace(/\./g, '').replace(',', '.') : n.replace(',', '.'); const v = parseFloat(n); if (!isNaN(v) && v > 0 && v < 50000) prices.push(v); }
    });
    return prices.length ? Math.min(...prices) : null;
  }
  function extractQuery(box, brand) {
    const txt = box.innerText || '';
    const eanMatch = txt.match(/(?:EAN number|EAN|GTIN|Kod EAN|EAN-Nummer)[\s:]*([0-9]{8,14})/i);
    if (eanMatch) return eanMatch[1].trim();
    const m = txt.match(/(?:Article number|Item number|Article №|Nr art\.|Art\.\s*№|Réf\.|Artículo|Articolo)[\s:]*([A-Z0-9][A-Z0-9\-\.\/ ]{1,28}[0-9][A-Z0-9\-\.\/ ]{0,10})/i);
    if (m) return [brand, m[1].trim().replace(/\s+/g, ' ')].filter(Boolean).join(' ');
    const t = box.querySelector('h1, h2, h3, [class*="name"], [class*="title"], a[href*="/"]');
    if (t && t.innerText) { const s = t.innerText.split('\n')[0].trim(); if (s.length >= 4 && s.length <= 65) return s; }
    return (document.title || '').split('|')[0].split('-')[0].trim();
  }
  function makeAmzBtn(q) {
    const a = document.createElement('a'); a.href = `https://www.${AMAZON_HOST}/s?k=${encodeURIComponent(q)}`; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = T.amazonBtn; a.title = `${T.amazonBtn}: ${q}`;
    a.dataset.vmAmzBtn = '1';
    a.style.cssText = 'display: block; width: fit-content; max-width: 120px; white-space: normal; line-height: 1.2; text-align: center; margin: 10px auto 4px auto; padding: 6px 10px; background: #ff9900; color: #111 !important; font: bold 11px/1.2 Arial, sans-serif; text-decoration: none !important; border-radius: 4px; border: 1px solid #e47911; cursor: pointer; z-index: 20; position: relative; box-sizing: border-box;';
    a.addEventListener('click', e => e.stopPropagation()); return a;
  }
  const BTN_RX = /^(Add to basket|Add to cart|Buy|Do koszyka|Kup teraz|In den Warenkorb|Ajouter au panier|Añadir a la cesta|Añadir al carrito|Aggiungi al carrello)$/i;
  const META_RX = /(Article|Item number|Nr art|Art\.|Réf|Artículo|Articolo|EAN|In stock|W magazynie|Auf Lager|En stock|Disponibile|Reviews|Recenzje|Bewertungen)/i;
  function getBasketButtons() {
    return Array.from(document.querySelectorAll('button, a')).filter(b => {
      if (b.dataset.vmAmzBtn === '1') return false;
      const r = b.getBoundingClientRect();
      return r.width > 30 && r.height > 15 && BTN_RX.test((b.textContent || '').trim());
    });
  }
  function findCardForButton(buyBtn) {
    let p = buyBtn.parentElement;
    let bestCandidate = null;
    for (let i = 0; i < 12 && p && p !== document.body; i++) {
      const btnsInside = Array.from(p.querySelectorAll('button, a')).filter(b => !b.dataset.vmAmzBtn && BTN_RX.test((b.textContent || '').trim()));
      if (btnsInside.length > 1) break;
      const r = p.getBoundingClientRect();
      if (r.width >= 260 && r.height >= 120 && r.height <= 1800 && p.querySelector('img') && META_RX.test(p.innerText || '')) {
        bestCandidate = p;
      }
      p = p.parentElement;
    }
    return bestCandidate;
  }
  function collapse(card, reason, icon) {
    card.dataset.vmProcessed = 'true';
    const bar = document.createElement('div');
    bar.style.cssText = 'display: flex; align-items: center; justify-content: center; gap: 8px; padding: 10px 14px; margin: 6px 0; background: #fff5f5; border: 1px dashed #e53e3e; border-radius: 6px; cursor: pointer; user-select: none; font: 13px Arial, sans-serif; color: #c53030; width: 100%; box-sizing: border-box;';
    bar.title = T.tooltipToggle; bar.innerHTML = `<span style="color:#e53e3e;font-size:18px;font-weight:bold;">${icon}</span> <span>${T.hiddenLabel(reason)}</span>`;
    const orig = getComputedStyle(card).display === 'none' ? '' : card.style.display;
    card.style.display = 'none'; card.parentNode.insertBefore(bar, card);
    let hid = true;
    bar.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); hid = !hid; card.style.display = hid ? 'none' : orig; bar.innerHTML = `<span style="color:#e53e3e;font-size:18px;font-weight:bold;">${icon}</span> <span>${hid ? T.hiddenLabel(reason) : T.collapseLabel(reason)}</span>`; });
  }
  function run() {
    const allBuyBtns = getBasketButtons();
    const isListPage = allBuyBtns.length > 1;
    if (!isListPage && allBuyBtns.length === 1) {
      const buyBtn = allBuyBtns[0];
      if (buyBtn.dataset.vmAmzDone !== '1') {
        const q = extractQuery(document.body, '');
        const row = buyBtn.closest('div[class*="row"], div[class*="cart"], div[class*="basket"], div[class*="buy"], form') || buyBtn.parentElement;
        if (q && row && row.parentElement) { buyBtn.dataset.vmAmzDone = '1'; row.insertAdjacentElement('afterend', makeAmzBtn(q)); }
      }
      return;
    }
    allBuyBtns.forEach(buyBtn => {
      const card = findCardForButton(buyBtn);
      if (!card || card.dataset.vmProcessed === 'true' || card.parentElement?.closest('[data-vm-processed="true"]')) return;
      const txt = getSearchText(card);
      const blk = matchBrand(txt, blockedBrands); if (blk) return collapse(card, blk, '✖');
      if (maxPriceLimit > 0) { const pr = extractPrice(card); if (pr !== null && pr > maxPriceLimit) return collapse(card, T.priceReason(pr, maxPriceLimit), '💰'); }
      const tru = matchBrand(txt, trustedBrands); card.dataset.vmProcessed = 'true';
      if (getComputedStyle(card).position === 'static') card.style.position = 'relative';
      if (tru) {
        card.style.border = '2px solid #2f855a'; card.style.backgroundColor = '#f0fff4'; card.style.borderRadius = '8px'; card.style.boxShadow = '0 2px 8px rgba(47,133,90,0.12)';
        const badge = document.createElement('div'); badge.style.cssText = 'position:absolute;top:8px;right:8px;z-index:10;background:#2f855a;color:#fff;font:bold 11px Arial,sans-serif;padding:3px 8px;border-radius:4px;pointer-events:none;'; badge.textContent = T.oemBadge(tru); card.appendChild(badge);
      }
      const q = extractQuery(card, tru || '');
      if (q && !card.querySelector('[data-vm-amz-btn="1"]')) {
        const amz = makeAmzBtn(q);
        amz.style.cssText = 'position: absolute; bottom: 10px; right: 12px; z-index: 20; max-width: 115px; white-space: normal; line-height: 1.2; text-align: center; padding: 5px 8px; background: #ff9900; color: #111 !important; font: bold 11px/1.2 Arial, sans-serif; text-decoration: none !important; border-radius: 4px; border: 1px solid #e47911; cursor: pointer; box-sizing: border-box; box-shadow: 0 1px 4px rgba(0,0,0,0.18);';
        card.appendChild(amz);
      }
    });
  }
  setTimeout(run, 800);
  let t = null; new MutationObserver(() => { clearTimeout(t); t = setTimeout(run, 250); }).observe(document.body, { childList: true, subtree: true });
})();

