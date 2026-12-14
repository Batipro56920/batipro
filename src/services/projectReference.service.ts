import { supabase } from "../lib/supabaseClient";

export type ReferenceChapterId = "intro" | "vision" | "modules" | "protocol" | "gaps" | "ai" | "visual";
export type ReferenceDocumentRow = {
  chapter_id: ReferenceChapterId;
  content: string;
  version: number;
  updated_at: string;
  updated_by: string | null;
};
export type ReferenceRevisionRow = {
  id: number;
  chapter_id: ReferenceChapterId;
  content: string;
  version: number;
  updated_at: string;
  updated_by: string | null;
};

const DOCUMENTS = "project_reference_documents";
const HISTORY = "project_reference_document_history";

/**
 * Server-side RLS restricts access to ADMIN. Clients never receive a
 * service-role credential. A missing migration is surfaced explicitly.
 */
export async function listReferenceDocuments(): Promise<ReferenceDocumentRow[]> {
  const { data, error } = await supabase.from(DOCUMENTS as never)
    .select("chapter_id,content,version,updated_at,updated_by");
  if (error) throw new Error(`Référentiel non disponible : ${error.message}`);
  return (data ?? []) as ReferenceDocumentRow[];
}

export async function listReferenceHistory(chapterId: ReferenceChapterId): Promise<ReferenceRevisionRow[]> {
  const { data, error } = await supabase.from(HISTORY as never)
    .select("id,chapter_id,content,version,updated_at,updated_by")
    .eq("chapter_id", chapterId)
    .order("version", { ascending: false }).limit(50);
  if (error) throw new Error(error.message);
  return (data ?? []) as ReferenceRevisionRow[];
}

export async function saveReferenceDocument(input: {
  chapterId: ReferenceChapterId;
  content: string;
  expectedVersion: number | null;
}): Promise<ReferenceDocumentRow> {
  const content = input.content.trim();
  if (!content || content.length > 120000) throw new Error("Document vide ou trop long.");
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) throw new Error("Session expirée.");
  const userId = userData.user.id;

  if (input.expectedVersion === null) {
    const { data, error } = await supabase.from(DOCUMENTS as never)
      .insert({ chapter_id: input.chapterId, content, version: 1, updated_by: userId } as never)
      .select("chapter_id,content,version,updated_at,updated_by").single();
    if (error) {
      if (error.code === "23505") throw new Error("Ce chapitre a été modifié ailleurs. Rechargez-le avant d'enregistrer.");
      throw new Error(error.message);
    }
    return data as ReferenceDocumentRow;
  }

  const { data, error } = await supabase.from(DOCUMENTS as never)
    .update({ content, version: input.expectedVersion + 1, updated_by: userId } as never)
    .eq("chapter_id", input.chapterId)
    .eq("version", input.expectedVersion)
    .select("chapter_id,content,version,updated_at,updated_by").maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) throw new Error("Ce chapitre a été modifié ailleurs. Rechargez-le avant d'enregistrer.");
  return data as ReferenceDocumentRow;
}
