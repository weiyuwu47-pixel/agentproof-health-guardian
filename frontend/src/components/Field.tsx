type FieldProps = {
  label: string;
  value: string;
};

export function Field({ label, value }: FieldProps) {
  return (
    <div className="rounded-lg bg-slate-50 p-3">
      <div className="mb-1 text-xs font-medium uppercase tracking-wide text-slate-500">{label}</div>
      <div className="break-all font-mono text-sm text-slate-900">{value}</div>
    </div>
  );
}
