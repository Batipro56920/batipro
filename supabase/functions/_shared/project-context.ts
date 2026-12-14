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
