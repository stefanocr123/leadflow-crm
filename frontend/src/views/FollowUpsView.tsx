import { memo } from "react";
import type { FormEvent } from "react";
import { CheckCircle2 } from "lucide-react";

import Field from "../components/Field";
import type { FollowUp, Lead } from "../api/client";
import type { TranslationKey } from "../i18n/translations";

type FollowUpForm = {
  lead_id: string;
  title: string;
  due_at: string;
};

type FollowUpsViewProps = {
  followUps: FollowUp[];
  leads: Lead[];
  followUpForm: FollowUpForm;
  setFollowUpForm: (updater: (prev: FollowUpForm) => FollowUpForm) => void;
  onCreate: (event: FormEvent<HTMLFormElement>) => void;
  onComplete: (followUpId: number) => void;
  t: (key: TranslationKey) => string;
  language: string;
};

function FollowUpsView({
  followUps,
  leads,
  followUpForm,
  setFollowUpForm,
  onCreate,
  onComplete,
  t,
  language,
}: FollowUpsViewProps) {
  return (
    <section className="split-view">
      <form className="panel" onSubmit={onCreate}>
        <h2>{t("createFollowUp")}</h2>
        <label>
          {t("leads")}
          <select
            value={followUpForm.lead_id}
            onChange={(event) => setFollowUpForm((p) => ({ ...p, lead_id: event.target.value }))}
            required
          >
            <option value="" disabled>
              -- Seleccionar --
            </option>
            {leads.map((lead) => (
              <option value={lead.id} key={lead.id}>
                {lead.name}
              </option>
            ))}
          </select>
        </label>
        <Field
          label={t("followUpTitle")}
          value={followUpForm.title}
          onChange={(value) => setFollowUpForm((p) => ({ ...p, title: value }))}
        />
        <Field
          label={t("dueAt")}
          value={followUpForm.due_at}
          type="datetime-local"
          onChange={(value) => setFollowUpForm((p) => ({ ...p, due_at: value }))}
        />
        <button className="primary">{t("createFollowUp")}</button>
      </form>
      <div className="list-panel">
        {followUps.length === 0 && <p className="empty">{t("noFollowUps")}</p>}
        {followUps.map((followUp) => (
          <article className="lead-card" key={followUp.id}>
            <strong>{followUp.title}</strong>
            <span>{followUp.lead.name}</span>
            <small>{new Date(followUp.due_at).toLocaleString(language)}</small>
            <button className="secondary" onClick={() => onComplete(followUp.id)}>
              <CheckCircle2 size={16} />
              {t("complete")}
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}

export default memo(FollowUpsView);
