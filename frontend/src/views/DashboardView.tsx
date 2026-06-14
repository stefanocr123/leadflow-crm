import { memo } from "react";

import Metric from "../components/Metric";
import Skeleton from "../components/Skeleton";
import type { DashboardReport } from "../api/client";
import type { TranslationKey } from "../i18n/translations";

type DashboardViewProps = {
  dashboard: DashboardReport | null;
  t: (key: TranslationKey) => string;
};

function DashboardView({ dashboard, t }: DashboardViewProps) {
  if (!dashboard) {
    return (
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 max-w-[1500px] mx-auto">
        {[0, 1, 2, 3, 4].map((i) => (
          <article className="p-5 relative rounded-2xl bg-panel backdrop-blur-3xl border border-white/60 shadow-sm overflow-hidden grid gap-3 min-h-[140px]" key={i}>
            <Skeleton width={32} height={32} radius={8} />
            <Skeleton width="60%" height="0.9rem" />
            <Skeleton width="40%" height="2.2rem" />
          </article>
        ))}
      </section>
    );
  }

  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 max-w-[1500px] mx-auto">
      <Metric label={t("totalLeads")} value={dashboard.total_leads} tone="blue" />
      <Metric label={t("wonLeads")} value={dashboard.won_leads} tone="success" />
      <Metric label={t("lostLeads")} value={dashboard.lost_leads} tone="muted" />
      <Metric label={t("pendingFollowUps")} value={dashboard.open_follow_ups} tone="amber" />
      <Metric label={t("overdue")} value={dashboard.overdue_follow_ups} tone="danger" />
    </section>
  );
}

export default memo(DashboardView);
