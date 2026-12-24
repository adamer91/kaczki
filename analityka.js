/*
 * Świat kaczek | Google Analytics 4
 * Obok index.html umieść ten plik, a w <head> dodaj tylko raz:
 * <script defer src="./analityka.js"></script>
 * Nie dodawaj osobnego kodu GTM ani gtag.js w HTML.
 */
(() => {
  "use strict";
  const ID = "G-31K2PZ3G51";
  const KLUCZ = "kaczki:statystyki:v1";
  const DNI = 180;
  const CZAS = DNI * 86400;
  const SCIEZKA = "/kaczki/";
  const BLOKADA = "ga-disable-" + ID;
  const witryna = location.origin === "https://adamer91.github.io" &&
    location.pathname.startsWith(SCIEZKA);
  if (document.getElementById("kaczki-zgoda")) return;

  // Zapamiętujemy wyłącznie decyzję i jej termin, także w przypadku odmowy.
  function odczytaj() {
    try {
      const zapis = JSON.parse(localStorage.getItem(KLUCZ));
      if (zapis && zapis.do > Date.now() && typeof zapis.zgoda === "boolean") return zapis;
    } catch { /* Zablokowana pamięć przeglądarki. */ }
    return null;
  }

  let decyzja = odczytaj();
  let wlaczone = false;
  let termin;
  let powrot;
  const stopka = document.querySelector("footer .kontener") ||
    document.querySelector("footer") || document.body;

  // Baner korzysta tylko z zasobów lokalnych.
  const styl = document.createElement("style");
  styl.textContent = `
    #kaczki-zgoda {position:fixed; z-index:9999; bottom:14px; left:50%;
      transform:translateX(-50%); width:min(94vw,780px); box-sizing:border-box;
      max-height:80vh; overflow:auto; background:#fffef8; color:#15362b;
      border:1px solid #b7c8bd; border-radius:18px; padding:20px 24px;
      box-shadow:0 6px 45px #06191049; font:16px/1.45 Arial,sans-serif}
    #kaczki-zgoda[hidden] {display:none!important}
    #kaczki-zgoda strong {font:600 1.24rem Georgia,serif}
    #kaczki-zgoda p {font:inherit; margin:9px 0; max-width:none}
    #kaczki-zgoda a {color:#18553b; text-decoration:underline}
    #kaczki-zgoda div {display:flex; gap:10px; flex-wrap:wrap; margin-top:14px}
    #kaczki-zgoda button {flex:1 1 190px; padding:11px 16px; border-radius:32px;
      font:600 16px/1.3 Arial,sans-serif; background:#15362b; color:white;
      border:1px solid #15362b; cursor:pointer}
    #kaczki-zgoda button:hover {background:#28563f}
    #kaczki-opcje {display:block; color:inherit; text-decoration:underline;
      text-underline-offset:4px; font-size:1rem; padding:10px 0; cursor:pointer}
    #kaczki-zgoda button:focus-visible, #kaczki-opcje:focus-visible {
      outline:3px solid #de9323; outline-offset:3px}
    @media(max-width:540px){#kaczki-zgoda {padding:16px; bottom:10px}}
  `;
  document.head.append(styl);
  const panel = document.createElement("aside");
  panel.id = "kaczki-zgoda";
  panel.hidden = true;
  panel.setAttribute("aria-labelledby", "kaczki-tytul");
  panel.innerHTML = `
    <strong id="kaczki-tytul">Czy zgadzasz się na statystyki odwiedzin?</strong>
    <p>Za Twoją zgodą użyję Google Analytics 4 i analitycznych plików cookie,
    żeby mierzyć odwiedziny, źródła ruchu i otwarcia kart kaczek. Google otrzyma
    m.in. dane o urządzeniu i aktywności na stronie. Nie korzystam z nich do reklam.</p>
    <p>Możesz odmówić i nadal korzystać z całego atlasu. Wybór zapamiętam na tym
    urządzeniu na 180 dni. W każdej chwili możesz go zmienić w stopce.
    <a href="https://policies.google.com/technologies/partner-sites?hl=pl"
    target="_blank" rel="noopener noreferrer">Jak Google przetwarza dane</a></p>
    <div><button type="button" id="kaczki-nie">Odmawiam</button>
    <button type="button" id="kaczki-tak">Zgadzam się</button></div>`;
  document.body.append(panel);
  const opcje = document.createElement("button");
  opcje.type = "button";
  opcje.id = "kaczki-opcje";
  opcje.setAttribute("aria-controls", panel.id);
  stopka.append(opcje);
  const nie = panel.querySelector("#kaczki-nie");
  const tak = panel.querySelector("#kaczki-tak");

  function pokaz(widoczny) {
    panel.hidden = !widoczny;
    opcje.setAttribute("aria-expanded", String(widoczny));
    opcje.textContent = "Ustawienia prywatności" +
      (decyzja ? (decyzja.zgoda ? " · zgoda na statystyki" : " · odmowa statystyk") : "");
  }
  opcje.onclick = () => {
    powrot = true;
    pokaz(true);
    nie.focus();
  };
  panel.addEventListener("keydown", e => {
    if (e.key === "Escape" && decyzja) {
      pokaz(false);
      opcje.focus();
    }
  });

  // Własny prefiks i ścieżka rozdzielają cookies atlasu od innych projektów.
  function usunCookies() {
    if (!witryna) return;
    try {
      for (const para of document.cookie.split(";")) {
        const nazwa = para.trim().split("=")[0];
        if (!/^kaczki_+ga(?:_|$)/.test(nazwa)) continue;
        for (const domena of ["", "; Domain=" + location.hostname]) {
          document.cookie = nazwa + "=; Max-Age=0; Path=" + SCIEZKA + domena + "; Secure; SameSite=Lax";
        }
      }
    } catch { /* Przeglądarka może całkowicie blokować cookies. */ }
  }

  function gtag() { window.dataLayer.push(arguments); }

  function uruchom() {
    if (!witryna || wlaczone || !decyzja?.zgoda) return;
    if (document.querySelector('script[src*="googletagmanager.com/gt"]')) {
      console.warn("Atlas: wykryto drugi tag Google. Zostaw tylko analityka.js.");
      return;
    }
    wlaczone = true;
    window[BLOKADA] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = gtag;
    gtag("consent", "default", {
      analytics_storage: "granted", ad_storage: "denied",
      ad_user_data: "denied", ad_personalization: "denied"
    });
    gtag("js", new Date());
    gtag("config", ID, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_domain: "none", cookie_path: SCIEZKA, cookie_prefix: "kaczki",
      cookie_expires: CZAS, cookie_update: false, cookie_flags: "SameSite=Lax;Secure",
      page_location: location.origin + location.pathname
    });
    const tag = document.createElement("script");
    tag.async = true;
    tag.src = "https://www.googletagmanager.com/gtag/js?id=" + ID;
    tag.onerror = () => console.warn("Atlas: przeglądarka nie pobrała tagu GA4.");
    document.head.append(tag);
  }

  function zastosuj(zapis) {
    decyzja = zapis;
    pokaz(!decyzja);
    clearTimeout(termin);
    if (decyzja) {
      // Długie terminy sprawdzamy w odstępach najwyżej jednej doby.
      const sprawdz = () => {
        const pozostalo = decyzja.do - Date.now();
        if (pozostalo <= 0) zastosuj(null);
        else termin = setTimeout(sprawdz, Math.min(pozostalo, 86400000));
      };
      sprawdz();
    }
    if (decyzja?.zgoda) {
      uruchom();
    } else {
      window[BLOKADA] = true;
      usunCookies();
      if (wlaczone) {
        wlaczone = false;
        // Usuń załadowany wcześniej tag wraz z jego nasłuchiwaniem zdarzeń.
        location.reload();
      }
    }
  }

  function wybierz(zgoda) {
    const zapis = { zgoda, do: Date.now() + CZAS * 1000 };
    try { localStorage.setItem(KLUCZ, JSON.stringify(zapis)); }
    catch {
      try { localStorage.removeItem(KLUCZ); } catch { /* tylko bieżąca karta */ }
    }
    zastosuj(zapis);
    if (powrot) opcje.focus();
  }
  nie.onclick = () => wybierz(false);
  tak.onclick = () => wybierz(true);
  window.addEventListener("storage", e => {
    if (e.key === KLUCZ || e.key === null) zastosuj(odczytaj());
  });
  window.addEventListener("pageshow", e => {
    if (e.persisted) zastosuj(odczytaj());
  });

  // Jedno kliknięcie = jedno zdarzenie. Nie zapisujemy tekstu wpisanego w wyszukiwarkę.
  document.addEventListener("click", e => {
    if (!wlaczone || !decyzja?.zgoda || Date.now() >= decyzja.do) return;
    const przycisk = e.target.closest?.("#okladka, #gatunki article h3 button");
    if (!przycisk) return;
    const baner = przycisk.id === "okladka";
    const nazwa = baner ? "Kaczka pekińska" : przycisk.textContent.trim();
    gtag("event", "otwarcie_karty", {
      send_to: ID, nazwa_kaczki: nazwa.slice(0, 90), miejsce: baner ? "baner" : "atlas"
    });
  });
  zastosuj(decyzja);
})();
