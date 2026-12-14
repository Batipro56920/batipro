import { useMemo, useState, type ReactNode } from "react";
import { BookOpen, Check, ClipboardCopy, ExternalLink, FileText, Search } from "lucide-react";
import intro from "../../docs/product/referentiel/00-LIRE-EN-PREMIER.md?raw";
import contracts from "../../docs/product/referentiel/01-VISION-ET-CONTRATS.md?raw";
import modules from "../../docs/product/referentiel/02-CARTE-DES-MODULES.md?raw";
import protocol from "../../docs/product/referentiel/03-PROTOCOLE-DE-CHANGEMENT.md?raw";
import gaps from "../../docs/product/referentiel/04-ECARTS-ET-DECISIONS.md?raw";
import ai from "../../docs/product/referentiel/05-AGENTS-ET-ACCES.md?raw";

type ReferenceChapter = {
  id: string;
  title: string;
  description: string;
  file: string;
  text: string;
};

const CHAPTERS: ReferenceChapter[] = [
  { id: "intro", title: "Commencer ici", description: "Comment les IA doivent lire et vérifier Batipro", file: "00-LIRE-EN-PREMIER.md", text: intro },
  { id: "vision", title: "Vision et règles métier", description: "Le sens des objets et les invariants à préserver", file: "01-VISION-ET-CONTRATS.md", text: contracts },
  { id: "modules", title: "Carte des modules", description: "Ce que fait chaque domaine et les fichiers à inspecter", file: "02-CARTE-DES-MODULES.md", text: modules },
  { id: "protocol", title: "Avant de modifier", description: "Analyse d'impact, tests, validation et revue", file: "03-PROTOCOLE-DE-CHANGEMENT.md", text: protocol },
  { id: "gaps", title: "Écarts et décisions", description: "Ce qui reste à vérifier et les décisions prises", file: "04-ECARTS-ET-DECISIONS.md", text: gaps },
  { id: "ai", title: "Agents IA et accès", description: "Ce que Raul, COCO et les modèles peuvent réellement lire", file: "05-AGENTS-ET-ACCES.md", text: ai },
];

const DOCS_PATH = "docs/product/referentiel/";
const REPO_URL = "https://github.com/Batipro56920/batipro/blob/main/";

function parseInline(text: string): ReactNode {
  // Formatage volontairement restreint : le texte reste du Markdown versionné,
  // sans rendu HTML ni injection de contenu.
  const chunks = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return chunks.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**"))
      return <strong key={index} className="font-semibold">{part.slice(2, -2)}</strong>;
    if (part.startsWith("`") && part.endsWith("`"))
      return <code key={index} className="rounded bg-interactive px-1 text-[.9em]">{part.slice(1, -1)}</code>;
    return part;
  });
}

function ReferenceArticle({ text }: { text: string }) {
  const blocks = useMemo(() => {
    const lines = text.split("\n");
    const result: Array<{ kind: "title" | "section" | "subsection" | "line" | "list" | "table" | "code"; value: string; cells?: string[][] }> = [];
    let fenced = false;
    let codeLines: string[] = [];
    let tableLines: string[] = [];

    function flushTable() {
      if (!tableLines.length) return;
      result.push({ kind: "table", value: "", cells: tableLines.map((line) => line.split("|").slice(1, -1).map((cell) => cell.trim())).filter((row) => !row.every((cell) => /^:?-{2,}:?$/.test(cell))) });
      tableLines = [];
    }

    for (const line of lines) {
      if (line.trim().startsWith("```")) {
        flushTable();
        if (fenced) { result.push({ kind: "code", value: codeLines.join("\n") }); codeLines = []; }
        fenced = !fenced;
        continue;
      }
      if (fenced) { codeLines.push(line); continue; }
      if (line.startsWith("|") && line.endsWith("|")) { tableLines.push(line); continue; }
      flushTable();
      if (!line.trim()) continue;
      if (line.startsWith("# ")) result.push({ kind: "title", value: line.slice(2) });
      else if (line.startsWith("## ")) result.push({ kind: "section", value: line.slice(3) });
      else if (line.startsWith("### ")) result.push({ kind: "subsection", value: line.slice(4) });
      else if (/^\s*[-*] \S/.test(line) || /^\d+\. /.test(line)) result.push({ kind: "list", value: line.replace(/^\s*(?:[-*]|\d+\.)\s+/, "") });
      else result.push({ kind: "line", value: line });
    }
    flushTable();
    if (codeLines.length) result.push({ kind: "code", value: codeLines.join("\n") });
    return result;
  }, [text]);

  return <article className="space-y-3 text-sm leading-6 text-ink-secondary">
    {blocks.map((block, i) => {
      if (block.kind === "title") return <h2 key={i} className="mb-5 text-xl font-bold text-ink">{block.value}</h2>;
      if (block.kind === "section") return <h3 key={i} className="border-t border-subtle pt-5 text-lg font-semibold text-ink">{block.value}</h3>;
      if (block.kind === "subsection") return <h4 key={i} className="font-semibold text-ink">{block.value}</h4>;
      if (block.kind === "list") return <p key={i} className="pl-4 before:mr-2 before:content-['•']">{parseInline(block.value)}</p>;
      if (block.kind === "code") return <pre key={i} className="overflow-x-auto rounded-xl bg-interactive p-4 text-xs leading-5 text-ink-secondary">{block.value}</pre>;
      if (block.kind === "table") return <div key={i} className="overflow-x-auto rounded-xl border border-subtle">
        <table className="w-full min-w-[560px] text-left text-xs">
          <tbody>{block.cells?.map((row, rowIndex) => <tr key={rowIndex} className={rowIndex === 0 ? "bg-interactive font-semibold" : "border-t border-subtle"}>
            {row.map((cell, cellIndex) => <td key={cellIndex} className="px-3 py-2 align-top">{parseInline(cell)}</td>)}
          </tr>)}</tbody>
        </table>
      </div>;
      return <p key={i} className="whitespace-pre-wrap">{parseInline(block.value)}</p>;
    })}
  </article>;
}

