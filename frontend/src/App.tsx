import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import {
  IconDashboard,
  IconCheck,
  IconPipeline,
  IconLogOut,
  IconMessage,
  IconUsers,
} from "./components/Icons";

import { api, DashboardReport, FollowUp, Language, Lead, Stage, User } from "./api/client";
import Field from "./components/Field";
import LanguageSwitch from "./components/LanguageSwitch";
import NavButton from "./components/NavButton";
import Skeleton from "./components/Skeleton";
import { TranslationKey, translations } from "./i18n/translations";

const Landing = lazy(() => import("./landing/Landing"));
const DashboardView = lazy(() => import("./views/DashboardView"));
const PipelineView = lazy(() => import("./views/PipelineView"));
const LeadsView = lazy(() => import("./views/LeadsView"));
const FollowUpsView = lazy(() => import("./views/FollowUpsView"));

type AuthMode = "login" | "register";
type View = "dashboard" | "pipeline" | "leads" | "followUps";

type LeadFormState = {
  name: string;
  phone: string;
  source: string;
  estimated_value: string;
  notes: string;
  stage_id: string;
};

type FollowUpFormState = {
  lead_id: string;
  title: string;
  due_at: string;
};

function readStoredUser(): User | null {
  try {
    const raw = localStorage.getItem("leadflow_user");
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
}

function readStoredToken(): string | null {
  try {
    return localStorage.getItem("leadflow_token");
  } catch {
    return null;
  }
}

function readStoredLanguage(fallback: User | null): Language {
  try {
    const stored = localStorage.getItem("leadflow_language") as Language | null;
    if (stored === "es" || stored === "en") return stored;
  } catch {
    /* ignore */
  }
  return fallback?.preferred_language ?? "es";
}

function App() {
  const [token, setToken] = useState<string | null>(readStoredToken);
  const [user, setUser] = useState<User | null>(readStoredUser);
  const [language, setLanguage] = useState<Language>(() => readStoredLanguage(readStoredUser()));
  const [authMode, setAuthMode] = useState<AuthMode>("login");
  const [showLanding, setShowLanding] = useState<boolean>(!readStoredToken());
  const [view, setView] = useState<View>("dashboard");
  const [stages, setStages] = useState<Stage[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [followUps, setFollowUps] = useState<FollowUp[]>([]);
  const [dashboard, setDashboard] = useState<DashboardReport | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const t = useCallback(
    (key: TranslationKey) => translations[language][key],
    [language],
  );

  const defaultStageId = stages[0]?.id;
  const [authForm, setAuthForm] = useState({
    full_name: "",
    business_name: "",
    email: "",
    password: "",
  });
  const [leadForm, setLeadForm] = useState<LeadFormState>({
    name: "",
    phone: "",
    source: "Instagram",
    estimated_value: "0",
    notes: "",
    stage_id: "",
  });
  const [followUpForm, setFollowUpForm] = useState<FollowUpFormState>({
    lead_id: "",
    title: "",
    due_at: "",
  });

  const groupedLeads = useMemo(
    () =>
      stages.map((stage) => ({
        stage,
        leads: leads.filter((lead) => lead.stage_id === stage.id),
      })),
    [leads, stages],
  );

  async function loadWorkspace(activeToken = token) {
    if (!activeToken) return;
    const [nextStages, nextLeads, nextFollowUps, nextDashboard] = await Promise.all([
      api.stages(activeToken),
      api.leads(activeToken),
      api.followUps(activeToken),
      api.dashboard(activeToken),
    ]);
    setStages(nextStages);
    setLeads(nextLeads);
    setFollowUps(nextFollowUps);
    setDashboard(nextDashboard);
  }

  useEffect(() => {
    if (token) {
      loadWorkspace().catch((err) => setError(err.message));
    }
  }, [token]);

  async function handleAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response =
        authMode === "register"
          ? await api.register({
              ...authForm,
              preferred_language: language,
            })
          : await api.login({ email: authForm.email, password: authForm.password });
      setToken(response.access_token);
      setUser(response.user);
      setLanguage(response.user.preferred_language);
      localStorage.setItem("leadflow_token", response.access_token);
      localStorage.setItem("leadflow_user", JSON.stringify(response.user));
      await loadWorkspace(response.access_token);
    } catch {
      setError(t("authError"));
    } finally {
      setLoading(false);
    }
  }

  async function changeLanguage(nextLanguage: Language) {
    if (nextLanguage === language) return;
    setLanguage(nextLanguage);
    try {
      localStorage.setItem("leadflow_language", nextLanguage);
    } catch {
      /* ignore quota / disabled storage */
    }
    if (token && user) {
      const nextUser = await api.updateLanguage(token, nextLanguage);
      setUser(nextUser);
      try {
        localStorage.setItem("leadflow_user", JSON.stringify(nextUser));
      } catch {
        /* ignore */
      }
    }
  }

  async function createLead(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token) return;
    await api.createLead(token, {
      name: leadForm.name,
      phone: leadForm.phone,
      source: leadForm.source,
      estimated_value: Number(leadForm.estimated_value || 0),
      notes: leadForm.notes,
      stage_id: Number(leadForm.stage_id || defaultStageId),
    });
    setLeadForm({
      name: "",
      phone: "",
      source: "Instagram",
      estimated_value: "0",
      notes: "",
      stage_id: "",
    });
    await loadWorkspace();
  }

  async function moveLead(leadId: number, stageId: number) {
    if (!token) return;
    await api.moveLead(token, leadId, stageId);
    await loadWorkspace();
  }

  async function createFollowUp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token) return;
    await api.createFollowUp(token, {
      lead_id: Number(followUpForm.lead_id),
      title: followUpForm.title,
      due_at: new Date(followUpForm.due_at).toISOString(),
    });
    setFollowUpForm({ lead_id: "", title: "", due_at: "" });
    await loadWorkspace();
  }

  async function completeFollowUp(followUpId: number) {
    if (!token) return;
    await api.completeFollowUp(token, followUpId);
    await loadWorkspace();
  }

  function logout() {
    setToken(null);
    setUser(null);
    localStorage.removeItem("leadflow_token");
    localStorage.removeItem("leadflow_user");
  }

  const whatsappUrl = useCallback(
    (lead: Lead) => {
      const phone = lead.phone.replace(/\D/g, "");
      const message =
        language === "es"
          ? `Hola ${lead.name}, te escribo para darte seguimiento.`
          : `Hi ${lead.name}, I am following up with you.`;
      return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
    },
    [language],
  );

  const stageName = useCallback(
    (stage: Stage) => (language === "es" ? stage.name_es : stage.name_en),
    [language],
  );

  if (!token || !user) {
    if (showLanding) {
      return (
        <Suspense
          fallback={
            <main className="grid items-center gap-14 px-[8vw] py-14 min-h-screen overflow-hidden relative">
              <section className="relative z-10 animate-riseIn">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-ink text-white border border-white/20 shadow-lg">
                  <IconMessage width={32} height={32} />
                </div>
                <h1 className="text-7xl font-bold leading-tight text-ink mt-6 mb-4 max-w-[640px] tracking-tight">
                  {t("app")}
                </h1>
                <p className="text-lg font-medium text-muted mb-7 max-w-[480px]">
                  {t("tagline")}
                </p>
                <Skeleton width="180px" height="36px" radius="8px" />
              </section>
            </main>
          }
        >
          <Landing
            language={language}
            onChangeLanguage={changeLanguage}
            onGoToLogin={(mode) => {
              setAuthMode(mode);
              setShowLanding(false);
            }}
          />
        </Suspense>
      );
    }
    return (
      <main className="grid items-center gap-14 px-[8vw] py-14 min-h-screen overflow-hidden relative">
        <section className="relative z-10 animate-riseIn">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-ink text-white border border-white/20 shadow-lg">
            <IconMessage width={32} height={32} />
          </div>
          <h1 className="text-7xl font-bold leading-tight text-ink mt-6 mb-4 max-w-[640px] tracking-tight">
            {t("app")}
          </h1>
          <p className="text-lg font-medium text-muted mb-7 max-w-[480px]">
            {t("tagline")}
          </p>
          <LanguageSwitch language={language} onChange={changeLanguage} />
        </section>

        <form className="p-6 rounded-2xl bg-panel backdrop-blur-3xl border border-white/60 shadow-sm grid gap-4 animate-riseIn [animation-delay:110ms] relative z-10" onSubmit={handleAuth}>
          <div className="inline-flex items-center p-1 gap-1 rounded-xl bg-gray-200/60 border border-white/50 w-full">
            <button type="button" className={`flex-1 py-1.5 px-3 rounded-lg text-sm font-semibold transition-all ${authMode === "login" ? "bg-white text-blue shadow-sm" : "text-gray-500"}`} onClick={() => setAuthMode("login")}>
              {t("login")}
            </button>
            <button
              type="button"
              className={`flex-1 py-1.5 px-3 rounded-lg text-sm font-semibold transition-all ${authMode === "register" ? "bg-white text-blue shadow-sm" : "text-gray-500"}`}
              onClick={() => setAuthMode("register")}
            >
              {t("register")}
            </button>
          </div>

          {authMode === "register" && (
            <>
              <Field label={t("fullName")} value={authForm.full_name} onChange={(value) => setAuthForm({ ...authForm, full_name: value })} />
              <Field
                label={t("businessName")}
                value={authForm.business_name}
                onChange={(value) => setAuthForm({ ...authForm, business_name: value })}
              />
            </>
          )}
          <Field label={t("email")} value={authForm.email} type="email" onChange={(value) => setAuthForm({ ...authForm, email: value })} />
          <Field
            label={t("password")}
            value={authForm.password}
            type="password"
            onChange={(value) => setAuthForm({ ...authForm, password: value })}
          />
          {error && <p className="text-red font-medium text-sm m-0">{error}</p>}
          <button className="primary w-full py-3 rounded-xl bg-ink text-white font-semibold hover:bg-gray-800 transition-all duration-300" disabled={loading}>
            {authMode === "register" ? t("register") : t("login")}
          </button>
        </form>
      </main>
    );
  }

  const viewFallback = (
    <div className="grid gap-3 p-5 rounded-2xl bg-panel border border-white/60" aria-busy="true">
      <Skeleton width="100%" height="120px" radius="12px" />
    </div>
  );

  return (
    <main className="grid grid-cols-[280px_1fr] min-h-screen relative">
      <aside className="sticky top-0 h-screen p-6 flex flex-col gap-6 bg-white/50 backdrop-blur-3xl border-r border-line">
        <div className="flex items-center gap-3 min-w-0">
          <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-ink text-white border border-white/20 shadow-md">
            <IconMessage width={20} height={20} />
          </div>
          <div className="overflow-hidden">
            <strong className="block text-base font-semibold leading-tight">{t("app")}</strong>
            <span className="block text-xs text-muted truncate font-medium">{user.business.name}</span>
          </div>
        </div>
        <nav className="grid gap-1.5">
          <NavButton icon={<IconDashboard width={18} height={18} />} active={view === "dashboard"} onClick={() => setView("dashboard")} label={t("dashboard")} />
          <NavButton icon={<IconPipeline width={18} height={18} />} active={view === "pipeline"} onClick={() => setView("pipeline")} label={t("pipeline")} />
          <NavButton icon={<IconUsers width={18} height={18} />} active={view === "leads"} onClick={() => setView("leads")} label={t("leads")} />
          <NavButton icon={<IconCheck width={18} height={18} />} active={view === "followUps"} onClick={() => setView("followUps")} label={t("followUps")} />
        </nav>
        <div className="mt-auto flex flex-col gap-6">
          <LanguageSwitch language={language} onChange={changeLanguage} />
          <button className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium bg-white/60 border border-line text-gray-600 hover:bg-white transition-all duration-300" onClick={logout}>
            <IconLogOut width={18} height={18} />
            {t("logout")}
          </button>
        </div>
      </aside>

      <section className="p-9 overflow-auto animate-fadeIn">
        <header className="flex items-center justify-between max-w-[1500px] mx-auto mb-6">
          <div>
            <h1 className="text-4xl font-bold text-ink leading-tight tracking-tight">{t(view)}</h1>
            <p className="text-muted font-medium text-sm mt-1">{user.full_name}</p>
          </div>
          <span className="px-2.5 py-1 rounded-lg bg-white/60 border border-line text-gray-600 text-[0.7rem] font-bold uppercase tracking-wider">
            {user.business.plan_code}
          </span>
        </header>

        {view === "dashboard" && (
          <Suspense fallback={viewFallback}>
            <DashboardView dashboard={dashboard} t={t} />
          </Suspense>
        )}

        {view === "pipeline" && (
          <Suspense fallback={viewFallback}>
            <PipelineView
              groupedLeads={groupedLeads}
              stages={stages}
              stageName={stageName}
              whatsappUrl={whatsappUrl}
              onMove={moveLead}
              t={t}
            />
          </Suspense>
        )}

        {view === "leads" && (
          <Suspense fallback={viewFallback}>
            <LeadsView
              leads={leads}
              stages={stages}
              leadForm={leadForm}
              setLeadForm={setLeadForm}
              stageName={stageName}
              whatsappUrl={whatsappUrl}
              onCreate={createLead}
              onMove={moveLead}
              t={t}
            />
          </Suspense>
        )}

        {view === "followUps" && (
          <Suspense fallback={viewFallback}>
            <FollowUpsView
              followUps={followUps}
              leads={leads}
              followUpForm={followUpForm}
              setFollowUpForm={setFollowUpForm}
              onCreate={createFollowUp}
              onComplete={completeFollowUp}
              t={t}
              language={language}
            />
          </Suspense>
        )}
      </section>
    </main>
  );
}

export default App;
