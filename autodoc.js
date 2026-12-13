// ==UserScript==
// @name         Autodoc - Brand Filter (Hide Budget ✖ & Highlight OEM ✔)
// @name:pl      Autodoc - Ukrywanie budżetówek (✖) + Podświetlanie OEM (✔)
// @name:de      Autodoc - Markenfilter (Billigmarken ausblenden ✖ & OEM hervorheben ✔)
// @name:fr      Autodoc - Filtre de marques (Masquer budget ✖ & Surligner OEM ✔)
// @name:es      Autodoc - Filtro de marcas (Ocultar económicas ✖ y Resaltar OEM ✔)
// @name:it      Autodoc - Filtro marche (Nascondi economiche ✖ e Evidenzia OEM ✔)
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
// @version      5.3
// @description  Collapses low-tier brands into a red cross (✖) on listing pages and highlights trusted OEM brands in green (✔)
// @description:pl Zwija produkty niskiej jakości do czerwonego krzyżyka (✖) na listach wyników i wyróżnia na zielono sprawdzonych producentów OEM (✔)
// @run-at       document-idle
// ==/UserScript==
(function () {
  'use strict';
  const I18N = {
    pl: {
      menuEditBlocked: '🚫 Edytuj CZARNĄ listę (ukrywane ✖)',
      menuEditTrusted: '✅ Edytuj ZIELONĄ listę (polecane OEM ✔)',
      menuReset: '♻️ Przywróć obie listy do wartości domyślnych',
      promptBlocked: 'Marki do ukrycia (oddzielone przecinkami):',
      promptTrusted: 'Marki podświetlane na zielono (oddzielone przecinkami):',
      confirmReset: (b, t) => `Przywrócić domyślną czarną listę (${b}) oraz zieloną listę (${t})?`,
      hiddenLabel: (brand) => `Ukryty producent: <b>${brand}</b> (kliknij, aby rozwinąć)`,
      collapseLabel: (brand) => `Zwiń ponownie (<b>${brand}</b>)`,
      tooltipToggle: 'Kliknij, aby pokazać/ukryć produkt',
      oemBadge: (brand) => `✔ POLECANY OEM (${brand})`
    },
    en: {
      menuEditBlocked: '🚫 Edit BLACKLIST (hidden ✖)',
      menuEditTrusted: '✅ Edit WHITELIST (trusted OEM ✔)',
      menuReset: '♻️ Reset both lists to defaults',
      promptBlocked: 'Brands to hide (comma-separated):',
      promptTrusted: 'Brands to highlight in green (comma-separated):',
      confirmReset: (b, t) => `Reset default blacklist (${b}) and whitelist (${t})?`,
      hiddenLabel: (brand) => `Hidden brand: <b>${brand}</b> (click to expand)`,
      collapseLabel: (brand) => `Collapse again (<b>${brand}</b>)`,
      tooltipToggle: 'Click to show/hide product',
      oemBadge: (brand) => `✔ TRUSTED OEM (${brand})`
    },
    de: {
      menuEditBlocked: '🚫 SCHWARZE Liste bearbeiten (ausgeblendet ✖)',
      menuEditTrusted: '✅ GRÜNE Liste bearbeiten (empfohlene OEM ✔)',
      menuReset: '♻️ Beide Listen auf Standard zurücksetzen',
      promptBlocked: 'Auszublendende Marken (kommagetrennt):',
      promptTrusted: 'Grün hervorzuhebende Marken (kommagetrennt):',
      confirmReset: (b, t) => `Standard-Blacklist (${b}) und Whitelist (${t}) wiederherstellen?`,
      hiddenLabel: (brand) => `Ausgeblendete Marke: <b>${brand}</b> (klicken zum Aufklappen)`,
      collapseLabel: (brand) => `Wieder einklappen (<b>${brand}</b>)`,
      tooltipToggle: 'Klicken, um Produkt ein-/auszublenden',
      oemBadge: (brand) => `✔ EMPFOHLEN OEM (${brand})`
    },
    fr: {
      menuEditBlocked: '🚫 Modifier la liste NOIRE (masqués ✖)',
      menuEditTrusted: '✅ Modifier la liste VERTE (OEM recommandés ✔)',
      menuReset: '♻️ Réinitialiser les deux listes par défaut',
      promptBlocked: 'Marques à masquer (séparées par des virgules) :',
      promptTrusted: 'Marques à surligner en vert (séparées par des virgules) :',
      confirmReset: (b, t) => `Réinitialiser la liste noire (${b}) et la liste verte (${t}) ?`,
      hiddenLabel: (brand) => `Marque masquée : <b>${brand}</b> (cliquer pour afficher)`,
      collapseLabel: (brand) => `Réduire à nouveau (<b>${brand}</b>)`,
      tooltipToggle: 'Cliquer pour afficher/masquer le produit',
      oemBadge: (brand) => `✔ OEM RECOMMANDÉ (${brand})`
    },
    es: {
      menuEditBlocked: '🚫 Editar lista NEGRA (ocultos ✖)',
      menuEditTrusted: '✅ Editar lista VERDE (OEM recomendados ✔)',
      menuReset: '♻️ Restablecer ambas listas por defecto',
      promptBlocked: 'Marcas a ocultar (separadas por comas):',
      promptTrusted: 'Marcas a resaltar en verde (separadas por comas):',
      confirmReset: (b, t) => `¿Restablecer lista negra (${b}) y lista verde (${t}) por defecto?`,
      hiddenLabel: (brand) => `Marca oculta: <b>${brand}</b> (haz clic para desplegar)`,
      collapseLabel: (brand) => `Contraer de nuevo (<b>${brand}</b>)`,
      tooltipToggle: 'Haz clic para mostrar/ocultar el producto',
      oemBadge: (brand) => `✔ OEM RECOMENDADO (${brand})`
    },
    it: {
      menuEditBlocked: '🚫 Modifica lista NERA (nascosti ✖)',
      menuEditTrusted: '✅ Modifica lista VERDE (OEM consigliati ✔)',
      menuReset: '♻️ Ripristina entrambe le liste predefinite',
      promptBlocked: 'Marche da nascondere (separate da virgole):',
      promptTrusted: 'Marche da evidenziare in verde (separate da virgole):',
      confirmReset: (b, t) => `Ripristinare lista nera (${b}) e lista verde (${t}) predefinite?`,
      hiddenLabel: (brand) => `Marca nascosta: <b>${brand}</b> (clicca per espandere)`,
      collapseLabel: (brand) => `Comprimi di nuovo (<b>${brand}</b>)`,
      tooltipToggle: 'Clicca per mostrare/nascondere il prodotto',
      oemBadge: (brand) => `✔ OEM CONSIGLIATO (${brand})`
    }
  };
  function detectLanguage() {
    const htmlLang = (document.documentElement.lang || '').slice(0, 2).toLowerCase();
    if (I18N[htmlLang]) return htmlLang;
    const host = location.hostname;
    if (host.endsWith('.pl')) return 'pl';
    if (host.endsWith('.de')) return 'de';
    if (host.endsWith('.fr')) return 'fr';
    if (host.endsWith('.es')) return 'es';
    if (host.endsWith('.it')) return 'it';
    if (host.endsWith('.co.uk') || host.endsWith('.parts')) return 'en';
    const navLang = (navigator.language || 'en').slice(0, 2).toLowerCase();
    return I18N[navLang] ? navLang : 'en';
  }
  const T = I18N[detectLanguage()];
  const DEFAULT_BLOCKED_BRANDS = [
    'RIDEX', 'RIDEX PLUS', 'STARK', 'TOPRAN', 'MAXGEAR', 'FEBEST',
    'KAMOKA', 'JAPANPARTS', 'ASHIKA', 'JAPKO', 'DENCKERMANN', 'FAST',
    'HART', 'OYODO', 'NTY', 'OPTIMAL', 'KRAFT AUTOMOTIVE', 'VAICO',
    'VIKA', 'ABAKUS', 'BSG', 'BTA', 'CAFFARO', 'DR.MOTOR AUTOMOTIVE',
    'ESEN SKV', 'GSP', 'JPN', 'KAVO PARTS', 'LPR', 'MAPCO',
    'MASTER-SPORT', 'MEAT & DORIA', 'METZGER', 'NIPPARTS', 'NK',
    'PATRON', 'POLCAR', 'PROFIT', 'QUINTON HAZELL', 'ROTINGER',
    'SAMKO', 'SRL', 'STELLOX', 'SWAG', 'TRISCAN', 'TRUCKTEC',
    'WAI', 'ZEKKERT'
  ].map(b => b.toUpperCase());
  const DEFAULT_TRUSTED_BRANDS = [
    'MANN-FILTER', 'MAHLE', 'KNECHT', 'HENGST', 'PURFLUX', 'UFI', 'FILTRON', 'BOSCH', 'DENSO', 'DELPHI',
    'LEMFÖRDER', 'LEMFORDER', 'TRW', 'SACHS', 'BILSTEIN', 'KYB', 'KAYABA', 'MONROE', 'KONI', 'MEYLE', 'FAG', 'SKF', 'SNR', 'INA', 'TIMKEN',
    'ATE', 'TEXTAR', 'BREMBO', 'ZIMMERMANN', 'FERODO', 'JURID', 'PAGID', 'GALFER',
    'CONTINENTAL', 'CONTITECH', 'GATES', 'DAYCO', 'LITENS', 'HEPU', 'AISIN', 'PIERBURG', 'VALEO', 'HELLA', 'BEHR', 'NISSENS', 'NRF',
    'NGK', 'BERU', 'CHAMPION', 'VDO', 'SIEMENS', 'HITACHI', 'MARELLI', 'MAGNETI MARELLI', 'OSRAM', 'PHILIPS', 'EXIDE', 'VARTA', 'YUASA',
    'LUK', 'EXEDY', 'SPIDAN', 'GKN', 'LOBRO', 'LÖBRO',
    'ELRING', 'VICTOR REINZ', 'REINZ', 'CORTECO', 'AJUSA', 'LIQUI MOLY', 'MOTUL', 'CASTROL', 'SHELL', 'MOBIL', 'TOTAL', 'ELF', 'RAVENOL'
  ].map(b => b.toUpperCase());
  let blockedBrands = GM_getValue('autodocBlockedBrands', DEFAULT_BLOCKED_BRANDS);
  let trustedBrands = GM_getValue('autodocTrustedBrands', DEFAULT_TRUSTED_BRANDS);
  GM_registerMenuCommand(T.menuEditBlocked, () => {
    const input = prompt(T.promptBlocked, blockedBrands.join(', '));
    if (input !== null) {
      blockedBrands = input.split(',').map(b => b.trim().toUpperCase()).filter(Boolean);
      GM_setValue('autodocBlockedBrands', blockedBrands);
      location.reload();
    }
  });
  GM_registerMenuCommand(T.menuEditTrusted, () => {
    const input = prompt(T.promptTrusted, trustedBrands.join(', '));
    if (input !== null) {
      trustedBrands = input.split(',').map(b => b.trim().toUpperCase()).filter(Boolean);
      GM_setValue('autodocTrustedBrands', trustedBrands);
      location.reload();
    }
  });
  GM_registerMenuCommand(T.menuReset, () => {
    if (confirm(T.confirmReset(DEFAULT_BLOCKED_BRANDS.length, DEFAULT_TRUSTED_BRANDS.length))) {
      blockedBrands = [...DEFAULT_BLOCKED_BRANDS];
      trustedBrands = [...DEFAULT_TRUSTED_BRANDS];
      GM_setValue('autodocBlockedBrands', blockedBrands);
      GM_setValue('autodocTrustedBrands', trustedBrands);
      location.reload();
    }
  });
  function getCardSearchableText(element) {
    let content = element.innerText || '';
    const imgs = element.querySelectorAll('img[alt], img[title]');
    imgs.forEach(img => {
      content += ' ' + (img.alt || '') + ' ' + (img.title || '');
    });
    return content.toUpperCase();
  }
  function matchBrandFromList(searchableText, list) {
    return list.find(brand => {
      const escaped = brand.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`(^|[^A-Z0-9ĄĆĘŁŃÓŚŹŻÖÜÄÀÂÉÈÊËÎÏÔÙÛÇÑ])${escaped}([^A-Z0-9ĄĆĘŁŃÓŚŹŻÖÜÄÀÂÉÈÊËÎÏÔÙÛÇÑ]|$)`, 'i');
      return regex.test(searchableText);
    });
  }
  const BASKET_BTN_REGEX = /^(Add to basket|Add to cart|Buy|Do koszyka|Kup teraz|In den Warenkorb|Ajouter au panier|Añadir a la cesta|Añadir al carrito|Aggiungi al carrello)$/i;
  const CARD_META_REGEX = /(Article|Nr art|Art\.|Réf|Artículo|Articolo|EAN|In stock|W magazynie|Auf Lager|En stock|Disponibile)/i;
  function isSingleProductPage() {
    const h1 = document.querySelector('h1');
    const url = location.pathname.toLowerCase();
    // Na karcie pojedynczego produktu nie ma wielopoziomowej ścieżki /car-parts/kategoria/marka/model
    if (url.includes('/car-parts/') || url.includes('/czesci-samochodowe/') || url.includes('/autoteile/')) {
      return false;
    }
    return Boolean(h1 && document.querySelector('[itemprop="productID"], [data-product-page], .product-info, .product-block'));
  }
  function findProductCards() {
    const cards = new Set();
    const buttons = document.querySelectorAll('button, a');
    buttons.forEach(el => {
      const txt = (el.textContent || '').trim();
      if (BASKET_BTN_REGEX.test(txt)) {
        let parent = el.parentElement;
        for (let i = 0; i < 6 && parent; i++) {
          // Nigdy nie obejmujemy kontenera zawierającego główny tytuł strony H1
          if (parent.querySelector('h1')) break;
          const rect = parent.getBoundingClientRect();
          const parentText = parent.innerText || '';
          if (
            rect.height >= 120 &&
            rect.height <= 480 &&
            rect.width >= 250 &&
            parent.querySelector('img') &&
            CARD_META_REGEX.test(parentText)
          ) {
            const basketBtnsInside = Array.from(parent.querySelectorAll('button, a')).filter(b =>
              BASKET_BTN_REGEX.test((b.textContent || '').trim())
            );
            if (basketBtnsInside.length === 1) {
              cards.add(parent);
              break;
            }
          }
          parent = parent.parentElement;
        }
      }
    });
    document.querySelectorAll('[data-article-id], [data-product-id]').forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.height >= 100 && rect.height <= 480 && !el.querySelector('h1')) {
        cards.add(el);
      }
    });
    return Array.from(cards);
  }
  function processCards() {
    const onProductPage = isSingleProductPage();
    const cards = findProductCards();
    cards.forEach(card => {
      if (card.dataset.vmProcessed === 'true') return;
      if (card.parentElement && card.parentElement.closest('[data-vm-processed="true"]')) return;
      const searchableText = getCardSearchableText(card);
      // Ukrywamy czarną listę tylko na listach wyszukiwania / kategorii (nigdy jako główny widok produktu)
      if (!onProductPage) {
        const blockedMatch = matchBrandFromList(searchableText, blockedBrands);
        if (blockedMatch) {
          card.dataset.vmProcessed = 'true';
          const placeholder = document.createElement('div');
          placeholder.style.cssText = 'display: flex; align-items: center; justify-content: center; gap: 8px; padding: 10px 14px; margin: 6px 0; background: #fff5f5; border: 1px dashed #e53e3e; border-radius: 6px; cursor: pointer; user-select: none; font-family: Arial, sans-serif; font-size: 13px; color: #c53030; width: 100%; box-sizing: border-box;';
          placeholder.title = T.tooltipToggle;
          placeholder.innerHTML = `<span style="color: #e53e3e; font-size: 18px; font-weight: bold; line-height: 1;">✖</span> <span>${T.hiddenLabel(blockedMatch)}</span>`;
          const originalDisplay = getComputedStyle(card).display === 'none' ? '' : card.style.display;
          card.style.display = 'none';
          card.parentNode.insertBefore(placeholder, card);
          let isHidden = true;
          placeholder.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            isHidden = !isHidden;
            card.style.display = isHidden ? 'none' : originalDisplay;
            placeholder.innerHTML = isHidden
              ? `<span style="color: #e53e3e; font-size: 18px; font-weight: bold; line-height: 1;">✖</span> <span>${T.hiddenLabel(blockedMatch)}</span>`
              : `<span style="color: #e53e3e; font-size: 18px; font-weight: bold; line-height: 1;">✖</span> <span>${T.collapseLabel(blockedMatch)}</span>`;
          });
          return;
        }
      }
      const trustedMatch = matchBrandFromList(searchableText, trustedBrands);
      if (trustedMatch) {
        card.dataset.vmProcessed = 'true';
        card.style.border = '2px solid #2f855a';
        card.style.backgroundColor = '#f0fff4';
        card.style.borderRadius = '8px';
        card.style.position = 'relative';
        card.style.boxShadow = '0 2px 8px rgba(47, 133, 90, 0.12)';
        const badge = document.createElement('div');
        badge.style.cssText = 'position: absolute; top: 8px; right: 8px; z-index: 10; background: #2f855a; color: #ffffff; font-family: Arial, sans-serif; font-size: 11px; font-weight: bold; padding: 3px 8px; border-radius: 4px; letter-spacing: 0.4px; pointer-events: none; box-shadow: 0 1px 3px rgba(0,0,0,0.15);';
        badge.textContent = T.oemBadge(trustedMatch);
        card.appendChild(badge);
      }
    });
  }
  setTimeout(processCards, 800);
  let timer = null;
  const observer = new MutationObserver(() => {
    clearTimeout(timer);
    timer = setTimeout(processCards, 250);
  });
  observer.observe(document.body, { childList: true, subtree: true });
})();
