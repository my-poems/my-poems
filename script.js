const $ = id => document.getElementById(id);
$("year").textContent = new Date().getFullYear();

const sidebar = $("sidebar");
const overlay = $("overlay");
const openNav  = () => document.body.classList.add("nav-open");
const closeNav = () => document.body.classList.remove("nav-open");
$("burger").onclick = openNav;
$("close").onclick  = closeNav;
overlay.onclick     = closeNav;
document.addEventListener("keydown", e => e.key === "Escape" && closeNav());

const content = $("content");
const menu    = $("menu");

function setActive(btn) {
  sidebar.querySelectorAll("button").forEach(b => b.classList.remove("active"));
  btn?.classList.add("active");
}

const rain = $("rain");
let words = [];
let rainTimer = null;

function extractWords(text) {
  const stop = new Set([
    "и","в","во","не","что","он","на","я","с","со","как","а","то","все",
    "она","так","его","но","да","ты","к","у","же","вы","за","бы","по",
    "только","ее","мне","было","вот","от","меня","еще","нет","о","из",
    "ему","теперь","когда","даже","ну","вдруг","ли","если","уже","или",
    "ни","быть","был","него","до","вас","нибудь","опять","уж","вам",
    "ведь","там","потом","себя","ничего","ей","может","они","тут","где",
    "есть","надо","ней","для","мы","тебя","их","чем","была","сам",
    "чтоб","без","будто","чего","раз","тоже","себе","под","будет","ж",
    "тогда","кто","этот","того","потому","этого","какой","совсем","ним",
    "здесь","этом","один","почти","мой","тем","чтобы","нее","сейчас",
    "были","куда","зачем","всех","никогда","можно","при","наконец","два",
    "об","другой","хоть","после","над","больше","тот","через","эти","нас",
    "про","всего","них","какая","много","разве","три","эту","моя","впрочем",
    "хорошо","свою","этой","перед","иногда","лучше","чуть","том","нельзя",
    "такой","им","более","всегда","конечно","всю","между","это"
  ]);
  return text
    .toLowerCase()
    .replace(/[^\p{L}\s-]/gu, " ")
    .split(/\s+/)
    .filter(w => w.length >= 4 && !stop.has(w));
}

function setWords(text) {
  words = extractWords(text);
  words = [...new Set(words)];
  restartRain();
}

function spawnWord() {
  if (!words.length) return;
  const el = document.createElement("span");
  el.textContent = words[Math.random() * words.length | 0];
  el.style.left = Math.random() * 100 + "%";
  el.style.top = 5 + Math.random() * 90 + "%";
  el.style.setProperty("--size", (24 + Math.random() * 22) + "px");
  el.style.setProperty("--dur", (4 + Math.random() * 4) + "s");
  rain.appendChild(el);
  setTimeout(() => el.remove(), 8000);
}

function restartRain() {
  rain.innerHTML = "";
  if (rainTimer) clearInterval(rainTimer);
  if (!words.length) return;
  for (let i = 0; i < 12; i++) spawnWord();
  rainTimer = setInterval(spawnWord, 450);
}

// ---------- страницы ----------
async function showAbout(btn) {
  setActive(btn);
  content.textContent = "…";
  try {
    const res = await fetch("about.txt");
    if (!res.ok) throw new Error(res.status);
    content.textContent = await res.text();
  } catch {
    content.textContent = "Не удалось загрузить страницу «Обо мне».";
  }
  // words = [];
  // restartRain();
  // closeNav();
}

async function showPoem(file, btn) {
  setActive(btn);
  content.textContent = "…";
  try {
    const res = await fetch(file);
    if (!res.ok) throw new Error(res.status);
    const text = await res.text();
    content.textContent = text;
    setWords(text);
  } catch {
    content.textContent = "Не удалось загрузить стихотворение.";
    words = [];
    restartRain();
  }
  closeNav();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelector('[data-page="about"]').onclick = e => showAbout(e.currentTarget);

(async () => {
  let poems = [];
  try {
    const res = await fetch("poems/index.json");
    if (res.ok) poems = await res.json();
  } catch {}

  if (!poems.length) {
    content.textContent = "Нет стихов в poems/index.json";
    return;
  }

  poems.forEach((p, i) => {
    const btn = document.createElement("button");
    btn.textContent = p.title;
    btn.onclick = () => showPoem(p.file, btn);
    menu.appendChild(btn);
    if (i === 0) showPoem(p.file, btn);
  });
})();
