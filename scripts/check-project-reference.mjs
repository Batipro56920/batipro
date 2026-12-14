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

const agents = readFileSync(resolve(root, "AGENTS.md"), "utf8");
for (const name of required) {
  if (!agents.includes(name)) {
    console.error(`AGENTS.md ne référence pas ${name}`);
    errors++;
  }
}

if (errors) {
  console.error(`Référentiel incohérent : ${errors} erreur(s).`);
  process.exitCode = 1;
} else {
  console.log("Référentiel Batipro : cinq fiches présentes et liens de fichiers vérifiés.");
}
