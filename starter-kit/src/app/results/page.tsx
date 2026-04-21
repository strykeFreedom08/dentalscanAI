import { MessagingSidebar } from "@/components/MessagingSidebar";

export default function ResultsPage(props: { searchParams?: { scanId?: string; threadId?: string } }) {
  const scanId = props.searchParams?.scanId ?? "";
  const threadId = props.searchParams?.threadId ?? "";

  return (
    <main className="min-h-screen bg-black text-white">
      <div className="mx-auto w-full max-w-6xl px-4 py-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-xs text-zinc-500">Scan result</div>
            <h1 className="text-2xl font-semibold tracking-tight">Your scan is ready</h1>
            <div className="mt-2 text-sm text-zinc-400">
              Scan ID: <span className="font-mono text-zinc-200">{scanId || "—"}</span>
            </div>
          </div>
          <a
            href="/"
            className="rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-2 text-sm text-zinc-200 hover:bg-zinc-900"
          >
            New scan
          </a>
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-[1fr_360px] gap-4">
          <section className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5">
            <div className="text-sm font-semibold">Summary</div>
            <div className="mt-2 text-sm text-zinc-400 leading-relaxed">
              This is a lightweight results dashboard for the assessment. In a real product, we’d show
              AI outputs, image quality metrics, and next steps for the patient.
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-xl border border-zinc-800 bg-black/30 p-4">
                <div className="text-xs text-zinc-500">Status</div>
                <div className="mt-1 font-medium">Completed</div>
              </div>
              <div className="rounded-xl border border-zinc-800 bg-black/30 p-4">
                <div className="text-xs text-zinc-500">Clinic</div>
                <div className="mt-1 font-medium">DentalScan Clinic</div>
              </div>
              <div className="rounded-xl border border-zinc-800 bg-black/30 p-4">
                <div className="text-xs text-zinc-500">Next step</div>
                <div className="mt-1 font-medium">Send a quick message</div>
              </div>
            </div>
          </section>

          <MessagingSidebar initialThreadId={threadId || undefined} patientId="patient-1" />
        </div>
      </div>
    </main>
  );
}
