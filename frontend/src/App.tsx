import { Card } from "./components/Card";
import { Field } from "./components/Field";
import { demoProof } from "./data/demoProof";

function Badge({ children, tone = "green" }: { children: string; tone?: "green" | "amber" }) {
  const classes =
    tone === "green"
      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
      : "border-amber-200 bg-amber-50 text-amber-800";
  return (
    <span className={`inline-flex rounded-full border px-3 py-1 text-sm font-semibold ${classes}`}>
      {children}
    </span>
  );
}

function ListBlock({ title, items, tone }: { title: string; items: string[]; tone: "green" | "red" }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
      <div className={`mb-3 text-sm font-semibold ${tone === "green" ? "text-emerald-700" : "text-rose-700"}`}>
        {title}
      </div>
      <ul className="space-y-2">
        {items.map((item) => (
          <li key={item} className="flex items-center gap-2 font-mono text-sm text-slate-800">
            <span className={`h-2 w-2 rounded-full ${tone === "green" ? "bg-emerald-500" : "bg-rose-500"}`} />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function App() {
  const { agentIdentity, permissionScope, summary, proof, verificationChecks } = demoProof;

  return (
    <main className="min-h-screen bg-[#f5fbfc] text-slate-900">
      <section className="relative overflow-hidden bg-ink px-6 py-12 text-white">
        <div className="absolute right-[-120px] top-[-140px] h-96 w-96 rounded-full bg-ocean/40" />
        <div className="absolute bottom-[-180px] left-[45%] h-80 w-80 rounded-full bg-proof/20" />
        <div className="relative mx-auto max-w-7xl">
          <div className="mb-5 inline-flex rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-semibold text-mint">
            Verifiable Agent Workflow Dashboard
          </div>
          <h1 className="max-w-4xl text-5xl font-bold tracking-tight">AgentProof Health Guardian</h1>
          <p className="mt-4 text-2xl font-semibold text-mint">Verifiable Health Agent Workflow on 0G</p>
          <p className="mt-5 max-w-4xl text-lg leading-8 text-slate-200">
            A health guardian agent that reads authorized demo health data, uses 0G Compute to generate a redacted
            summary, and commits verifiable proofs to 0G Storage and 0G Chain.
          </p>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-6 px-6 py-8 lg:grid-cols-12">
        <Card title="Agent Identity" eyebrow="M1.5" className="lg:col-span-7">
          <div className="grid gap-3 md:grid-cols-2">
            <Field label="Agent Name" value={agentIdentity.name} />
            <Field label="Agent ID" value={agentIdentity.agentId} />
            <Field label="Version" value={agentIdentity.version} />
            <Field label="Owner Address" value={agentIdentity.ownerAddress} />
            <Field label="Agent Profile ID" value={agentIdentity.agentProfileId} />
            <Field label="Registration Tx Hash" value={agentIdentity.registrationTxHash} />
          </div>
          <div className="mt-5">
            <Badge>{agentIdentity.status}</Badge>
          </div>
        </Card>

        <Card title="Permission Scope" eyebrow="User Authorization" className="lg:col-span-5">
          <div className="grid gap-4">
            <ListBlock title="Allowed Data" items={permissionScope.allowedData} tone="green" />
            <ListBlock title="Denied Data" items={permissionScope.deniedData} tone="red" />
            <Badge tone="amber">Raw hospital record was not accessed.</Badge>
          </div>
        </Card>

        <Card title="AI Generation Record" eyebrow="Compute" className="lg:col-span-6">
          <div className="grid gap-3 md:grid-cols-2">
            <Field label="Compute Provider" value={summary.computeProvider} />
            <Field label="Model" value={summary.model} />
            <Field label="Summary Type" value={summary.summaryType} />
            <Field label="Output Hash" value={summary.outputHash} />
            <Field label="Medical Diagnosis" value={summary.medicalDiagnosis} />
            <Field label="Raw Health Data Shared" value={summary.rawHealthDataShared} />
          </div>
          <div className="mt-5 rounded-lg border border-teal-100 bg-mint/50 p-4 text-sm leading-6 text-slate-800">
            {summary.excerpt}
          </div>
        </Card>

        <Card title="0G Proof" eyebrow="Storage + Chain" className="lg:col-span-6">
          <div className="grid gap-3">
            <Field label="0G Storage Root" value={proof.storageRoot} />
            <Field label="0G Storage URI" value={proof.storageUri} />
            <Field label="0G Chain Tx Hash" value={proof.chainTxHash} />
            <Field label="Proof ID" value={proof.proofId} />
            <Field label="Contract Address" value={proof.contractAddress} />
          </div>
          <p className="mt-5 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm font-medium leading-6 text-amber-900">
            Raw health data is not uploaded to 0G. Only proof bundle and hash metadata are stored.
          </p>
        </Card>

        <Card title="Verification Checklist" eyebrow="Verifier" className="lg:col-span-12">
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {verificationChecks.map((check) => (
              <div key={check} className="flex items-center gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-4">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-600 text-sm font-bold text-white">
                  ✓
                </span>
                <span className="font-medium text-emerald-950">{check}: passed</span>
              </div>
            ))}
          </div>
          <div className="mt-8 rounded-xl bg-ink px-6 py-7 text-center text-4xl font-bold text-mint">
            M1 Verification Passed
          </div>
        </Card>
      </div>
    </main>
  );
}
