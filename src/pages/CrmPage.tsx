import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  createCrmAppointment,
  createCrmClient,
  createCrmDocument,
  createCrmPurchase,
  createCrmTask,
  downloadCrmQuotePdf,
  loadCrmDataset,
  loadCrmQuoteEngineData,
  transformAcceptedQuoteToChantier,
  updateCrmProspect,
  updateCrmQuote,
  updateCrmTask,
  convertProspectToClient,
  type CrmDataset,
  type CrmProspectRow,
  type CrmQuoteRow,
} from "../services/crm.service";
import { createProspectWithInitialOpportunity } from "../services/crmWorkflow.service";
import { ErrorAlert, LoadingState } from "../components/ui/design-system";
import { CrmHeader } from "../features/crm/components/CrmHeader";
import { entityLabel } from "../features/crm/components/crmFormat";
import CrmAgendaSection from "../features/crm/pages/CrmAgendaSection";
import CrmClientsSection from "../features/crm/pages/CrmClientsSection";
import CrmContactsSection from "../features/crm/pages/CrmContactsSection";
import CrmDashboardSection from "../features/crm/pages/CrmDashboardSection";
import CrmInvoicesSection from "../features/crm/pages/CrmInvoicesSection";
import CrmLibrarySection from "../features/crm/pages/CrmLibrarySection";
import CrmProspectsSection from "../features/crm/pages/CrmProspectsSection";
import CrmPurchasesSection from "../features/crm/pages/CrmPurchasesSection";
import CrmQuotesSection from "../features/crm/pages/CrmQuotesSection";
import CrmResourcesSection from "../features/crm/pages/CrmResourcesSection";
import CrmSettingsSection from "../features/crm/pages/CrmSettingsSection";
import CrmStatsSection from "../features/crm/pages/CrmStatsSection";
import type { CrmModalKey, CrmSection } from "../features/crm/types";
import { buildProjects } from "../features/projects/utils/projectMappers";

const CrmAppointmentDialog = lazy(() => import("../features/crm/dialogs/CrmAppointmentDialog"));
const CrmClientDialog = lazy(() => import("../features/crm/dialogs/CrmClientDialog"));
const CrmDocumentDialog = lazy(() => import("../features/crm/dialogs/CrmDocumentDialog"));
const CrmProspectDialog = lazy(() => import("../features/crm/dialogs/CrmProspectDialog"));
const CrmPurchaseDialog = lazy(() => import("../features/crm/dialogs/CrmPurchaseDialog"));
const CrmTaskDialog = lazy(() => import("../features/crm/dialogs/CrmTaskDialog"));

type Props = { section?: CrmSection };

function defaultFollowUpDateTime() {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  date.setHours(9, 0, 0, 0);
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return localDate.toISOString().slice(0, 16);
}

const EMPTY_DATASET: CrmDataset = {
  prospects: [],
  clients: [],
  opportunities: [],
  quotes: [],
  tasks: [],
  appointments: [],
  sav: [],
  stages: [],
  documents: [],
  communications: [],
  invoices: [],
  purchases: [],
  chantiers: [],
  taskTemplates: [],
  users: [],
};

