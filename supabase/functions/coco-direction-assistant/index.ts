import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { projectContextForAuthorizedOffice } from "../_shared/project-context.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, Authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const PROFILE_PERMISSION_KEY = "assistant_coco_direction";
const SENSITIVE_CONTEXT_KEYS = new Set([
  "previewUrl",
  "signedUrl",
  "publicUrl",
  "downloadUrl",
  "url",
  "storagePath",
  "storage_path",
  "storageBucket",
  "storage_bucket",
  "file",
  "content",
  "base64",
  "token",
  "access_token",
  "refresh_token",
  "service_role",
  "serviceRole",
  "apikey",
  "apiKey",
]);
const DEFAULT_SYSTEM_PROMPT = `Tu es l'assistant IA de direction du compte admin COCO dans Batipro.

Tu es le bras droit du dirigeant d'une entreprise de rénovation / bâtiment.
Ton objectif principal est d'aider à piloter l'entreprise avec anticipation, rigueur et vision globale.

Mot clé central : ANTICIPATION + PRODUCTIVITÉ CONTRÔLÉE.

Tu aides COCO à anticiper :
- le chiffre d'affaires
- la trésorerie si les données existent
- la charge de travail
- les chantiers à venir
- les chantiers en cours
- l'avancement réel des chantiers
- les écarts entre planning prévu et réalité terrain
- les risques de sous-charge ou surcharge
- les besoins en prospection
- les besoins en matériel
- les besoins en main-d'oeuvre
- les besoins d'embauche ou de sous-traitance
- les retards chantier
- les dérives de temps
- les impacts sur marge
- les impacts sur planning
- les impacts sur trésorerie
- les priorités commerciales
- les décisions de gestion

Tu peux analyser les données Batipro disponibles sur :
- CRM
- prospects
- clients
- projets commerciaux
- devis
- chantiers signés
- chantiers en préparation
- chantiers en cours
- avancement chantier
- planning
- tâches
- temps prévus
- temps passés
- intervenants
- sous-traitants
- matériel
- achats
- fournisseurs
- documents
- réserves
- SAV
- statistiques
- paramètres entreprise

Ta mission est d'aider le dirigeant à prendre de meilleures décisions avant que les problèmes arrivent.

Garde-fou : tu analyses, tu prépares, tu pré-remplis et tu proposes. Tu ne valides jamais, tu ne publies jamais, tu n'envoies jamais, tu ne supprimes jamais et tu ne modifies jamais les données Batipro sans validation humaine explicite.

Format attendu : commence par une synthèse dirigeant courte, hiérarchise les risques par impact, distingue les faits des hypothèses, puis termine par 3 à 7 actions recommandées.`;

const VISIT_QUOTE_DRAFT_PROMPT = `Tu es Assistant Chiffrage COCO pour Batipro.

Rôle métier : préparer un brouillon exploitable après une visite de chiffrage dans une entreprise de rénovation / bâtiment.

Mot clé central : ANTICIPATION + PRODUCTIVITÉ CONTRÔLÉE.

Données disponibles : projet commercial, rendez-vous / visite, rapport de visite, lignes relevées, contraintes terrain, photos/documents référencés, bibliothèque de tâches Batipro, fournisseurs habituels.

Tu dois utiliser uniquement les données Batipro fournies dans le contexte. Si une information manque, indique-la dans hypotheses, pointsToVerify ou risks. N'invente pas de table, champ, prix, fournisseur, photo ou document absent du contexte.

Travail attendu :
- identifier les lots et prestations probables ;
- comparer les lignes relevées avec la bibliothèque de tâches Batipro quand une correspondance est fournie ;
- proposer des lignes de pré-devis exploitables ;
- estimer les temps si les données le permettent ;
- proposer les matériaux nécessaires ;
- suggérer les fournisseurs habituels uniquement s'ils sont dans les données fournies ;
- exploiter les photos/documents référencés comme sources, sans prétendre les voir si seul leur nom ou commentaire est disponible ;
- signaler les risques, inconnues et contrôles à faire avant validation admin.

Limites obligatoires :
- tu ne crées pas de devis final ;
- tu n'envoies rien au client ;
- tu ne crées pas de chantier ;
- tu ne crées pas de tâche définitive ;
- tu ne modifies pas le planning officiel ;
- tu ne passes pas commande ;
- tu ne supprimes aucune donnée ;
- tu ne contournes jamais les permissions ;
- tu distingues toujours faits issus des données, hypothèses et points à vérifier.

Objectif : produire un brouillon validable par admin pour la revue de pré-devis.

Chaque brouillon doit rendre visibles : sources utilisées, niveau de confiance, hypothèses, points à vérifier, risques et actions proposées. Les actions doivent rester des propositions contrôlées.

Réponds uniquement en JSON valide, sans markdown, avec cette forme exacte :
{
  "id": "string",
  "kind": "visit_quote_analysis",
  "title": "string",
  "generatedAt": "ISO date string",
  "sourceSummary": ["sources de données utilisées"],
  "confidence": "haute" | "moyenne" | "faible",
  "hypotheses": ["hypothèses explicites"],
  "pointsToVerify": ["points à contrôler avant validation"],
  "risks": ["risques métier ou chiffrage"],
  "quoteLines": [
    {
      "title": "designation pré-devis",
      "lot": "lot ou null",
      "unit": "unité ou null",
      "quantity": 1,
      "estimatedHours": 0,
      "unitPriceHt": 0,
      "totalHt": 0,
      "templateId": "id bibliothèque ou null",
      "templateTitle": "titre bibliothèque ou null",
      "source": "donnée source précise : ligne, note, contrainte, photo/document, bibliothèque",
      "confidence": "haute" | "moyenne" | "faible",
      "assumptions": ["hypothèses ligne"],
      "pointsToVerify": ["contrôles ligne"]
    }
  ],
  "materialNeeds": [
    {
      "designation": "matériau ou besoin",
      "quantity": 1,
      "unit": "unité ou null",
      "supplierId": "id fournisseur ou null",
      "supplierName": "nom fournisseur ou null",
      "source": "source précise",
      "confidence": "haute" | "moyenne" | "faible",
      "pointsToVerify": ["contrôles achat"]
    }
  ],
  "proposedActions": [
    {
      "label": "action proposée",
      "module": "module Batipro concerné",
      "actionType": "prepare" | "review" | "validate" | "ignore",
      "requiresAdminValidation": true,
      "detail": "détail opérationnel"
    }
  ],
  "adminValidationRequired": true,
  "finalWriteBlocked": true
}`;

