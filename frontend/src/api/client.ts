const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000/api";

export type Language = "es" | "en";

export type Business = {
  id: number;
  name: string;
  plan_code: string;
};

export type User = {
  id: number;
  business_id: number;
  full_name: string;
  email: string;
  preferred_language: Language;
  business: Business;
};

export type Stage = {
  id: number;
  name_es: string;
  name_en: string;
  category: "open" | "won" | "lost";
  position: number;
};

export type Lead = {
  id: number;
  business_id: number;
  stage_id: number;
  name: string;
  phone: string;
  source: string | null;
  estimated_value: number;
  notes: string | null;
  next_follow_up_at: string | null;
  stage: Stage;
  created_at: string;
  updated_at: string;
};

export type FollowUp = {
  id: number;
  business_id: number;
  lead_id: number;
  title: string;
  due_at: string;
  completed: boolean;
  completed_at: string | null;
  lead: Lead;
};

export type DashboardReport = {
  total_leads: number;
  won_leads: number;
  lost_leads: number;
  open_follow_ups: number;
  overdue_follow_ups: number;
  leads_by_stage: Array<Stage & { stage_id: number; total: number }>;
};

type RequestOptions = {
  token?: string;
  method?: string;
  body?: unknown;
};

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    method: options.method ?? "GET",
    headers: {
      "Content-Type": "application/json",
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: "Request failed" }));
    throw new Error(error.detail ?? "Request failed");
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

export const api = {
  register: (payload: {
    full_name: string;
    email: string;
    password: string;
    business_name: string;
    preferred_language: Language;
  }) =>
    request<{ access_token: string; user: User }>("/auth/register", {
      method: "POST",
      body: payload,
    }),
  login: (payload: { email: string; password: string }) =>
    request<{ access_token: string; user: User }>("/auth/login", {
      method: "POST",
      body: payload,
    }),
  updateLanguage: (token: string, preferred_language: Language) =>
    request<User>("/auth/me", {
      token,
      method: "PATCH",
      body: { preferred_language },
    }),
  stages: (token: string) => request<Stage[]>("/pipeline/stages", { token }),
  leads: (token: string) => request<Lead[]>("/leads", { token }),
  createLead: (
    token: string,
    payload: {
      name: string;
      phone: string;
      source?: string;
      estimated_value: number;
      notes?: string;
      next_follow_up_at?: string | null;
      stage_id?: number;
    },
  ) => request<Lead>("/leads", { token, method: "POST", body: payload }),
  moveLead: (token: string, leadId: number, stageId: number) =>
    request<Lead>(`/leads/${leadId}/stage`, {
      token,
      method: "PATCH",
      body: { stage_id: stageId },
    }),
  followUps: (token: string) => request<FollowUp[]>("/follow-ups?completed=false", { token }),
  createFollowUp: (token: string, payload: { lead_id: number; title: string; due_at: string }) =>
    request<FollowUp>("/follow-ups", { token, method: "POST", body: payload }),
  completeFollowUp: (token: string, followUpId: number) =>
    request<FollowUp>(`/follow-ups/${followUpId}/complete`, { token, method: "PATCH" }),
  dashboard: (token: string) => request<DashboardReport>("/reports/dashboard", { token }),
};