export default function ProjectReferencePage() {
  const [chapterId, setChapterId] = useState(CHAPTERS[0].id);
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState(false);
  const selected = CHAPTERS.find((chapter) => chapter.id === chapterId) ?? CHAPTERS[0];
  const visible = CHAPTERS.filter((chapter) =>
    (chapter.title + " " + chapter.description + " " + chapter.text).toLocaleLowerCase("fr")
      .includes(query.trim().toLocaleLowerCase("fr")),
  );

  async function copyChapter() {
    await navigator.clipboard.writeText(
      `Référentiel Batipro — ${selected.title}\nSource : ${REPO_URL + DOCS_PATH + selected.file}\n\n${selected.text}`,
    );
    setCopied(true);
  }

  async function copyFullReference() {
    const all = CHAPTERS.map((chapter) => `# ${chapter.title}\nSource : ${REPO_URL + DOCS_PATH + chapter.file}\n\n${chapter.text}`).join("\n\n---\n\n");
    await navigator.clipboard.writeText(
      "BATIPRO — Référentiel global initial. Le code et les migrations restent à vérifier avant toute modification.\n\n" + all,
    );
    setCopied(true);
  }

  return <div className="mx-auto max-w-[1440px] space-y-5 px-4 py-6 md:px-6">
    <header className="space-y-2">
      <div className="flex items-center gap-2 text-sm font-medium text-primary-on"><BookOpen size={18} /> Gouvernance du produit</div>
      <h1 className="text-2xl font-semibold text-ink">Référentiel Batipro</h1>
      <p className="max-w-3xl text-sm text-muted">
        Les objectifs métier, les modules, les règles de calcul et les points à vérifier avant qu'une IA modifie le projet.
        Ces fiches viennent directement des documents versionnés dans GitHub, avec le code.
      </p>
    </header>
    <div className="rounded-xl border border-subtle bg-surface p-3 text-xs text-muted">
      Référentiel initial non exhaustif : les règles sont documentées, mais chaque agent doit contrôler le code
      et les données réellement déployés. Ce panneau n'exécute pas de scan autonome du dépôt.
    </div>
    <div className="grid gap-4 lg:grid-cols-[310px_minmax(0,1fr)]">
      <aside className="space-y-3 rounded-xl border border-subtle bg-surface p-3">
        <label className="flex items-center gap-2 rounded-lg border border-subtle bg-app px-3 py-2">
          <Search size={16} className="text-muted" />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Rechercher une règle ou un module"
            className="min-w-0 flex-1 bg-transparent text-sm outline-none" aria-label="Rechercher dans le référentiel" />
        </label>
        <button type="button" onClick={() => void copyFullReference()}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-3 py-2.5 text-sm font-medium text-primary-contrast">
          <ClipboardCopy size={16}/> Copier les 6 fiches pour une IA
        </button>
        <div className="space-y-1">
          {visible.map((chapter) => <button key={chapter.id} type="button" onClick={() => { setChapterId(chapter.id); setCopied(false); }}
            className={`w-full rounded-lg px-3 py-3 text-left ${selected.id === chapter.id ? "bg-selected text-ink" : "text-ink-secondary hover:bg-interactive"}`}>
            <span className="block font-semibold">{chapter.title}</span>
            <span className="mt-1 block text-xs text-muted">{chapter.description}</span>
          </button>)}
          {!visible.length && <p className="px-3 py-3 text-sm text-muted">Aucune fiche correspondante.</p>}
        </div>
      </aside>
      <section className="min-w-0 rounded-xl border border-subtle bg-surface p-4 md:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-subtle pb-4">
          <div className="flex items-center gap-2 text-xs text-muted"><FileText size={16}/>{selected.file}</div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => void copyChapter()} className="inline-flex items-center gap-2 rounded-lg border border-subtle px-3 py-2 text-xs font-medium hover:bg-interactive">
              {copied ? <Check size={14} /> : <ClipboardCopy size={14} />}{copied ? "Copié" : "Copier pour une IA"}
            </button>
            <a href={REPO_URL + DOCS_PATH + selected.file} target="_blank" rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-subtle px-3 py-2 text-xs font-medium hover:bg-interactive">
              Voir la source GitHub <ExternalLink size={14} />
            </a>
          </div>
        </div>
        <ReferenceArticle text={selected.text} />
      </section>
    </div>
  </div>;
}