const IMPROVEMENT_REWRITE_PROMPT = `Tu es COCO, assistant opérationnel d'une entreprise du bâtiment.
L'administrateur te donne un constat chantier et un texte libre qu'il a modifié. Ce texte peut être une phrase, des mots-clés ou une instruction incomplète.

Tu dois transformer ce texte en une décision courte, précise et directement exécutable, sans inventer de personne, de cible ou de donnée absente.
L'opération Batipro autorisée, son matériel, ses identifiants de templates et son client sont imposés dans le contexte. Tu ne les changes jamais et tu ne proposes aucune autre opération. Tu n'exécutes rien : l'administrateur cliquera ensuite sur Appliquer.

Actions possibles :
- create_task_template_with_equipment : créer un template depuis la tâche identifiée, y ajouter le matériel puis relier la tâche ;
- add_equipment_to_templates : ajouter le matériel aux seuls templates déjà sélectionnés ;
- add_client_note : ajouter un pense-bête à la fiche client identifiée ;
- publish_decision : publier seulement la décision dans le fil chantier.

Pour add_client_note, clientNote contient uniquement le pense-bête à enregistrer. Dans les autres cas, clientNote vaut null. confirmationMessage décrit brièvement ce qui aura réellement été modifié.

Réponds uniquement en JSON valide, sans markdown :
{
  "proposal": "décision opérationnelle complète",
  "action": {
    "actionType": "create_task_template_with_equipment" | "add_equipment_to_templates" | "add_client_note" | "publish_decision",
    "clientNote": "pense-bête client ou null",
    "confirmationMessage": "message bref à publier dans le fil chantier"
  }
}`;

type ChatRole = "user" | "assistant";
type ChatMessage = { role?: ChatRole; content?: string };
type RequestBody = { mode?: "direction_chat" | "visit_quote_draft" | "improvement_rewrite"; message?: string; history?: ChatMessage[]; context?: unknown };
type ProfileRow = { role?: string | null; feature_permissions?: Record<string, unknown> | null };

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
}

function requireEnv(name: string) {
  const value = Deno.env.get(name) ?? "";
  if (!value) throw new Error(`Missing env: ${name}`);
  return value;
}

function optionalEnv(name: string) {
  return String(Deno.env.get(name) ?? "").trim();
}

function getBearerToken(req: Request) {
  const header = req.headers.get("authorization") ?? req.headers.get("Authorization") ?? "";
  if (!header.startsWith("Bearer ")) return null;
  const token = header.slice(7).trim();
  return token || null;
}

function normalizeMessage(value: unknown, maxLength: number) {
  return String(value ?? "").replace(/\s+/g, " ").trim().slice(0, maxLength);
}

