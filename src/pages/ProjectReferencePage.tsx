import { useEffect, useMemo, useState, type ReactNode } from "react";
import { listReferenceDocuments, listReferenceHistory, saveReferenceDocument, type ReferenceDocumentRow, type ReferenceRevisionRow } from "../services/projectReference.service";
import { BookOpen, Check, ClipboardCopy, ExternalLink, FileText, Search } from "lucide-react";
import intro from "../../docs/product/referentiel/00-LIRE-EN-PREMIER.md?raw";
import contracts from "../../docs/product/referentiel/01-VISION-ET-CONTRATS.md?raw";
import modules from "../../docs/product/referentiel/02-CARTE-DES-MODULES.md?raw";
import protocol from "../../docs/product/referentiel/03-PROTOCOLE-DE-CHANGEMENT.md?raw";
import gaps from "../../docs/product/referentiel/04-ECARTS-ET-DECISIONS.md?raw";
import ai from "../../docs/product/referentiel/05-AGENTS-ET-ACCES.md?raw";
import visual from "../../docs/product/referentiel/06-VISUEL-GRAPHIQUE.md?raw";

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
  { id: "visual", title: "Visuel / Graphique", description: "Charte UX, schémas, ergonomie et règles d'évolution du design", file: "06-VISUEL-GRAPHIQUE.md", text: visual },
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
  const [documents, setDocuments] = useState<Record<string, ReferenceDocumentRow>>({});
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [revisions, setRevisions] = useState<ReferenceRevisionRow[]>([]);
  const [historyOpen, setHistoryOpen] = useState(false);

  async function reload() {
    setFetchError(null);
    setLoading(true);
    try {
      const rows = await listReferenceDocuments();
      setDocuments(Object.fromEntries(rows.map((row) => [row.chapter_id, row])));
    } catch (error) {
      setFetchError(error instanceof Error ? error.message : "Impossible de charger le référentiel.");
    } finally { setLoading(false); }
  }
  useEffect(() => { void reload(); }, []);

  const chapters = CHAPTERS.map((chapter) => ({
    ...chapter, text: documents[chapter.id]?.content ?? chapter.text,
  }));
  const selected = chapters.find((chapter) => chapter.id === chapterId) ?? chapters[0];
  const visible = chapters.filter((chapter) =>
    (chapter.title + " " + chapter.description + " " + chapter.text).toLocaleLowerCase("fr")
      .includes(query.trim().toLocaleLowerCase("fr")),
  );

  function selectChapter(id: string) {
    if (editing && draft !== selected.text && !window.confirm("Abandonner les modifications non enregistrées ?")) return;
    setChapterId(id); setEditing(false); setSaveMessage(null); setHistoryOpen(false); setRevisions([]); setCopied(false);
  }

  async function saveChapter() {
    setSaveMessage(null);
    setSaving(true);
    try {
      const saved = await saveReferenceDocument({
        chapterId: selected.id as ReferenceDocumentRow["chapter_id"],
        content: draft,
        expectedVersion: documents[selected.id]?.version ?? null,
      });
      setDocuments((previous) => ({ ...previous, [saved.chapter_id]: saved }));
      setEditing(false);
      setSaveMessage(`Version ${saved.version} enregistrée.`);
      setHistoryOpen(false);
    } catch (error) {
      setSaveMessage(error instanceof Error ? error.message : "Échec de l'enregistrement.");
    } finally { setSaving(false); }
  }

  async function showHistory() {
    setHistoryOpen((current) => !current);
    if (!historyOpen) {
      try { setRevisions(await listReferenceHistory(selected.id as ReferenceDocumentRow["chapter_id"])); }
      catch (error) { setSaveMessage(error instanceof Error ? error.message : "Historique indisponible."); }
    }
  }

  async function copyChapter() {
    await navigator.clipboard.writeText(
      `Référentiel Batipro — ${selected.title}\nSource : ${REPO_URL + DOCS_PATH + selected.file}\n\n${selected.text}`,
    );
    setCopied(true);
  }

  async function copyFullReference() {
    const all = chapters.map((chapter) => `# ${chapter.title}\nSource : ${REPO_URL + DOCS_PATH + chapter.file}\n\n${chapter.text}`).join("\n\n---\n\n");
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
        Les versions initiales proviennent de GitHub. Les modifications enregistrées par l'administrateur
        sont conservées dans Supabase avec un historique, puis deviennent les versions actives.
      </p>
    </header>
    <div className="rounded-xl border border-subtle bg-surface p-3 text-xs text-muted">
      Référentiel initial non exhaustif : les IA doivent vérifier le code et les données réelles.
      Les modifications sont actives dans Batipro après enregistrement et ne réécrivent pas automatiquement les fichiers GitHub.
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
          <ClipboardCopy size={16}/> Copier les 7 fiches pour une IA
        </button>
        <div className="space-y-1">
          {visible.map((chapter) => <button key={chapter.id} type="button" onClick={() => selectChapter(chapter.id)}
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
        {fetchError && <p role="alert" className="mb-4 rounded-lg border border-red-200 p-3 text-sm text-red-700">
          {fetchError} Les textes affichés sont des valeurs initiales intégrées à l'application, non modifiables tant que la connexion échoue.
        </p>}
        {loading && <p className="mb-3 text-sm text-muted">Chargement des versions administrateur…</p>}
        <div className="mb-4 flex flex-wrap items-center gap-2">
          {!editing ? (
            <button type="button" disabled={loading || !!fetchError}
              onClick={() => { setDraft(selected.text); setEditing(true); setSaveMessage(null); }}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50">
              Modifier ce référentiel
            </button>
          ) : <>
            <button type="button" disabled={saving || !draft.trim() || draft.length > 120000}
              onClick={() => void saveChapter()}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50">
              {saving ? "Enregistrement…" : "Enregistrer"}
            </button>
            <button type="button" disabled={saving} onClick={() => { setEditing(false); setSaveMessage(null); }}
              className="rounded-lg border border-subtle px-4 py-2 text-sm font-medium">Annuler</button>
          </>}
          <button type="button" disabled={loading || !!fetchError} onClick={() => void showHistory()}
            className="rounded-lg border border-subtle px-4 py-2 text-sm font-medium disabled:opacity-50">
            {historyOpen ? "Masquer l'historique" : "Historique des versions"}
          </button>
          <span className="text-xs text-muted">
            {documents[selected.id] ? `Version ${documents[selected.id].version} · modifiée le ${new Date(documents[selected.id].updated_at).toLocaleString("fr-FR")}` : "Version initiale · GitHub"}
          </span>
        </div>
        {saveMessage && <p role="status" className="mb-4 text-sm text-slate-700">{saveMessage}</p>}
        {historyOpen && (
          <section className="mb-5 space-y-2 rounded-xl border border-subtle p-3">
            <h3 className="font-semibold">Versions enregistrées</h3>
            {revisions.map((revision) => <div key={revision.id} className="flex items-center justify-between gap-3 border-t border-subtle py-2 text-sm">
              <span>Version {revision.version} · {new Date(revision.updated_at).toLocaleString("fr-FR")}</span>
              <button type="button" disabled={editing} onClick={() => { setDraft(revision.content); setEditing(true); setHistoryOpen(false); }}
                className="text-blue-700 disabled:opacity-50">Reprendre dans un brouillon</button>
            </div>)}
            {!revisions.length && <p className="text-sm text-muted">Aucune version enregistrée.</p>}
          </section>
        )}
        {editing ? <div className="space-y-3">
          <label htmlFor="reference-editor" className="block text-sm font-semibold">Texte Markdown du référentiel</label>
          <textarea id="reference-editor" rows={22} value={draft} onChange={(event) => setDraft(event.target.value)}
            className="w-full rounded-xl border border-subtle bg-app p-4 font-mono text-sm leading-6 text-ink outline-blue-500" />
          <p className="text-xs text-muted">{draft.length.toLocaleString("fr-FR")} / 120 000 caractères. Prévisualisation :</p>
          <div className="border-t border-subtle pt-4"><ReferenceArticle text={draft}/></div>
        </div> : <ReferenceArticle text={selected.text} />}
      </section>
    </div>
  </div>;
}
