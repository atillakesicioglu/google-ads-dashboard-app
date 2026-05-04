import { ReactNode } from "react";

interface MetricCardProps {
  label: string;
  value: string;
  hint: string;
  accent: "teal" | "orange" | "red" | "blue";
  icon: ReactNode;
}

export function MetricCard({ label, value, hint, accent, icon }: MetricCardProps) {
  return (
    <section className={`metric-card metric-card--${accent}`}>
      <div className="metric-card__icon">{icon}</div>
      <div className="metric-card__body">
        <span className="eyebrow">{label}</span>
        <strong>{value}</strong>
        <p>{hint}</p>
      </div>
    </section>
  );
}
