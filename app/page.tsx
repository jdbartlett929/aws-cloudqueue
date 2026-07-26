"use client";

import { useMemo, useState } from "react";

type JobStatus = "Queued" | "Processing" | "Complete" | "Failed";
type Job = { id: number; file: string; size: string; type: string; status: JobStatus; time: string };

const initialJobs: Job[] = [
  { id: 1048, file: "customer-import-july.csv", size: "2.4 MB", type: "CSV import", status: "Complete", time: "9:42 AM" },
  { id: 1047, file: "invoices-batch-18.zip", size: "18.7 MB", type: "Archive", status: "Processing", time: "9:38 AM" },
  { id: 1046, file: "inventory-snapshot.json", size: "864 KB", type: "JSON sync", status: "Queued", time: "9:37 AM" },
  { id: 1045, file: "vendor-records.csv", size: "5.1 MB", type: "CSV import", status: "Failed", time: "9:31 AM" },
  { id: 1044, file: "product-images-07.zip", size: "42.3 MB", type: "Archive", status: "Complete", time: "9:24 AM" },
];

const statusStyle: Record<JobStatus, string> = {
  Queued: "border-slate-300 bg-slate-100 text-slate-700",
  Processing: "border-blue-200 bg-blue-50 text-blue-700",
  Complete: "border-emerald-200 bg-emerald-50 text-emerald-700",
  Failed: "border-red-200 bg-red-50 text-red-700",
};

