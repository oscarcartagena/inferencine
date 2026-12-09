const movies = window.INFERENCINE_MOVIES || [];

const THEMES = {
  "opt-ia": { label: "Inteligencia Artificial", badge: "badge-ia" },
  "opt-rv": { label: "Realidad Virtual", badge: "badge-rv" },
  "opt-bio": { label: "Biotecnología", badge: "badge-bio" },
  "opt-vig": { label: "Vigilancia y Control", badge: "badge-vig" },
  "opt-id": { label: "Identidad y Conciencia", badge: "badge-id" },
};

const DEBATE_GROUPS = [
  { key: "technology", title: "Impacto Tecnológico en la Psicología y la Filosofía", tone: "tone-blue", bar: "bar-blue" },
  { key: "governance", title: "Gobernanza y Política", tone: "tone-purple", bar: "bar-purple" },
  { key: "economy", title: "Economía y Sociedad del Futuro", tone: "tone-green", bar: "bar-green" },
  { key: "sociocultural", title: "Aspectos Socioculturales y la Condición Humana", tone: "tone-amber", bar: "bar-amber" },
];

const catalog = document.getElementById("catalog");
const modal = document.getElementById("modal");
const modalPoster = document.getElementById("modal-poster");
const modalBody = document.getElementById("modal-body");

document.getElementById("year").textContent = String(new Date().getFullYear());

function filmFallback(title) {
  const fallback = document.createElement("div");
  fallback.className = "poster-fallback";
  fallback.textContent = title;
  return fallback;
}

function posterMedia(movie, className) {
  const img = document.createElement("img");
  img.src = movie.posterUrl;
  img.alt = movie.title;
  if (className) img.className = className;
  img.addEventListener("error", () => {
    img.replaceWith(filmFallback(movie.title));
  });
  return img;
}

function renderCatalog() {
  const fragment = document.createDocumentFragment();
  movies.forEach((movie, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "poster";
    button.setAttribute("aria-label", movie.title);

    const frame = document.createElement("div");
    frame.className = "poster-frame";
    frame.append(posterMedia(movie));

    const shade = document.createElement("div");
    shade.className = "poster-shade";

    const caption = document.createElement("div");
    caption.className = "poster-caption";
    const title = document.createElement("strong");
    title.textContent = movie.title;
    const year = document.createElement("span");
    year.textContent = String(movie.year);
    caption.append(title, year);

    frame.append(shade, caption);
    button.append(frame);
    button.addEventListener("click", () => openMovie(index));
    fragment.append(button);
  });
  catalog.append(fragment);
}

function openMovie(index) {
  const movie = movies[index];
  const theme = THEMES[movie.theme] || { label: "Cine y futuro", badge: "badge-id" };

  modalPoster.replaceChildren(posterMedia(movie));

  modalBody.replaceChildren();

  const heading = document.createElement("div");
  const h3 = document.createElement("h3");
  h3.id = "modal-title";
  h3.textContent = movie.title;
  const meta = document.createElement("p");
  meta.className = "meta";
  meta.textContent = `${movie.director} • ${movie.year}`;
  heading.append(h3, meta);

  const badge = document.createElement("div");
  badge.className = `badge ${theme.badge}`;
  badge.textContent = theme.label;

  const synopsis = document.createElement("div");
  synopsis.className = "block";
  const synopsisTitle = document.createElement("h4");
  synopsisTitle.textContent = "Sinopsis";
  const synopsisText = document.createElement("p");
  synopsisText.textContent = movie.synopsis;
  synopsis.append(synopsisTitle, synopsisText);

  const debate = document.createElement("div");
  debate.className = "debate";
  const debateTitle = document.createElement("h4");
  debateTitle.textContent = "Temáticas Clave para el Debate";
  debate.append(debateTitle);

  DEBATE_GROUPS.forEach((group) => {
    const items = movie.themes[group.key] || [];
    if (!items.length) return;
    const block = document.createElement("div");
    block.className = "debate-group";
    const h5 = document.createElement("h5");
    h5.className = group.tone;
    h5.textContent = group.title;
    const list = document.createElement("ul");
    items.forEach((item) => {
      const li = document.createElement("li");
      li.className = group.bar;
      li.textContent = item;
      list.append(li);
    });
    block.append(h5, list);
    debate.append(block);
  });

  const close = document.createElement("button");
  close.type = "button";
  close.className = "close-modal";
  close.textContent = "Cerrar";
  close.addEventListener("click", closeMovie);

  modalBody.append(heading, badge, synopsis, debate, close);
  modal.hidden = false;
  modal.classList.add("open");
  document.body.style.overflow = "hidden";
  modalBody.scrollTop = 0;
  modal.querySelector("[role='dialog']").focus({ preventScroll: true });
}

function closeMovie() {
  modal.classList.remove("open");
  modal.hidden = true;
  document.body.style.overflow = "";
}

modal.addEventListener("click", (event) => {
  if (event.target === modal) closeMovie();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && modal.classList.contains("open")) closeMovie();
});

const navToggle = document.querySelector(".nav-toggle");
const navLinks = document.getElementById("nav-links");

navToggle.addEventListener("click", () => {
  const open = navLinks.classList.toggle("open");
  navToggle.setAttribute("aria-expanded", String(open));
  navToggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
});

navLinks.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    navLinks.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
  }
});

const chatToggle = document.querySelector(".chat-toggle");
const chatPanel = document.getElementById("chat-panel");
const chatClose = document.getElementById("chat-close");
const chatForm = document.getElementById("chat-form");
const chatInput = document.getElementById("chat-input");
const chatLog = document.getElementById("chat-log");
const chatEmpty = document.getElementById("chat-empty");
let chatBusy = false;

