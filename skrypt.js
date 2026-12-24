// Po kliknięciu karty pobieramy tekst i zdjęcie z index.html.
const karty = document.querySelectorAll("article");
const okno = document.querySelector("dialog");

function pokazGatunek(karta) {
  const obraz = karta.querySelector("img");
  okno.querySelector("img").src = obraz.src;
  okno.querySelector("img").alt = obraz.alt;
  okno.querySelector("h2").textContent = karta.querySelector("h3").textContent;
  okno.querySelector("i").textContent = karta.querySelector("i").textContent;
  okno.querySelector("p").textContent = karta.querySelector("p").textContent;
  okno.showModal();
}

for (const karta of karty) {
  karta.querySelector("button").onclick = () => pokazGatunek(karta);
}
document.querySelector("#okladka").onclick = () => {
  okno.querySelector("img").src = "zdjecia/pekin.jpg";
  okno.querySelector("img").alt = "Kaczka pekińska";
  okno.querySelector("h2").textContent = "Kaczka pekińska";
  okno.querySelector("i").textContent = "Anas platyrhynchos domesticus";
  okno.querySelector("p").textContent =
    "Kaczka pekińska to rasa kaczki domowej pochodząca z Chin. Charakteryzuje się białym upierzeniem, masywną budową ciała i żółtopomarańczowym dziobem.";
  okno.showModal();
};
document.querySelector("#zamknij").onclick = () => okno.close();
okno.onclick = (zdarzenie) => {
  if (zdarzenie.target === okno) okno.close();
};

// Wyszukiwarka rozpoznaje też nazwy bez polskich znaków.
function uprosc(tekst) {
  return tekst.toLowerCase().replaceAll("ł", "l").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

const pole = document.querySelector("#szukaj");
pole.oninput = () => {
  let wyniki = 0;
  for (const karta of karty) {
    const nazwy = karta.querySelector("h3").textContent + " " + karta.querySelector("i").textContent;
    karta.hidden = !uprosc(nazwy).includes(uprosc(pole.value.trim()));
    if (!karta.hidden) wyniki++;
  }
  document.querySelector("#brak").hidden = wyniki > 0;
};

// Menu na telefonie.
const menu = document.querySelector("#menu");
menu.onclick = () => {
  const otwarte = menu.getAttribute("aria-expanded") === "true";
  menu.setAttribute("aria-expanded", String(!otwarte));
};
document.querySelector("nav").addEventListener("click", (zdarzenie) => {
  if (zdarzenie.target.closest("a")) menu.setAttribute("aria-expanded", "false");
});
document.addEventListener("keydown", (zdarzenie) => {
  if (zdarzenie.key === "Escape") menu.setAttribute("aria-expanded", "false");
});