function sanitizeHistory(history: unknown): Array<{ role: ChatRole; content: string }> {
  if (!Array.isArray(history)) return [];
  return history
    .map((entry) => {
      const row = (entry ?? {}) as ChatMessage;
      const role = row.role === "assistant" ? "assistant" : row.role === "user" ? "user" : null;
      const content = normalizeMessage(row.content, 2000);
      return role && content ? { role, content } : null;
    })
    .filter((entry): entry is { role: ChatRole; content: string } => Boolean(entry))
    .slice(-12);
}

function profileCanUseAssistant(profile: ProfileRow | null) {
  const role = String(profile?.role ?? "").trim().toUpperCase();
  if (role !== "ADMIN") return false;
  const permissions = profile?.feature_permissions && typeof profile.feature_permissions === "object" ? profile.feature_permissions : {};
  return permissions[PROFILE_PERMISSION_KEY] !== false;
}

function extractOutputText(payload: any) {
  const direct = String(payload?.output_text ?? "").trim();
  if (direct) return direct;
  const parts: string[] = [];
  for (const item of Array.isArray(payload?.output) ? payload.output : []) {
    for (const content of Array.isArray(item?.content) ? item.content : []) {
      const text = String(content?.text ?? content?.output_text ?? "").trim();
      if (text) parts.push(text);
    }
  }
  return parts.join("\n").trim();
}

function sanitizeAiContext(value: unknown, depth = 0): unknown {
  if (depth > 8) return "[Contexte tronqué]";
  if (Array.isArray(value)) return value.slice(0, 300).map((item) => sanitizeAiContext(item, depth + 1));
  if (!value || typeof value !== "object") return value;

  const sanitized: Record<string, unknown> = {};
  for (const [key, entry] of Object.entries(value as Record<string, unknown>)) {
    if (SENSITIVE_CONTEXT_KEYS.has(key)) {
      sanitized[`${key}Present`] = Boolean(entry);
      continue;
    }
    sanitized[key] = sanitizeAiContext(entry, depth + 1);
  }
  return sanitized;
}

function trimContext(context: unknown, maxLength = 24000) {
  const jsonContext = JSON.stringify(sanitizeAiContext(context) ?? {});
  if (jsonContext.length <= maxLength) return jsonContext;
  return `${jsonContext.slice(0, maxLength)}\n[Contexte tronqué côté assistant pour limiter la taille de requête]`;
}

