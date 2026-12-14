import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const base = "docs/product/referentiel/";
const required = [
  "00-LIRE-EN-PREMIER.md",
  "01-VISION-ET-CONTRATS.md",
  "02-CARTE-DES-MODULES.md",
  "03-PROTOCOLE-DE-CHANGEMENT.md",
  "04-ECARTS-ET-DECISIONS.md",
  "05-AGENTS-ET-ACCES.md",
  "06-VISUEL-GRAPHIQUE.md",
];
let errors = 0;
for (const name of required) {
  const relative = base + name;
  const full = resolve(root, relative);
  if (!existsSync(full)) {
    console.error(`Fiche absente : ${relative}`);
    errors++;
    continue;
  }
  const content = readFileSync(full, "utf8");
  if (content.trim().length < 200) {
    console.error(`Fiche vide/incomplète : ${relative}`);
    errors++;
  }
  const matches = content.matchAll(/`((?:src|docs|supabase)\/[A-Za-z0-9_./-]+\.(?:ts|tsx|md|sql))`/g);
  for (const match of matches) {
    const referenced = match[1];
    if (!existsSync(resolve(root, referenced))) {
      console.error(`Référence cassée dans ${relative} : ${referenced}`);
      errors++;
    }
  }
}

// Verify that the central AI entrypoints consume the shared rules. This is a
// static integration guard, not an authorization or prompt-behaviour test.
const aiFunctions = [
  ["supabase/functions/raul-chatbot/index.ts", ["projectContextForAuthorizedOffice()", "projectContextForWorker()", "access.scope === \"intervenant\""]],
  ["supabase/functions/coco-direction-assistant/index.ts", ["projectContextForAuthorizedOffice()"]],
  ["supabase/functions/assistant-direction-coco/index.ts", ["projectContextForAuthorizedOffice()"]],
  ["supabase/functions/generate-task-template/index.ts", ["projectContextForBackoffice()"]],
];
const sharedPath = "supabase/functions/_shared/project-context.ts";
if (!existsSync(resolve(root, sharedPath))) {
  console.error(`Contrats IA partagés absents : ${sharedPath}`);
  errors++;
}
for (const [file, markers] of aiFunctions) {
  const full = resolve(root, file);
  if (!existsSync(full)) { console.error(`Fonction IA absente : ${file}`); errors++; continue; }
  const content = readFileSync(full, "utf8");
  if (!content.includes("../_shared/project-context.ts")) {
    console.error(`Fonction IA sans import du contexte : ${file}`);
    errors++;
  }
  for (const marker of markers) {
    if (!content.includes(marker)) { console.error(`Contexte IA non branché : ${file} (${marker})`); errors++; }
  }
}

const agents = readFileSync(resolve(root, "AGENTS.md"), "utf8");
for (const name of required) {
  if (!agents.includes(name)) {
    console.error(`AGENTS.md ne référence pas ${name}`);
    errors++;
  }
}

// On a PR, a changed business workflow must carry its architecture/contract review.
// This does not claim that a doc update is sufficient; it forces a traceable review.
if (process.argv.includes("--check-impact") && process.env.GITHUB_BASE_REF) {
  try {
    const changed = execFileSync("git", [
      "diff", "--name-only", `origin/${process.env.GITHUB_BASE_REF}...HEAD`,
    ], { cwd: root, encoding: "utf8" }).split("\n").filter(Boolean);
    const critical = changed.filter((path) =>
      /^src\/features\/chantiers\//.test(path) ||
      /^src\/components\/chantiers\//.test(path) ||
      /^src\/services\/(?:devis|chantier|task|profileFeaturePermissions|indirectCosts)/.test(path) ||
      /^src\/pages\/(?:ChantierPage|CentralPlanningPage|IntervenantsPage|RentabilitePage|BibliothequeTasksPage)\.tsx$/.test(path) ||
      /^supabase\/(?:migrations|functions)\//.test(path),
    );
    const changedDocs = changed.filter((path) => path.startsWith(base));
    if (critical.length && !changedDocs.length) {
      console.error("La PR modifie des flux métier sans actualiser le référentiel :");
      critical.forEach((path) => console.error(` - ${path}`));
      console.error("Ajouter au minimum une décision/impact dans 04-ECARTS-ET-DECISIONS.md.");
      errors++;
    }
  } catch (error) {
    console.error("Impossible de comparer les fichiers de la PR :", error);
    errors++;
  }
}

if (errors) {
  console.error(`Référentiel incohérent : ${errors} erreur(s).`);
  process.exitCode = 1;
} else {
  console.log("Référentiel Batipro : sept fiches présentes et liens de fichiers vérifiés.");
}
