import type { ProjectMetric } from "@portfolio/contracts";
import "./AtAGlance.css";

type AtAGlanceProps = {
  metrics: readonly ProjectMetric[];
};

export function AtAGlance({ metrics }: AtAGlanceProps) {
  if (metrics.length === 0) {
    return null;
  }

  return (
    <section className="at-a-glance" aria-label="At a glance">
      <dl>
        {metrics.map((metric) => (
          <div key={metric.label}>
            <dt>{metric.label}</dt>
            <dd>{metric.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
