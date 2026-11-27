const input = document.querySelector("#ideaInput");
const nameInput = document.querySelector("#projectName");
const buildButton = document.querySelector("#buildBrief");
const exampleButton = document.querySelector("#loadExample");
// un caso distinto al del textarea inicial: el boton tiene que cargar algo nuevo, no lo que ya esta escrito
const example = "I want a small tool for freelancers to track invoices and remind clients when a payment is late. It should show what is paid, what is pending, and send a polite reminder by email. Keep it simple and cheap to run.";
let uiLang = "en";

const uiCopy = {
  en: {
    brand: "BriefSmith",
    briefNav: "Brief",
    exportNav: "Export",
    eyebrow: "Project brief planner",
    headline: "Turn a messy idea into a buildable project brief.",
    lede: "BriefSmith drafts a brief from rough notes using keyword matching: audience, problem, AI angle, MVP scope, risks and next steps. It is built for students, builders, and portfolio projects that need clarity fast.",
    completeness: "Completeness",
    completenessFull: "All sections have content.",
    completenessMissing: "Missing: ",
    roughIdea: "Rough Idea",
    loadExample: "Load Example",
    buildBrief: "Build Brief",
    promise: "Promise",
    audience: "Audience",
    aiAngle: "AI Angle",
    mvpScope: "MVP Scope",
    risks: "Risks"
  },
  es: {
    brand: "BriefSmith",
    briefNav: "Brief",
    exportNav: "Exportar",
    eyebrow: "Planeador de briefs",
    headline: "Convierte una idea caotica en un brief construible.",
    lede: "BriefSmith arma un brief desde notas sueltas con clasificacion por palabras clave: audiencia, problema, angulo de IA, MVP, riesgos y siguientes pasos. Esta pensado para estudiantes, builders y proyectos de portfolio.",
    completeness: "Completitud",
    completenessFull: "Todas las secciones tienen contenido.",
    completenessMissing: "Faltan: ",
    roughIdea: "Idea cruda",
    loadExample: "Cargar ejemplo",
    buildBrief: "Crear brief",
    promise: "Promesa",
    audience: "Audiencia",
    aiAngle: "Angulo IA",
    mvpScope: "Alcance MVP",
    risks: "Riesgos"
  }
};

function applyUiLanguage(nextLang) {
  uiLang = nextLang;
  document.documentElement.lang = uiLang;
  const toggle = document.querySelector(".language-switch");
  if (toggle) toggle.setAttribute("aria-pressed", String(uiLang === "es"));
  document.querySelectorAll("[data-i18n]").forEach(node => {
    const value = uiCopy[uiLang][node.dataset.i18n];
    if (value) node.textContent = value;
  });
  render();
}

function render() {
  const brief = window.BriefSmith.buildBrief(input.value, nameInput ? nameInput.value : "");
  const text = window.BriefSmith.formatBrief(brief);

  document.querySelector("#completeness").textContent = `${brief.completeness.filled}/${brief.completeness.total}`;
  document.querySelector("#completenessText").textContent = brief.completeness.empty.length
    ? uiCopy[uiLang].completenessMissing + brief.completeness.empty.join(", ")
    : uiCopy[uiLang].completenessFull;
  document.querySelector("#briefTitle").textContent = brief.title;
  document.querySelector("#lensTag").textContent = brief.lens;
  document.querySelector("#promise").textContent = brief.promise;
  document.querySelector("#audience").textContent = brief.audience;
  document.querySelector("#aiAngle").textContent = brief.aiAngle;
  renderList("#mvp", brief.mvpScope);
  renderList("#risks", brief.risks);
  document.querySelector("#textOutput").textContent = text;
}

function renderList(selector, items) {
  const target = document.querySelector(selector);
  target.innerHTML = "";
  items.forEach(item => {
    const li = document.createElement("li");
    li.textContent = item;
    target.appendChild(li);
  });
}

buildButton.addEventListener("click", render);
exampleButton.addEventListener("click", () => {
  input.value = example;
  render();
});
nameInput?.addEventListener("input", render);

document.querySelector(".language-switch")?.addEventListener("click", () => {
  applyUiLanguage(uiLang === "en" ? "es" : "en");
});

const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) entry.target.classList.add("is-visible");
  });
}, { threshold: 0.16 });

document.querySelectorAll("[data-reveal]").forEach(node => revealObserver.observe(node));
applyUiLanguage(uiLang);
render();
