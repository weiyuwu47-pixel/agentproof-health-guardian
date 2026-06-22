import type { ReactNode } from "react";

type CardProps = {
  title: string;
  eyebrow?: string;
  children: ReactNode;
  className?: string;
};

export function Card({ title, eyebrow, children, className = "" }: CardProps) {
  return (
    <section className={`rounded-xl border border-slate-200 bg-white p-6 shadow-panel ${className}`}>
      {eyebrow ? (
        <div className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-ocean">
          {eyebrow}
        </div>
      ) : null}
      <h2 className="mb-5 text-xl font-semibold text-ink">{title}</h2>
      {children}
    </section>
  );
}
