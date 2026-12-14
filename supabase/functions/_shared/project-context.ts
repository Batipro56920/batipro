/**
 * Shared, non-sensitive Batipro business contracts for Supabase AI functions.
 *
 * Canonical human-readable specifications:
 * docs/product/referentiel/01-VISION-ET-CONTRATS.md
 * docs/product/referentiel/02-CARTE-DES-MODULES.md
 *
 * This is a compact operational projection for model prompts, NOT permission to
 * access additional chantier or financial records. The caller must enforce RLS
 * and its own authorization; do not append private backoffice records for workers.
 */
const GENERAL_CONTRACTS = [
  "CONTRATS PRODUIT BATIPRO — le projet entier prime sur une correction ponctuelle.",
  "Une désignation est une prestation vendue : libellé, quantité, unité, prix HT du devis.",
  "Une tâche technique de bibliothèque décrit la méthode, les ratios, les besoins humains, matériaux, consommables, équipements et coûts.",
  "Une désignation peut être liée à plusieurs tâches techniques. Choisir un modèle technique ne doit pas modifier silencieusement le devis.",
  "Architecture facultative mais hiérarchique : bâtiment > niveau/étage > pièce.",
  "Affecter un intervenant détermine ses accès et son travail ; cela ne fixe pas automatiquement les dates du planning général.",
  "Préparer = moyens, personnes, zones, besoins théoriques, commandes ; Produire = heures et consommations réellement constatées.",
  "Une commande ou une facture n'est pas une consommation réelle.",
  "Un coût ou une marge incomplets restent 'non calculés' : jamais des valeurs inventées ou un zéro trompeur.",
  "Les observations terrain permettent de proposer des ratios de bibliothèque, sans modification automatique.",
  "Ne pas introduire des priorités, alertes de retard, validations ou écrans supplémentaires qui ne sont pas demandés.",
  "En cas de divergence, signaler le champ et la source manquante plutôt que supposer.",
  "Le référentiel évolue : ne pas le modifier silencieusement pour contourner une tâche. Une contradiction demande une proposition de nouvelle règle et une approbation explicite.",
  "La demande explicite définit le périmètre : ne changer que ce qui est demandé et les dépendances techniques réellement indispensables. Ne pas faire d'améliorations annexes non sollicitées.",
  "Préserver le visuel, le parcours et les comportements des modules non concernés ; justifier toute exception avant modification.",
].join("\n");

const WORKER_CONTRACTS = [
  "Contexte produit : les tâches techniques sont liées aux prestations chantier ; Préparer contient consignes et moyens, Produire reçoit les informations du terrain.",
  "Conserver la distinction entre besoins théoriques, matériel commandé et matériel effectivement utilisé.",
  "Ne présenter que les données du chantier autorisé fournies à la requête ; ne pas déduire d'autres informations, clients, coûts ni marges.",
  "Les quantités et heures réelles sont des observations, pas des modifications automatiques des modèles.",
].join("\n");

export function projectContextForBackoffice(): string {
  return GENERAL_CONTRACTS;
}

export function projectContextForWorker(): string {
  return WORKER_CONTRACTS;
}

/**
 * Returns the administrator's current, versioned reference instead of treating
 * the GitHub defaults as a second live source. This helper must only be invoked
 * AFTER the calling Edge Function has authenticated and authorized the caller.
 * Service credentials are confined to Supabase Edge Functions.
 */
export async function projectContextForAuthorizedOffice(): Promise<string> {
  const url = Deno.env.get("SUPABASE_URL");
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !key) return GENERAL_CONTRACTS;
  // Put the change protocol and UX contracts first so optional suggestions
  // cannot accidentally outrank the user's requested scope.
  const ids = ["protocol", "visual", "vision", "modules", "gaps", "ai"];
  try {
    const endpoint = new URL("/rest/v1/project_reference_documents", url);
    endpoint.searchParams.set("select", "chapter_id,content");
    endpoint.searchParams.set("chapter_id", `in.(${ids.join(",")})`);
    const response = await fetch(endpoint.toString(), {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
    });
    if (!response.ok) return GENERAL_CONTRACTS; // Migration not yet deployed.
    const raw = await response.json() as Array<{chapter_id?: string; content?: string}>;
    const live = raw
      .filter((entry) => entry.chapter_id && ids.includes(entry.chapter_id) && typeof entry.content === "string")
      .sort((a, b) => ids.indexOf(a.chapter_id!) - ids.indexOf(b.chapter_id!))
      .map((entry) => `Référentiel administrateur — ${entry.chapter_id}:\n${entry.content?.slice(0, 9000)}`)
      .join("\n\n");
    return live ? `${GENERAL_CONTRACTS}\n\n${live.slice(0, 30000)}` : GENERAL_CONTRACTS;
  } catch {
    return GENERAL_CONTRACTS;
  }
}
