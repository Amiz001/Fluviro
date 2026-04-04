import { useAuth } from '../../hooks/useAuth.js'

const highlights = [
  {
    title: "Track Daily Usage",
    description:
      "Monitor household water consumption with clear insights and trend snapshots.",
    metric: "18%",
    metricLabel: "average reduction",
  },
  {
    title: "Smart Alerts",
    description:
      "Receive leak and overuse notifications before your bill surprises you.",
    metric: "24/7",
    metricLabel: "live monitoring",
  },
  {
    title: "Goal-Based Savings",
    description:
      "Set monthly targets and follow progress with simple visual indicators.",
    metric: "1.2k",
    metricLabel: "liters saved",
  },
];

function SamplePage() {

  const { user } = useAuth();

  return (
    <main className="w-screen min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto w-full max-w-6xl px-6 py-12 md:px-10 md:py-16">
        <header className="mb-14 rounded-3xl border border-cyan-500/30 bg-gradient-to-br from-cyan-500/20 via-blue-600/20 to-slate-900 p-8 shadow-[0_20px_60px_-30px_rgba(0,255,255,0.5)] md:p-12">
          <p className="mb-4 inline-flex rounded-full border border-cyan-400/40 bg-cyan-400/10 px-3 py-1 text-xs font-semibold tracking-[0.18em] text-cyan-200 uppercase">
            Sample Dashboard
          </p>
          <h1 className="max-w-3xl text-4xl leading-tight font-bold md:text-5xl">
            {"Hello, " + user.fname}
          </h1>
          <p className="mt-5 max-w-2xl text-xl text-white gloock font-extra-bold">
            This sample page demonstrates a clean front-end structure for your
            conservation platform, including actionable stats, feature blocks,
            and a call to action section.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              className="rounded-xl bg-cyan-400 px-5 py-3 text-sm font-semibold text-slate-900 transition hover:bg-cyan-300"
            >
              Get Started
            </button>
            <button
              type="button"
              className="rounded-xl border border-slate-400/40 bg-slate-900/40 px-5 py-3 text-sm font-semibold text-slate-100 transition hover:border-cyan-300 hover:text-cyan-200"
            >
              Explore Insights
            </button>
          </div>
        </header>

        <section className="mb-14 grid gap-6 md:grid-cols-3">
          {highlights.map((item) => (
            <article
              key={item.title}
              className="group rounded-2xl border border-slate-700 bg-slate-900/80 p-6 transition hover:-translate-y-1 hover:border-cyan-400/40"
            >
              <p className="text-xs font-semibold tracking-[0.16em] text-cyan-300 uppercase">
                {item.metric} {item.metricLabel}
              </p>
              <h2 className="mt-3 text-xl font-semibold text-white">
                {item.title}
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-300">
                {item.description}
              </p>
            </article>
          ))}
        </section>

        <section className="grid gap-6 rounded-3xl border border-slate-700 bg-slate-900/70 p-8 md:grid-cols-[2fr_1fr] md:items-center">
          <div>
            <h3 className="text-2xl font-semibold md:text-3xl">
              Ready to build your full conservation experience?
            </h3>
            <p className="mt-3 max-w-xl text-slate-300">
              You can use this page as a starter template and connect it to real
              API data from your backend controllers and usage services.
            </p>
          </div>
          <div className="rounded-2xl border border-cyan-400/40 bg-gradient-to-tr from-cyan-500/15 to-blue-500/15 p-5">
            <p className="text-sm text-slate-200">Current demo status</p>
            <p className="mt-2 text-3xl font-bold text-cyan-200">Active</p>
            <p className="mt-1 text-xs tracking-[0.12em] text-cyan-300 uppercase">
              UI Sample Ready
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}

export default SamplePage;