export default function CrmPage({ section = "dashboard" }: Props) {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [data, setData] = useState<CrmDataset>(EMPTY_DATASET);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [modal, setModal] = useState<CrmModalKey | null>(null);
  const [appointmentProspect, setAppointmentProspect] = useState<CrmProspectRow | null>(null);
  const [taskInitialValues, setTaskInitialValues] = useState<Record<string, string> | null>(null);
  const focusedClientId = section === "clients" ? searchParams.get("client") ?? "" : "";

  async function refresh() {
    setLoading(true);
    setError(null);
    try {
      setData(await loadCrmDataset());
    } catch (err: any) {
      setError(err?.message ?? "Erreur chargement CRM.");
      setData(EMPTY_DATASET);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void refresh();
  }, []);

  useEffect(() => {
    if (searchParams.get("action") !== "nouveau-prospect") return;
    setModal("prospect");
    const nextSearchParams = new URLSearchParams(searchParams);
    nextSearchParams.delete("action");
    setSearchParams(nextSearchParams, { replace: true });
  }, [searchParams, setSearchParams]);

  const prospectById = useMemo(() => new Map(data.prospects.map((row) => [row.id, row])), [data.prospects]);
  const clientById = useMemo(() => new Map(data.clients.map((row) => [row.id, row])), [data.clients]);
  const opportunityById = useMemo(() => new Map(data.opportunities.map((row) => [row.id, row])), [data.opportunities]);
  const quoteById = useMemo(() => new Map(data.quotes.map((row) => [row.id, row])), [data.quotes]);
  const projects = useMemo(() => buildProjects(data), [data]);

  useEffect(() => {
    if (loading || searchParams.get("action") !== "nouvelle-relance") return;

    const projectId = searchParams.get("project");
    const project = projectId ? projects.find((item) => item.id === projectId) ?? null : null;
    const nextSearchParams = new URLSearchParams(searchParams);
    nextSearchParams.delete("action");
    nextSearchParams.delete("project");
    setSearchParams(nextSearchParams, { replace: true });

    if (!project) {
      setError("Le projet à relancer n'est plus accessible.");
      return;
    }

    const prospectId = project.prospect?.id ?? "";
    const clientId = prospectId ? "" : project.client?.id ?? "";
    if (!prospectId && !clientId && !project.opportunity?.id) {
      setError("Ce projet ne possède pas de contact commercial à relancer.");
      return;
    }

    setTaskInitialValues({
      type: "relance",
      priorite: "normale",
      statut: "a_faire",
      titre: `Relancer ${project.clientName} - ${project.name}`,
      description: project.nextAction
        ? `Projet : ${project.name}\nAction prévue : ${project.nextAction}`
        : `Projet : ${project.name}`,
      due_at: defaultFollowUpDateTime(),
      ...(prospectId ? { prospect_id: prospectId } : {}),
      ...(clientId ? { client_id: clientId } : {}),
      ...(project.opportunity?.id ? { opportunity_id: project.opportunity.id } : {}),
    });
    setModal("task");
  }, [loading, projects, searchParams, setSearchParams]);

  const agendaProjectPaths = useMemo(() => {
    const pathForRelation = (relation: { opportunity_id: string | null; prospect_id: string | null; client_id: string | null }) => {
      const matches = relation.opportunity_id
        ? projects.filter((item) => item.opportunity?.id === relation.opportunity_id)
        : relation.prospect_id
          ? projects.filter((item) => item.prospect?.id === relation.prospect_id)
          : relation.client_id
            ? projects.filter((item) => item.client?.id === relation.client_id)
            : [];
      const project = matches.length === 1 ? matches[0] : null;
      return project ? `/projets/${project.id}` : null;
    };
    const taskPaths = new Map<string, string>();
    const appointmentPaths = new Map<string, string>();
    for (const task of data.tasks) {
      const path = pathForRelation(task);
      if (path) taskPaths.set(task.id, path);
    }
    for (const appointment of data.appointments) {
      const path = pathForRelation(appointment);
      if (path) appointmentPaths.set(appointment.id, path);
    }
    return { taskPaths, appointmentPaths };
  }, [data.appointments, data.tasks, projects]);

  const projectPathByQuoteId = useMemo(() => {
    const paths = new Map<string, string>();
    for (const project of projects) {
      for (const quote of project.quotes) {
        paths.set(quote.id, `/projets/${project.id}?tab=quotes`);
      }
    }
    return paths;
  }, [projects]);
  const chantierPathByQuoteId = useMemo(() => {
    const paths = new Map<string, string>();
    for (const project of projects) {
      for (const quote of project.quotes) {
        const chantierId =
          quote.chantier_id ??
          project.chantiers.find((chantier) => chantier.crm_quote_id === quote.id)?.id ??
          (project.chantiers.length === 1 ? project.chantiers[0]?.id : null);
        if (chantierId) paths.set(quote.id, `/chantiers/${chantierId}`);
      }
    }
    return paths;
  }, [projects]);
  const activeProspects = data.prospects.filter((row) => !["gagne", "perdu", "archive"].includes(row.statut));
  const now = new Date();
  const weekAgo = new Date(now);
  weekAgo.setDate(now.getDate() - 7);
  const today = now.toISOString().slice(0, 10);

  const kpis = {
    activeProspects: activeProspects.length,
    newProspectsWeek: data.prospects.filter((row) => new Date(row.created_at) >= weekAgo).length,
    quotesPending: data.quotes.filter((row) => !["accepte", "refuse", "expire"].includes(row.statut)).length,
    quotesSigned: data.quotes.filter((row) => row.statut === "accepte").length,
    quotesRefused: data.quotes.filter((row) => row.statut === "refuse").length,
    signedRevenue: data.quotes.filter((row) => row.statut === "accepte").reduce((sum, row) => sum + Number(row.montant_ht ?? 0), 0),
    pipelineRevenue: data.opportunities.filter((row) => row.status === "ouverte").reduce((sum, row) => sum + Number(row.montant_estime ?? 0), 0),
    overdueTasks: data.tasks.filter((row) => row.statut !== "terminee" && row.due_at && row.due_at.slice(0, 10) < today).length,
    appointmentsToday: data.appointments.filter((row) => row.starts_at.slice(0, 10) === today).length,
    chantierRevenue: data.chantiers.filter((row) => row.crm_quote_id).reduce((sum, row) => sum + Number(row.signed_quote_amount_ht ?? 0), 0),
    crmActiveChantiers: data.chantiers.filter((row) => row.crm_quote_id && ["PREPARATION", "EN_COURS", "EN_PAUSE"].includes(row.status)).length,
    crmFinishedChantiers: data.chantiers.filter((row) => row.crm_quote_id && row.status === "TERMINE").length,
  };
  const transformationRate = data.quotes.length ? Math.round((kpis.quotesSigned / data.quotes.length) * 100) : 0;

  async function submitSafely(action: () => Promise<unknown>) {
    setSaving(true);
    setError(null);
    try {
      await action();
      setModal(null);
      setAppointmentProspect(null);
      setTaskInitialValues(null);
      await refresh();
    } catch (err: any) {
      setError(err?.message ?? "Action CRM impossible.");
    } finally {
      setSaving(false);
    }
  }

  function openAppointmentModal(row?: CrmProspectRow) {
    setAppointmentProspect(row ?? null);
    setModal("appointment");
  }

  function clearFocusedClientParam() {
    const nextSearchParams = new URLSearchParams(searchParams);
    nextSearchParams.delete("client");
    setSearchParams(nextSearchParams, { replace: true });
  }

  async function transformQuote(row: CrmQuoteRow) {
    let createdChantierId: string | null = null;
    await submitSafely(async () => {
      const prospect = row.prospect_id ? prospectById.get(row.prospect_id) ?? null : null;
      const client = row.client_id ? clientById.get(row.client_id) ?? null : null;
      const opportunity = row.opportunity_id ? opportunityById.get(row.opportunity_id) ?? null : null;
      const chantier = await transformAcceptedQuoteToChantier({ quote: row, prospect, client, opportunity });
      createdChantierId = chantier.id;
    });
    if (createdChantierId) {
      navigate(`/chantiers/${createdChantierId}/preparation`);
    }
  }

  async function createDraftQuoteAndOpen() {
    navigate("/projets?devis=nouveau");
  }

  async function downloadQuote(row: CrmQuoteRow) {
    setError(null);
    try {
      const engine = await loadCrmQuoteEngineData(row.id);
      downloadCrmQuotePdf({
        quote: engine.quote,
        client: row.client_id ? clientById.get(row.client_id) ?? null : null,
        prospect: row.prospect_id ? prospectById.get(row.prospect_id) ?? null : null,
        lots: engine.lots,
        items: engine.items,
      });
    } catch (err: any) {
      setError(err?.message ?? "Generation PDF impossible.");
    }
  }

  return (
    <div className="bt-page">
      <CrmHeader section={section} onRefresh={refresh} onCreateProspect={() => setModal("prospect")} onCreateQuote={createDraftQuoteAndOpen} />
      {error ? <ErrorAlert message={error} /> : null}
      {loading ? (
        <LoadingState label="Chargement du CRM..." />
      ) : section === "dashboard" ? (
        <CrmDashboardSection data={data} kpis={kpis} transformationRate={transformationRate} prospectById={prospectById} clientById={clientById} quoteById={quoteById} setModal={setModal} setError={setError} />
      ) : section === "prospects" ? (
        <CrmProspectsSection rows={data.prospects} users={data.users} query={query} setQuery={setQuery} onCreate={() => setModal("prospect")} onConvert={(row) => submitSafely(async () => convertProspectToClient(row))} onStatus={(row, statut) => submitSafely(async () => updateCrmProspect(row.id, { statut }))} onTask={(row) => submitSafely(async () => createCrmTask({ prospect_id: row.id, type: "relance", titre: `Relancer ${entityLabel(row)}`, due_at: new Date().toISOString() }))} onCreateAppointment={openAppointmentModal} onCreateQuote={createDraftQuoteAndOpen} onUpdate={(row, patch) => submitSafely(async () => updateCrmProspect(row.id, patch))} />
      ) : section === "clients" ? (
        <CrmClientsSection rows={data.clients} chantiers={data.chantiers} quotes={data.quotes} invoices={data.invoices} documents={data.documents} query={query} setQuery={setQuery} focusedClientId={focusedClientId} onFocusedClientClear={clearFocusedClientParam} onCreate={() => setModal("client")} />
      ) : section === "quotes" ? (
        <CrmQuotesSection rows={data.quotes} prospectById={prospectById} clientById={clientById} opportunityById={opportunityById} users={data.users} projectPathByQuoteId={projectPathByQuoteId} chantierPathByQuoteId={chantierPathByQuoteId} onCreate={createDraftQuoteAndOpen} onStatus={(row, statut) => submitSafely(async () => updateCrmQuote(row.id, { statut }))} onTransform={transformQuote} onPdf={downloadQuote} />
      ) : section === "invoices" ? (
        <CrmInvoicesSection rows={data.invoices} clients={clientById} />
      ) : section === "purchases" ? (
        <CrmPurchasesSection rows={data.purchases} chantiers={data.chantiers} onCreate={() => setModal("purchase")} />
      ) : section === "contacts" ? (
        <CrmContactsSection prospects={data.prospects} clients={data.clients} />
      ) : section === "resources" ? (
        <CrmResourcesSection templates={data.taskTemplates} />
      ) : section === "library" ? (
        <CrmLibrarySection templates={data.taskTemplates} />
      ) : section === "agenda" ? (
        <CrmAgendaSection
          tasks={data.tasks}
          appointments={data.appointments}
          projectPathByTaskId={agendaProjectPaths.taskPaths}
          projectPathByAppointmentId={agendaProjectPaths.appointmentPaths}
          onTask={() => {
            setTaskInitialValues(null);
            setModal("task");
          }}
          onAppointment={() => setModal("appointment")}
          onDone={(row) => submitSafely(async () => updateCrmTask(row.id, { statut: "terminee" }))}
          onReschedule={(row, dueAt) =>
            submitSafely(async () => updateCrmTask(row.id, { due_at: dueAt, statut: "a_faire", completed_at: null }))
          }
          onCancel={(row) =>
            submitSafely(async () => updateCrmTask(row.id, { statut: "annulee", completed_at: null }))
          }
          actionBusy={saving}
        />
      ) : section === "stats" ? (
        <CrmStatsSection data={data} kpis={kpis} transformationRate={transformationRate} />
      ) : (
        <CrmSettingsSection stages={data.stages} />
      )}

      <Suspense fallback={null}>
        {modal === "prospect" ? <CrmProspectDialog saving={saving} onClose={() => setModal(null)} onSubmit={(payload) => submitSafely(() => createProspectWithInitialOpportunity(payload))} /> : null}
        {modal === "client" ? <CrmClientDialog saving={saving} onClose={() => setModal(null)} onSubmit={(payload) => submitSafely(() => createCrmClient(payload))} /> : null}
        {modal === "task" ? <CrmTaskDialog data={data} saving={saving} initialValues={taskInitialValues ?? undefined} onClose={() => { setModal(null); setTaskInitialValues(null); }} onSubmit={(payload) => submitSafely(() => createCrmTask(payload))} /> : null}
        {modal === "appointment" ? <CrmAppointmentDialog data={data} saving={saving} initialProspect={appointmentProspect} onClose={() => { setModal(null); setAppointmentProspect(null); }} onSubmit={(payload) => submitSafely(() => createCrmAppointment(payload))} /> : null}
        {modal === "document" ? <CrmDocumentDialog data={data} saving={saving} onClose={() => setModal(null)} onSubmit={(payload) => submitSafely(() => createCrmDocument(payload))} /> : null}
        {modal === "purchase" ? <CrmPurchaseDialog data={data} saving={saving} onClose={() => setModal(null)} onSubmit={(payload) => submitSafely(() => createCrmPurchase(payload))} /> : null}
      </Suspense>
    </div>
  );
}