export default function Home() {
  const [jobs, setJobs] = useState(initialJobs);
  const [filter, setFilter] = useState<"All" | JobStatus>("All");
  const [notice, setNotice] = useState("");
  const visibleJobs = jobs.filter((job) => filter === "All" || job.status === filter);
  const completeCount = jobs.filter((job) => job.status === "Complete").length;
  const successRate = Math.round((completeCount / Math.max(jobs.length - jobs.filter((job) => job.status === "Queued").length, 1)) * 100);
  const queueDepth = jobs.filter((job) => job.status === "Queued" || job.status === "Processing").length;
  const metrics = useMemo(() => [
    { label: "Files processed", value: "1,284", note: "Past 24 hours" },
    { label: "Success rate", value: `${successRate}%`, note: "Sample workload" },
    { label: "Queue depth", value: queueDepth.toString(), note: queueDepth === 1 ? "Job remaining" : "Jobs remaining" },
    { label: "Avg. duration", value: "3.8s", note: "Upload to completion" },
  ], [queueDepth, successRate]);

  function simulateUpload() {
    const nextId = Math.max(...jobs.map((job) => job.id)) + 1;
    setJobs((current) => [{ id: nextId, file: `sample-upload-${nextId}.csv`, size: "1.2 MB", type: "CSV import", status: "Queued", time: "Now" }, ...current]);
    setNotice("Sample file added to the queue. No file was uploaded to AWS.");
  }

  function retryJob(id: number) {
    setJobs((current) => current.map((job) => job.id === id ? { ...job, status: "Queued", time: "Now" } : job));
    setNotice(`Job #${id} returned to the sample queue.`);
  }

  return (
    <main className="min-h-screen bg-[#f4f2ed] text-[#18211d]">
      <header className="border-b border-[#d5d2c9] bg-[#f9f8f4]">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-4 px-5 py-4 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="grid h-9 w-9 place-items-center rounded-md bg-[#1f4d3a] text-sm font-bold text-white">CQ</div>
            <div><p className="font-semibold tracking-tight">CloudQueue</p><p className="text-xs text-[#6c746f]">File processing operations</p></div>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <span className="rounded border border-[#cdd6d0] bg-white px-3 py-2 text-[#53615a]">us-east-1</span>
            <span className="rounded border border-amber-300 bg-amber-50 px-3 py-2 font-medium text-amber-800">Sample environment</span>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1400px] lg:grid-cols-[220px_1fr]">
        <aside className="hidden min-h-[calc(100vh-74px)] border-r border-[#d5d2c9] bg-[#eceae4] p-5 lg:block">
          <nav aria-label="Dashboard sections" className="space-y-1 text-sm">
            <a href="#overview" className="block rounded-md bg-[#1f4d3a] px-3 py-2.5 font-medium text-white">Overview</a>
            <a href="#jobs" className="block rounded-md px-3 py-2.5 text-[#4d5852] hover:bg-white/70">Processing jobs</a>
            <a href="#architecture" className="block rounded-md px-3 py-2.5 text-[#4d5852] hover:bg-white/70">Architecture</a>
          </nav>
          <div className="mt-10 border-t border-[#d5d2c9] pt-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#7a817d]">AWS services</p>
            <ul className="mt-3 space-y-2 text-sm text-[#59635e]"><li>Amazon S3</li><li>AWS Lambda</li><li>Amazon SQS</li><li>Amazon DynamoDB</li><li>Amazon CloudWatch</li></ul>
          </div>
        </aside>

        <section className="min-w-0 p-5 lg:p-8">
          <div id="overview" className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div><p className="text-sm font-medium text-[#647069]">Operations / Overview</p><h1 className="mt-2 text-3xl font-semibold tracking-[-.025em] md:text-4xl">File processing overview</h1><p className="mt-3 max-w-2xl text-[#67716b]">Monitor a serverless ingestion pipeline from upload through validation and storage. All activity shown here is fictional portfolio data.</p></div>
            <button onClick={simulateUpload} className="rounded-md bg-[#1f4d3a] px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#173d2e]">Simulate file upload</button>
          </div>

          {notice && <p role="status" className="mt-5 rounded-md border border-[#b9ccc0] bg-[#edf5f0] px-4 py-3 text-sm text-[#315e48]">{notice}</p>}

          <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {metrics.map((metric) => <article key={metric.label} className="rounded-lg border border-[#d5d2c9] bg-[#faf9f6] p-5 shadow-[0_1px_2px_rgba(24,33,29,.04)]"><p className="text-sm text-[#69736d]">{metric.label}</p><p className="mt-2 text-3xl font-semibold tracking-tight">{metric.value}</p><p className="mt-2 text-xs text-[#89908c]">{metric.note}</p></article>)}
          </div>

          <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_320px]">
            <section id="jobs" className="rounded-lg border border-[#d5d2c9] bg-[#faf9f6]">
              <div className="flex flex-col justify-between gap-4 border-b border-[#dedbd3] p-5 sm:flex-row sm:items-center"><div><h2 className="font-semibold">Recent processing jobs</h2><p className="mt-1 text-sm text-[#747d77]">Latest events from the sample queue</p></div><div className="flex flex-wrap gap-1">{(["All", "Queued", "Processing", "Complete", "Failed"] as const).map((item) => <button key={item} onClick={() => setFilter(item)} aria-pressed={filter === item} className={`rounded px-2.5 py-1.5 text-xs font-medium ${filter === item ? "bg-[#24342c] text-white" : "text-[#68716c] hover:bg-[#ecebe6]"}`}>{item}</button>)}</div></div>
              <div className="overflow-x-auto"><table className="w-full min-w-[700px] text-left text-sm"><thead className="border-b border-[#dedbd3] bg-[#f4f3ef] text-xs uppercase tracking-wide text-[#777f7a]"><tr><th className="px-5 py-3">Job</th><th className="px-5 py-3">File</th><th className="px-5 py-3">Type</th><th className="px-5 py-3">Status</th><th className="px-5 py-3">Time</th><th className="px-5 py-3"></th></tr></thead><tbody>{visibleJobs.map((job) => <tr key={job.id} className="border-b border-[#e8e5de] last:border-0"><td className="px-5 py-4 font-mono text-xs text-[#66716a]">#{job.id}</td><td className="px-5 py-4"><p className="font-medium">{job.file}</p><p className="mt-1 text-xs text-[#8a918d]">{job.size}</p></td><td className="px-5 py-4 text-[#626d66]">{job.type}</td><td className="px-5 py-4"><span className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${statusStyle[job.status]}`}>{job.status}</span></td><td className="px-5 py-4 text-[#727b75]">{job.time}</td><td className="px-5 py-4 text-right">{job.status === "Failed" && <button onClick={() => retryJob(job.id)} className="font-semibold text-[#1f5a42] hover:underline">Retry</button>}</td></tr>)}</tbody></table></div>
            </section>

            <aside className="space-y-5">
              <div className="rounded-lg border border-[#d5d2c9] bg-[#faf9f6] p-5"><div className="flex items-center justify-between"><h2 className="font-semibold">Service health</h2><span className="flex items-center gap-2 text-xs font-medium text-emerald-700"><span className="h-2 w-2 rounded-full bg-emerald-500" />Operational</span></div><div className="mt-5 space-y-4">{[["S3 intake bucket", "Healthy"], ["Lambda processor", "Healthy"], ["SQS work queue", "2 messages"], ["DynamoDB jobs", "Healthy"]].map(([name, state]) => <div key={name} className="flex items-center justify-between border-b border-[#e6e3dc] pb-3 text-sm last:border-0 last:pb-0"><span className="text-[#5e6962]">{name}</span><span className="font-medium">{state}</span></div>)}</div></div>
              <div className="rounded-lg border border-[#d5d2c9] bg-[#faf9f6] p-5"><h2 className="font-semibold">Cost estimate</h2><p className="mt-3 text-3xl font-semibold">$3.42</p><p className="mt-1 text-xs text-[#7c847f]">Illustrative monthly total</p><div className="mt-4 h-2 overflow-hidden rounded-full bg-[#e4e2dc]"><div className="h-full w-[34%] rounded-full bg-[#d49432]" /></div><p className="mt-2 text-xs text-[#7c847f]">34% of $10 demo budget</p></div>
            </aside>
          </div>

          <section id="architecture" className="mt-6 rounded-lg border border-[#d5d2c9] bg-[#faf9f6] p-5 md:p-6">
            <div><h2 className="font-semibold">Pipeline architecture</h2><p className="mt-1 text-sm text-[#747d77]">Event-driven design included in the repository as an AWS SAM template.</p></div>
            <div className="mt-6 grid gap-3 md:grid-cols-5">{[["1", "Amazon S3", "Receives file"], ["2", "Amazon SQS", "Buffers work"], ["3", "AWS Lambda", "Validates file"], ["4", "DynamoDB", "Stores status"], ["5", "CloudWatch", "Tracks health"]].map(([number, service, detail], index) => <div key={service} className="relative rounded-md border border-[#d8d5cd] bg-white p-4"><span className="text-xs font-semibold text-[#9a6a24]">STEP {number}</span><p className="mt-2 font-semibold">{service}</p><p className="mt-1 text-xs text-[#79817c]">{detail}</p>{index < 4 && <span className="absolute -right-2.5 top-1/2 z-10 hidden text-[#a7aca9] md:block">→</span>}</div>)}</div>
          </section>
        </section>
      </div>
    </main>
  );
}