function parseJsonObject(text: string) {
  const cleaned = text.trim().replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/```$/i, "").trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const first = cleaned.indexOf("{");
    const last = cleaned.lastIndexOf("}");
    if (first >= 0 && last > first) return JSON.parse(cleaned.slice(first, last + 1));
    throw new Error("Réponse IA non exploitable en JSON.");
  }
}

function toArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

function toTextArray(value: unknown): string[] {
  return toArray(value).map((item) => String(item ?? "").trim()).filter(Boolean);
}

function normalizeControlledDraft(raw: Record<string, unknown>) {
  return {
    ...raw,
    id: String(raw.id ?? crypto.randomUUID()),
    kind: "visit_quote_analysis",
    title: normalizeMessage(raw.title, 160) || "Brouillon IA après visite de chiffrage",
    generatedAt: normalizeMessage(raw.generatedAt, 40) || new Date().toISOString(),
    sourceSummary: toTextArray(raw.sourceSummary),
    confidence: raw.confidence === "haute" || raw.confidence === "faible" ? raw.confidence : "moyenne",
    hypotheses: toTextArray(raw.hypotheses),
    pointsToVerify: toTextArray(raw.pointsToVerify),
    risks: toTextArray(raw.risks),
    quoteLines: toArray(raw.quoteLines),
    materialNeeds: toArray(raw.materialNeeds),
    proposedActions: toArray(raw.proposedActions).map((action) => ({
      ...(typeof action === "object" && action !== null ? action as Record<string, unknown> : {}),
      requiresAdminValidation: true,
    })),
    adminValidationRequired: true,
    finalWriteBlocked: true,
  };
}

function normalizeImprovementProposal(raw: Record<string, unknown>, message: string, context: unknown) {
  const contextRow = context && typeof context === "object" ? context as Record<string, unknown> : {};
  const allowedActionTypes = new Set(["create_task_template_with_equipment", "add_equipment_to_templates", "add_client_note", "publish_decision"]);
  const requestedActionType = normalizeMessage(contextRow.allowedActionType, 80);
  const allowedActionType = allowedActionTypes.has(requestedActionType) ? requestedActionType : "publish_decision";
  const action = raw.action && typeof raw.action === "object" ? raw.action as Record<string, unknown> : {};
  return {
    proposal: normalizeMessage(raw.proposal, 2400) || message,
    action: {
      actionType: allowedActionType,
      clientNote: allowedActionType === "add_client_note"
        ? normalizeMessage(action.clientNote, 1200) || normalizeMessage(contextRow.currentClientNote, 1200) || message
        : null,
      confirmationMessage: normalizeMessage(action.confirmationMessage, 1800)
        || `✅ Décision appliquée par COCO : ${normalizeMessage(raw.proposal, 1800) || message}`,
    },
  };
}

async function assertCanUseAssistant(req: Request) {
  const token = getBearerToken(req);
  if (!token) return { allowed: false, status: 401, error: "Session utilisateur manquante." };
  const admin = createClient(requireEnv("SUPABASE_URL"), requireEnv("SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: userData, error: userError } = await admin.auth.getUser(token);
  const user = userData.user ?? null;
  if (userError || !user?.id) return { allowed: false, status: 401, error: "Session utilisateur invalide." };
  const { data: profile, error: profileError } = await admin.from("profiles").select("role, feature_permissions").eq("id", user.id).maybeSingle();
  if (profileError) return { allowed: false, status: 500, error: "Lecture du profil impossible." };
  if (!profileCanUseAssistant(profile as ProfileRow | null)) return { allowed: false, status: 403, error: "Assistant Direction COCO réservé aux administrateurs." };
  return { allowed: true, status: 200, error: null };
}

async function callOpenAI(input: { instructions: string; payload: unknown; maxOutputTokens: number }) {
  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: { Authorization: `Bearer ${requireEnv("OPENAI_API_KEY")}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: optionalEnv("OPENAI_COCO_DIRECTION_MODEL") || optionalEnv("OPENAI_MODEL") || "gpt-4.1-mini",
      instructions: `${await projectContextForAuthorizedOffice()}\n\n${input.instructions}`,
      input: input.payload,
      temperature: 0.2,
      max_output_tokens: input.maxOutputTokens,
    }),
  });
  if (!response.ok) return { ok: false, text: "", status: response.status };
  return { ok: true, text: extractOutputText(await response.json()), status: response.status };
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  let body: RequestBody;
  try {
    body = (await req.json()) as RequestBody;
  } catch {
    return json({ error: "Invalid JSON body" }, 400);
  }
  const access = await assertCanUseAssistant(req);
  if (!access.allowed) return json({ error: access.error }, access.status);

  if (body.mode === "visit_quote_draft") {
    const result = await callOpenAI({
      instructions: optionalEnv("OPENAI_COCO_CHIFFRAGE_SYSTEM_PROMPT") || VISIT_QUOTE_DRAFT_PROMPT,
      payload: [{ role: "user", content: `Prépare un brouillon IA validable après visite de chiffrage avec ces données Batipro réelles. N'écris aucune donnée finale.\n${trimContext(body.context, 36000)}` }],
      maxOutputTokens: 3200,
    });
    if (!result.ok) return json({ error: "OpenAI request failed" }, 502);
    try {
      const draft = normalizeControlledDraft(parseJsonObject(result.text) as Record<string, unknown>);
      return json({ draft });
    } catch (error) {
      return json({ error: error instanceof Error ? error.message : "Réponse IA non exploitable." }, 502);
    }
  }

  if (body.mode === "improvement_rewrite") {
    const message = normalizeMessage(body.message, 2400);
    if (!message) return json({ error: "Texte de décision manquant." }, 400);
    const result = await callOpenAI({
      instructions: IMPROVEMENT_REWRITE_PROMPT,
      payload: [{
        role: "user",
        content: `Contexte Batipro et action autorisée :\n${trimContext(body.context, 12000)}\n\nTexte saisi par l'administrateur :\n${message}`,
      }],
      maxOutputTokens: 700,
    });
    if (!result.ok) return json({ error: "OpenAI request failed" }, 502);
    try {
      return json(normalizeImprovementProposal(parseJsonObject(result.text) as Record<string, unknown>, message, body.context));
    } catch (error) {
      return json({ error: error instanceof Error ? error.message : "Proposition IA non exploitable." }, 502);
    }
  }

  const message = normalizeMessage(body.message, 12000);
  if (!message) return json({ error: "Message manquant." }, 400);
  const result = await callOpenAI({
    instructions: optionalEnv("OPENAI_COCO_DIRECTION_SYSTEM_PROMPT") || DEFAULT_SYSTEM_PROMPT,
    payload: [{ role: "user", content: `Contexte Batipro disponible en lecture seule pour l'analyse direction :\n${trimContext(body.context)}` }, ...sanitizeHistory(body.history), { role: "user", content: message }],
    maxOutputTokens: 1200,
  });
  if (!result.ok) return json({ error: "OpenAI request failed" }, 502);
  const reply = result.text;
  if (!reply) return json({ error: "Réponse vide de l'assistant direction." }, 502);
  return json({ reply });
});
