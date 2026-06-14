import { memo } from "react";
import { MessageCircle } from "lucide-react";

import type { Lead, Stage } from "../api/client";

type LeadCardProps = {
  lead: Lead;
  stages: Stage[];
  stageName: (stage: Stage) => string;
  whatsappUrl: (lead: Lead) => string;
  onMove: (leadId: number, stageId: number) => void;
  whatsappLabel: string;
};

function LeadCard({ lead, stages, stageName, whatsappUrl, onMove, whatsappLabel }: LeadCardProps) {
  return (
    <article className="p-4 relative group transition-all duration-300 ease-apple rounded-2xl bg-panel backdrop-blur-3xl border border-white/60 shadow-sm hover:bg-white/90 hover:border-blue/15 hover:shadow-md hover:-translate-y-1">
      <div className="mb-3">
        <strong className="text-ink text-base font-semibold block leading-tight">{lead.name}</strong>
        <span className="text-muted text-xs font-medium">
          {lead.source ?? "Direct"} · {lead.phone}
        </span>
      </div>
      <small className="inline-block text-[0.7rem] font-bold uppercase px-2 py-1 rounded-lg bg-white/60 border border-line text-gray-600 mb-3">
        ${Number(lead.estimated_value).toLocaleString()}
      </small>
      <p className="text-muted text-sm leading-relaxed mb-4 line-clamp-3">{lead.notes}</p>
      <div className="grid grid-cols-2 gap-2.5">
        <a className="secondary flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-sm font-medium bg-white/60 border border-line text-gray-600 hover:bg-white transition-all duration-300 ease-apple hover:-translate-y-0.5" href={whatsappUrl(lead)} target="_blank" rel="noreferrer">
          <MessageCircle size={16} />
          {whatsappLabel}
        </a>
        <select
          className="bg-white/60 border border-line rounded-xl text-ink text-sm px-3 py-2 outline-none transition-all duration-300 ease-apple focus:bg-white focus:border-blue/30 focus:ring-4 focus:ring-blue/10"
          value={lead.stage_id}
          onChange={(event) => onMove(lead.id, Number(event.target.value))}
        >
          {stages.map((stage) => (
            <option value={stage.id} key={stage.id}>
              {stageName(stage)}
            </option>
          ))}
        </select>
      </div>
    </article>
  );
}

export default memo(LeadCard);
