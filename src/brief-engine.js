(function (root) {
  // clasificacion por palabras clave, en ingles y español: no hay ningun modelo detras, solo listas
  const lenses = [
    { id: "learning", label: "Learning", words: ["student", "study", "homework", "exam", "learn", "school", "course", "estudiante", "estudiar", "tarea", "examen", "aprender", "escuela", "curso", "clase", "apuntes"], audience: "students and self-learners" },
    { id: "productivity", label: "Productivity", words: ["task", "plan", "priority", "schedule", "focus", "work", "organize", "tareas", "planificar", "prioridad", "agenda", "concentrar", "pendientes", "organizar"], audience: "busy people managing daily work" },
    { id: "health", label: "Wellbeing", words: ["health", "sleep", "mood", "stress", "gym", "habit", "water", "salud", "dormir", "sueño", "ánimo", "estrés", "gimnasio", "hábito", "agua", "comer", "caminar"], audience: "people building healthier routines" },
    { id: "career", label: "Career", words: ["resume", "job", "interview", "portfolio", "career", "client", "freelance", "currículum", "empleo", "entrevista", "portafolio", "carrera", "cliente", "freelance"], audience: "job seekers and early-career builders" },
    { id: "creative", label: "Creative", words: ["design", "content", "write", "video", "music", "brand", "story", "diseño", "contenido", "escribir", "música", "marca", "historia"], audience: "creators and small teams" }
  ];

  const genericRisk = "Keep the first version small enough to finish and test.";

  // armar el brief es lo unico que hace el archivo: el resto son plantillas con huecos
  function buildBrief(text, name) {
    const input = String(text || "").trim();
    const sentences = splitSentences(input);
    const lens = detectLens(input);
    const picks = pickFeatures(input);
    const features = findFeatures(input, lens, picks);
    const risks = findRisks(input);
    const title = makeTitle(input, lens, name);
    const audience = detectAudience(input, lens);
    const promise = makePromise(title, audience.text, lens);
    const aiMentioned = /\bai\b|inteligencia artificial/i.test(input);
    const completeness = scoreCompleteness({ input, sentences, audience, picks, risks, aiMentioned });

    return {
      title,
      lens: lens.label,
      audience: audience.text,
      promise,
      problem: sentences[0] || `People need a simpler way to handle ${lens.label.toLowerCase()} decisions.`,
      coreFlow: buildFlow(features),
      features,
      aiAngle: buildAiAngle(input, lens),
      mvpScope: buildMvpScope(features),
      risks,
      nextSteps: buildNextSteps(features),
      completeness,
      text: ""
    };
  }

  function splitSentences(text) {
    return String(text || "")
      .replace(/\s+/g, " ")
      .split(/(?<=[.!?])\s+|\n+/)
      .map(item => item.trim())
      .filter(Boolean);
  }

  function detectLens(text) {
    const value = text.toLowerCase();
    let best = lenses[0];
    let score = -1;
    lenses.forEach(lens => {
      const hits = lens.words.reduce((sum, word) => sum + (value.includes(word) ? 1 : 0), 0);
      if (hits > score) {
        best = lens;
        score = hits;
      }
    });
    return best;
  }

  function pickFeatures(text) {
    const value = text.toLowerCase();
    return [
      value.includes("paste") || value.includes("pegar") || value.includes("input") ? "Paste a messy idea or task list" : null,
      value.includes("priority") || value.includes("prioridad") || value.includes("first") || value.includes("primero") ? "Rank what matters first" : null,
      value.includes("mobile") || value.includes("phone") || value.includes("móvil") || value.includes("teléfono") ? "Mobile-friendly experience" : null,
      value.includes("simple") || value.includes("friendly") || value.includes("sencillo") || value.includes("fácil") ? "Low-friction interface" : null,
      value.includes("export") || value.includes("share") || value.includes("exportar") || value.includes("compartir") ? "Exportable summary" : null
    ].filter(Boolean);
  }

  function findFeatures(text, lens, picks) {
    const defaults = {
      Learning: ["Capture study pressure", "Suggest a first focus block", "Explain the plan in plain language"],
      Productivity: ["Capture messy tasks", "Group work by urgency", "Create a realistic next-action list"],
      Wellbeing: ["Track routine signals", "Spot risky patterns", "Suggest gentle habit changes"],
      Career: ["Clarify the user goal", "Turn progress into portfolio evidence", "Suggest next applications"],
      Creative: ["Shape rough concepts", "Choose a visual direction", "Create a publishable brief"]
    }[lens.label];

    return [...new Set([...picks, ...defaults])].slice(0, 6);
  }

  function findRisks(text) {
    const value = text.toLowerCase();
    const risks = [];
    if (/\bai\b|inteligencia artificial/i.test(value)) risks.push("Avoid presenting AI suggestions as facts without user review.");
    if (value.includes("student") || value.includes("estudiante") || value.includes("exam") || value.includes("examen")) risks.push("Keep guidance supportive instead of adding pressure.");
    if (value.includes("health") || value.includes("salud") || value.includes("mood") || value.includes("ánimo")) risks.push("Do not replace professional advice.");
    if (!risks.length) risks.push(genericRisk);
    return risks;
  }

  // el nombre lo pone el usuario; si no, se arma con las 2-3 palabras mas relevantes del texto, nunca con la primera que pase el filtro
  function makeTitle(text, lens, name) {
    const given = String(name || "").trim().replace(/\s+/g, " ");
    if (given) return given.slice(0, 60);
    const stopwords = ["with", "that", "they", "have", "want", "build", "simple", "maybe", "para", "con", "este", "esta", "quiero", "hacer", "tener", "algo", "sobre", "como", "cuando", "donde", "porque"];
    const words = String(text || "")
      .toLowerCase()
      .replace(/[^\p{L}0-9\s]/gu, "")
      .split(/\s+/)
      .filter(word => word.length > 3 && !stopwords.includes(word));
    const seen = new Map();
    words.forEach((word, index) => {
      const base = singularize(word);
      const lensHit = lens.words.includes(base) || lens.words.some(keyword => keyword.length > 3 && base.startsWith(keyword));
      const repeats = words.filter(other => other === word).length;
      if (!seen.has(base)) seen.set(base, { word: base, score: (lensHit ? 2 : 0) + repeats, first: index });
    });
    const top = [...seen.values()].sort((a, b) => b.score - a.score || a.first - b.first).slice(0, 3);
    if (!top.length) return `${lens.label} Brief`;
    return top.map(item => capitalize(item.word)).join(" ");
  }

  function singularize(value) {
    if (value.endsWith("ies")) return `${value.slice(0, -3)}y`;
    if (value.endsWith("s") && value.length > 4 && !value.endsWith("ss")) return value.slice(0, -1);
    return value;
  }

  function detectAudience(text, lens) {
    const value = text.toLowerCase();
    if (value.includes("student") || value.includes("estudiante")) return { text: "students who feel overloaded", specific: true };
    if (value.includes("client") || value.includes("cliente")) return { text: "freelancers working with clients", specific: true };
    if (value.includes("team") || value.includes("equipo")) return { text: "small teams moving quickly", specific: true };
    return { text: lens.audience, specific: false };
  }

  function makePromise(title, audience, lens) {
    return `${title} helps ${audience} turn messy ${lens.label.toLowerCase()} input into a clear first plan.`;
  }

  function buildFlow(features) {
    return [
      "Write or paste the rough idea.",
      "Let the tool extract audience, problem, features, risks, and next steps.",
      "Review the brief, edit it, then use it as the build plan."
    ].concat(features.length ? [`Start with: ${features[0]}.`] : []);
  }

  function buildAiAngle(text, lens) {
    const value = text.toLowerCase();
    if (/\bai\b|inteligencia artificial/i.test(value)) return `Use AI as a decision-support layer for ${lens.label.toLowerCase()}, while keeping the user in control.`;
    return `The current version matches keywords to pick a lens and fill the sections, and can later connect to an AI model for richer ${lens.label.toLowerCase()} recommendations.`;
  }

  function buildMvpScope(features) {
    return features.slice(0, 3).map((feature, index) => `${index + 1}. ${feature}`);
  }

  function buildNextSteps(features) {
    return [
      "Build the smallest usable web screen.",
      `Test with 3 example inputs, especially: ${features[0] || "a messy real-world note"}.`,
      "Add export/share only after the brief quality feels useful."
    ];
  }

  // no es un puntaje de calidad: solo cuenta que secciones tienen contenido sacado del texto y cuales quedaron con lo generico
  function scoreCompleteness({ input, sentences, audience, picks, risks, aiMentioned }) {
    const sections = [
      { label: "Problem", filled: sentences.length > 0 },
      { label: "Audience", filled: audience.specific },
      { label: "Features", filled: picks.length > 0 },
      { label: "AI angle", filled: aiMentioned },
      { label: "Risks", filled: risks.some(risk => risk !== genericRisk) },
      { label: "MVP scope", filled: picks.length > 0 }
    ];
    return {
      filled: sections.filter(section => section.filled).length,
      total: sections.length,
      empty: sections.filter(section => !section.filled).map(section => section.label)
    };
  }

  function formatBrief(brief) {
    const lines = [
      brief.title,
      "",
      `Completeness: ${brief.completeness.filled}/${brief.completeness.total} sections with content`,
      ...(brief.completeness.empty.length ? [`Missing: ${brief.completeness.empty.join(", ")}`] : []),
      `Lens: ${brief.lens}`,
      `Audience: ${brief.audience}`,
      "",
      "Promise",
      brief.promise,
      "",
      "Problem",
      brief.problem,
      "",
      "Core Flow",
      ...brief.coreFlow.map(item => `- ${item}`),
      "",
      "Features",
      ...brief.features.map(item => `- ${item}`),
      "",
      "AI Angle",
      brief.aiAngle,
      "",
      "MVP Scope",
      ...brief.mvpScope,
      "",
      "Risks",
      ...brief.risks.map(item => `- ${item}`),
      "",
      "Next Steps",
      ...brief.nextSteps.map(item => `- ${item}`)
    ];
    return lines.join("\n");
  }

  function capitalize(value) {
    return value ? value.charAt(0).toUpperCase() + value.slice(1) : value;
  }

  const api = { buildBrief, formatBrief };
  root.BriefSmith = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : window);
