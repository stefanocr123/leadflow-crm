import { memo } from "react";
import type { FormEvent } from "react";
import { Plus } from "lucide-react";

import Field from "../components/Field";
import LeadCard from "../components/LeadCard";
import type { Lead, Stage } from "../api/client";
import type { TranslationKey } from "../i18n/translations";

type LeadForm = {
  name: string;
  phone: string;
  source: string;
  estimated_value: string;
  notes: string;
  stage_id: string;
};

type LeadsViewProps = {
  leads: Lead[];
  stages: Stage[];
  leadForm: LeadForm;
  setLeadForm: (updater: (prev: LeadForm) => LeadForm) => void;
  stageName: (stage: Stage) => string;
  whatsappUrl: (lead: Lead) => string;
  onCreate: (event: FormEvent<HTMLFormElement>) => void;
  onMove: (leadId: number, stageId: number) => void;
  t: (key: TranslationKey) => string;
};

function LeadsView({
  leads,
  stages,
  leadForm,
  setLeadForm,
  stageName,
  whatsappUrl,
  onCreate,
  onMove,
  t,
}: LeadsViewProps) {
  return (
    <section className="split-view">
      <form className="panel" onSubmit={onCreate}>
        <h2>
          <Plus size={18} />
          {t("newLead")}
        </h2>
        <Field label={t("name")} value={leadForm.name} onChange={(value) => setLeadForm((p) => ({ ...p, name: value }))} />
        <Field label={t("phone")} value={leadForm.phone} onChange={(value) => setLeadForm((p) => ({ ...p, phone: value }))} />
        <Field label={t("source")} value={leadForm.source} onChange={(value) => setLeadForm((p) => ({ ...p, source: value }))} />
        <Field
          label={t("value")}
          value={leadForm.estimated_value}
          type="number"
          onChange={(value) => setLeadForm((p) => ({ ...p, estimated_value: value }))}
        />
        <label>
          {t("stage")}
          <select
            value={leadForm.stage_id}
            onChange={(event) => setLeadForm((p) => ({ ...p, stage_id: event.target.value }))}
            required
          >
            <option value="" disabled>
              -- Seleccionar --
            </option>
            {stages.map((stage) => (
              <option value={stage.id} key={stage.id}>
                {stageName(stage)}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t("notes")}
          <textarea
            value={leadForm.notes}
            onChange={(event) => setLeadForm((p) => ({ ...p, notes: event.target.value }))}
          />
        </label>
        <button className="primary">{t("saveLead")}</button>
      </form>
      <div className="list-panel">
        {leads.map((lead) => (
          <LeadCard
            key={lead.id}
            lead={lead}
            stages={stages}
            stageName={stageName}
            whatsappUrl={whatsappUrl}
            onMove={onMove}
            whatsappLabel={t("whatsapp")}
          />
        ))}
      </div>
    </section>
  );
}

export default memo(LeadsView);
