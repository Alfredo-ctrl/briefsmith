const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { buildBrief, formatBrief } = require("../src/brief-engine");

const studentIdea = "I want to build an app for students who are overwhelmed with homework and exams. They paste everything they have to do, and it helps them decide what to work on first. It should be simple, friendly, maybe use AI later, and work on mobile.";
const freelanceIdea = fs.readFileSync(path.join(__dirname, "..", "examples", "idea.txt"), "utf8");

describe("makeTitle (via buildBrief)", () => {
  it("uses the name the user typed", () => {
    assert.equal(buildBrief(studentIdea, "Mi app de tareas").title, "Mi app de tareas");
  });

  it("derives a draft title from the most relevant words, never XxxPilot", () => {
    const title = buildBrief(studentIdea).title;
    assert.ok(!title.includes("Pilot"), title);
    assert.ok(title.split(" ").length >= 2 && title.split(" ").length <= 3, title);
  });
});

describe("completeness", () => {
  it("the student idea fills all 6 sections", () => {
    const { completeness } = buildBrief(studentIdea);
    assert.deepEqual(completeness, { filled: 6, total: 6, empty: [] });
  });

  it("the freelance example is missing the AI angle and specific risks", () => {
    const { completeness } = buildBrief(freelanceIdea);
    assert.equal(completeness.filled, 4);
    assert.deepEqual(completeness.empty, ["AI angle", "Risks"]);
  });

  it("a two-word idea only fills the problem", () => {
    const { completeness } = buildBrief("app idea");
    assert.equal(completeness.filled, 1);
    assert.ok(completeness.empty.includes("Audience"));
  });

  it("formatBrief shows completeness, not a score", () => {
    const text = formatBrief(buildBrief(studentIdea));
    assert.match(text, /Completeness: 6\/6 sections with content/);
    assert.ok(!text.includes("Score:"));
  });
});

describe("lens detection", () => {
  it("classifies a Spanish idea as Learning", () => {
    assert.equal(buildBrief("Quiero una app para estudiantes con mucha tarea y exámenes").lens, "Learning");
  });
});

describe("risks", () => {
  it("no risk talks about the tool itself", () => {
    const { risks } = buildBrief(studentIdea);
    assert.ok(risks.every(risk => !risk.includes("generic AI demo")));
  });
});
