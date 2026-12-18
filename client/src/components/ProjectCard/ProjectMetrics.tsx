import type { ProjectMetric } from "@portfolio/contracts";
import "./ProjectMetrics.css";

type ProjectMetricsProps = {
  metrics?: readonly ProjectMetric[];
  className?: string;
};

export function ProjectMetrics({ metrics, className }: ProjectMetricsProps) {
  if (!metrics || metrics.length === 0) {
    return null;
  }

  return (
    <dl className={className}>
      {metrics.map((metric) => (
        <div key={metric.label} className="work-metric">
          <dt>{metric.label}</dt>
          <dd>{metric.value}</dd>
        </div>
      ))}
    </dl>
  );
}
