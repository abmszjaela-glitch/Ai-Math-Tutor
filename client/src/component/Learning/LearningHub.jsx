import { Link } from "react-router-dom";
import {
  Calculator,
  Shapes,
  BarChart3,
  Puzzle,
  ArrowUpRight,
  ArrowLeft,
  Sparkles,
} from "lucide-react";

const subjects = [
  {
    name: "Algebra",
    path: "/Algebra",
    icon: Calculator,
    description: "Expressions, equations, and number patterns.",
    number: "01",
  },
  {
    name: "Measurement & Geometry",
    path: "/Measurement",
    icon: Shapes,
    description: "Shapes, area, perimeter, and measurement.",
    number: "02",
  },
  {
    name: "Statistics & Probability",
    path: "/Statistics",
    icon: BarChart3,
    description: "Data, graphs, averages, and chance.",
    number: "03",
  },
  {
    name: "Problem Solving",
    path: "/ProblemSolving",
    icon: Puzzle,
    description: "Real-world maths and step-by-step reasoning.",
    number: "04",
  },
];

export default function LearningHub() {
  return (
    <main className="learning-hub relative min-h-screen min-h-[100dvh] overflow-hidden bg-white px-4 pb-10 pt-6 text-[var(--lh-ink)] sm:px-7 sm:pb-12 sm:pt-8 lg:px-10 lg:pb-16 lg:pt-12">
      {/* Theme: ~70% white, ~20% orange, ~10% light purple */}
      <style>{`
        .learning-hub {
          --lh-orange: #F25C1F;
          --lh-orange-dark: #D94A10;
          --lh-orange-soft: #FFF1E8;
          --lh-purple: #7C5CE0;
          --lh-purple-soft: #F3EEFF;
          --lh-purple-mid: #E4DAFF;
          --lh-ink: #1F1A33;
          --lh-text: #5B5670;
          --lh-border: #EEEAF6;
          padding-left: max(1rem, env(safe-area-inset-left));
          padding-right: max(1rem, env(safe-area-inset-right));
        }
        @media (min-width: 640px) {
          .learning-hub { padding-left: 1.75rem; padding-right: 1.75rem; }
        }
        @media (min-width: 1024px) {
          .learning-hub { padding-left: 2.5rem; padding-right: 2.5rem; }
        }
      `}</style>

      {/* Soft light-purple background shapes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-[var(--lh-purple-soft)] sm:size-96 lg:-right-32 lg:-top-32 lg:size-[520px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-20 top-1/2 hidden size-64 rounded-full bg-[var(--lh-purple-soft)] opacity-70 md:block"
      />

      <div className="relative mx-auto w-full max-w-[1180px]">
        {/* Back link */}
        <Link
          to="/"
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--lh-border)] bg-white px-4 text-sm font-bold text-[var(--lh-ink)] shadow-sm transition-all hover:border-[var(--lh-orange)] hover:text-[var(--lh-orange)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--lh-purple-mid)] motion-reduce:transition-none"
        >
          <ArrowLeft size={16} strokeWidth={2.4} />
          Home
        </Link>

        {/* Header */}
        <header className="mb-8 mt-6 max-w-2xl sm:mb-10 sm:mt-8 lg:mb-12">
          <span className="mb-4 inline-flex items-center gap-2 rounded-full bg-[var(--lh-purple-soft)] px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-[1.5px] text-[var(--lh-purple)] sm:text-xs">
            <Sparkles size={14} strokeWidth={2.4} />
            Your learning space
          </span>

          <h1 className="mb-3 text-[2rem] font-extrabold leading-[1.1] tracking-tight sm:text-4xl lg:text-5xl">
            Choose a{" "}
            <span className="relative inline-block text-[var(--lh-orange)]">
              subject
              <span
                aria-hidden="true"
                className="absolute -bottom-1 left-0 h-[5px] w-full rounded-full bg-[var(--lh-purple-mid)] sm:h-[6px]"
              />
            </span>
          </h1>

          <p className="max-w-xl text-[15px] leading-7 text-[var(--lh-text)] sm:text-base sm:leading-8">
            Explore your lessons, practise new skills, and learn mathematics
            with your AI tutor.
          </p>
        </header>

        {/* Subject cards */}
        <section
          aria-label="Subjects"
          className="grid grid-cols-1 gap-4 min-[560px]:grid-cols-2 sm:gap-5 xl:grid-cols-4 xl:gap-6"
        >
          {subjects.map((subject) => {
            const Icon = subject.icon;

            return (
              <Link
                key={subject.path}
                to={subject.path}
                className="group relative flex flex-col overflow-hidden rounded-3xl border border-[var(--lh-border)] bg-white p-5 shadow-[0_6px_24px_rgba(124,92,224,0.07)] transition-all duration-200 hover:-translate-y-1 hover:border-[var(--lh-orange)] hover:shadow-[0_14px_34px_rgba(242,92,31,0.16)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--lh-purple-mid)] active:scale-[0.98] motion-reduce:transform-none motion-reduce:transition-none sm:min-h-[245px] sm:p-6 lg:p-7"
              >
                {/* Light purple corner decoration */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-8 -top-8 size-28 rounded-full bg-[var(--lh-purple-soft)] transition-transform duration-300 group-hover:scale-125 motion-reduce:transform-none"
                />

                <div className="relative flex items-center justify-between">
                  <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-[var(--lh-orange)] text-white shadow-[0_8px_18px_rgba(242,92,31,0.28)] sm:size-[54px]">
                    <Icon size={25} strokeWidth={1.9} />
                  </div>

                  <span className="text-xs font-extrabold tracking-wider text-[var(--lh-purple)]">
                    {subject.number}
                  </span>
                </div>

                <div className="relative flex-1 pt-5 sm:pt-6">
                  <h2 className="mb-2 text-lg font-extrabold leading-snug sm:text-xl">
                    {subject.name}
                  </h2>

                  <p className="text-sm leading-relaxed text-[var(--lh-text)]">
                    {subject.description}
                  </p>
                </div>

                <div className="relative mt-5 flex min-h-11 items-center justify-between border-t border-[var(--lh-border)] pt-4 text-sm font-bold text-[var(--lh-orange)] group-hover:text-[var(--lh-orange-dark)]">
                  <span>Explore lessons</span>

                  <span className="grid size-8 place-items-center rounded-full bg-[var(--lh-orange-soft)] transition-colors group-hover:bg-[var(--lh-orange)] group-hover:text-white">
                    <ArrowUpRight
                      size={17}
                      strokeWidth={2.4}
                      className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transform-none"
                    />
                  </span>
                </div>
              </Link>
            );
          })}
        </section>

        {/* Footer */}
        <footer className="mt-8 flex flex-col gap-1.5 rounded-2xl bg-[var(--lh-purple-soft)] px-5 py-4 text-xs font-semibold text-[var(--lh-purple)] sm:mt-10 sm:flex-row sm:items-center sm:justify-between sm:text-sm">
          <span>Learn at your own pace.</span>
          <span>Keep practising, keep growing.</span>
        </footer>
      </div>
    </main>
  );
}