function setChat(open) {
  chatPanel.classList.toggle("open", open);
  chatToggle.setAttribute("aria-expanded", String(open));
  chatToggle.setAttribute("aria-label", open ? "Cerrar asistente" : "Abrir asistente");
  if (open) chatInput.focus();
}

chatToggle.addEventListener("click", () => setChat(!chatPanel.classList.contains("open")));
chatClose.addEventListener("click", () => setChat(false));

function addBubble(role, text) {
  chatEmpty.hidden = true;
  const bubble = document.createElement("div");
  bubble.className = `bubble ${role}`;
  bubble.textContent = text;
  chatLog.append(bubble);
  chatLog.scrollTop = chatLog.scrollHeight;
  return bubble;
}

function showTyping() {
  const row = document.createElement("div");
  row.className = "typing";
  row.innerHTML = "<i></i><i></i><i></i>";
  chatLog.append(row);
  chatLog.scrollTop = chatLog.scrollHeight;
  return row;
}

function normalize(value) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function movieName(movie) {
  return movie.title.replace(/\s*\(\d{4}\)\s*$/, "");
}

function findMovies(query) {
  const text = normalize(query);
  return movies.filter((movie) => {
    const name = normalize(movieName(movie));
    if (name.length <= 4) {
      const pattern = new RegExp(`(^|[^a-z0-9])${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^a-z0-9]|$)`);
      return pattern.test(text);
    }
    return text.includes(name);
  });
}

function themeMatches(query) {
  const text = normalize(query);
  const pairs = [
    ["opt-ia", ["inteligencia artificial", "ia", "algoritmo"]],
    ["opt-rv", ["realidad virtual", "simulacion", "metaverso"]],
    ["opt-bio", ["biotecnologia", "genetica", "eugenesia"]],
    ["opt-vig", ["vigilancia", "control", "privacidad", "precrimen"]],
    ["opt-id", ["identidad", "conciencia", "memoria"]],
  ];
  return pairs.filter(([, words]) => words.some((word) => text.includes(word))).map(([id]) => id);
}

function describeMovie(movie) {
  const theme = THEMES[movie.theme]?.label || "Cine y futuro";
  const prompts = DEBATE_GROUPS.flatMap((group) => movie.themes[group.key] || []).slice(0, 3);
  const lines = [
    `${movie.title}`,
    `${movie.director} · ${movie.year} · ${theme}`,
    "",
    movie.synopsis,
  ];
  if (prompts.length) {
    lines.push("", "Preguntas para el debate:");
    prompts.forEach((prompt) => lines.push(`• ${prompt}`));
  }
  return lines.join("\n");
}

function replyTo(message) {
  const text = normalize(message);
  const hits = findMovies(message);

  if (hits.length === 1) return describeMovie(hits[0]);
  if (hits.length > 1) {
    return `En la programación aparecen varias coincidencias:\n\n${hits
      .map((movie) => `• ${movie.title} — ${movie.director}`)
      .join("\n")}\n\nDime cuál quieres abrir y te cuento la sinopsis y las preguntas de debate.`;
  }

  if (/(instagram|tiktok|redes|donde|seguir|cuenta)/.test(text)) {
    return "Inferencine se publica solo en Instagram y TikTok, con el nombre inferencine en las dos plataformas.\n\nEn Instagram va la película de la semana: instagram.com/inferencine\nEn TikTok va el video-debate diario: tiktok.com/@inferencine";
  }

  if (/(frecuencia|semanal|diario|cadencia|cuando|ritmo)/.test(text)) {
    return "La cadencia del ciclo es una película semanal y un video-debate diario. La película ordena la conversación de la semana; el video de TikTok la retoma cada día.";
  }

  if (/(que es|objetivo|inferencine|proyecto|ciclo)/.test(text)) {
    return "Inferencine es una serie de cine-fórums. Usa el cine como disparador para conversar sobre las proyecciones futuras de la sociedad: dimensiones sociales, psicológicas, tecnológicas, políticas y económicas.\n\nEl objetivo es un intercambio riguroso entre actores relevantes para Chile y Latinoamérica. Hoy el ciclo vive en Instagram y TikTok como inferencine.";
  }

  const themes = themeMatches(message);
  if (themes.length) {
    const lines = ["Estas películas abren esa conversación:", ""];
    themes.forEach((themeId) => {
      const label = THEMES[themeId].label;
      const list = movies.filter((movie) => movie.theme === themeId).map((movie) => movie.title);
      lines.push(`${label}: ${list.join(", ")}`);
    });
    return lines.join("\n");
  }

  if (/(programacion|peliculas|cartelera|lista|films)/.test(text)) {
    return `La programación reúne 22 películas:\n\n${movies.map((movie) => `• ${movie.title}`).join("\n")}\n\nPuedes preguntarme por cualquiera para ver sinopsis y ejes de debate.`;
  }

  if (/(hola|buenas|hello)/.test(text)) {
    return "Hola. Puedo contarte qué es Inferencine, dónde seguirlo y qué discute cada película de la programación. ¿Por cuál empezamos?";
  }

  return "Puedo ayudarte con tres cosas: qué es el ciclo, dónde seguirlo (Instagram y TikTok, inferencine) y qué discute cada una de las 22 películas. Prueba con un título, por ejemplo Ex Machina, Gattaca o The Matrix.";
}

chatForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const message = chatInput.value.trim();
  if (!message || chatBusy) return;
  chatBusy = true;
  chatInput.value = "";
  addBubble("user", message);
  const typing = showTyping();
  const answer = replyTo(message);
  await new Promise((resolve) => setTimeout(resolve, 450));
  typing.remove();
  addBubble("assistant", answer);
  chatBusy = false;
  chatInput.focus();
});

renderCatalog();
