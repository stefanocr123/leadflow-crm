import { memo } from "react";

import LeadCard from "../components/LeadCard";
import type { Lead, Stage } from "../api/client";
import type { TranslationKey } from "../i18n/translations";

type PipelineViewProps = {
  groupedLeads: Array<{ stage: Stage; leads: Lead[] }>;
  stages: Stage[];
  stageName: (stage: Stage) => string;
  whatsappUrl: (lead: Lead) => string;
  onMove: (leadId: number, stageId: number) => void;
  t: (key: TranslationKey) => string;
};

function PipelineView({ groupedLeads, stageName, whatsappUrl, onMove, t }: PipelineViewProps) {
  return (
    <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 max-w-[1500px] mx-auto min-w-[1120px]">
      {groupedLeads.map(({ stage, leads: stageLeads }) => (
        <div className="flex flex-col gap-3 p-3 min-h-[560px] rounded-2xl bg-white/40 backdrop-blur-2xl border border-line" key={stage.id}>
          <div className="flex items-center justify-between px-1 pb-2 text-gray-800">
            <strong className="text-sm font-semibold">{stageName(stage)}</strong>
            <span className="text-[0.7rem] font-bold px-2 py-0.5 rounded-lg bg-white border border-line text-blue">
              {stageLeads.length}
            </span>
          </div>
          {stageLeads.length === 0 && (
            <p className="p-4 text-center text-muted text-sm font-medium rounded-2xl border border-dashed border-line bg-white/30">
              {t("noLeads")}
            </p>
          )}
          {stageLeads.map((lead) => (
            <LeadCard
              key={lead.id}
              lead={lead}
              stages={groupedLeads.map((g) => g.stage)}
              stageName={stageName}
              whatsappUrl={whatsappUrl}
              onMove={onMove}
              whatsappLabel={t("whatsapp")}
            />
          ))}
        </div>
      ))}
    </section>
  );
}

export default memo(PipelineView);
