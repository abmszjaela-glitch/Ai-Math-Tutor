import { Link } from "react-router-dom";
import {
  Calculator,
  Shapes,
  BarChart3,
  Puzzle,
  ArrowUpRight,
} from "lucide-react";

const palette = {
  "--hub-white": "#FFFFFF",
  "--hub-ink": "#14213D",
  "--hub-text": "#5B6478",
  "--hub-orange": "#F25C1F",
  "--hub-orange-dark": "#D94A10",
  "--hub-orange-soft": "#FFF1EA",
  "--hub-purple": "#CDBDF7",
  "--hub-purple-soft": "#F3EEFF",
  "--hub-purple-text": "#6D4FC2",
};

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
    <main
      style={palette}
      className="relative min-h-screen min-h-[100dvh] overflow-hidden bg-[var(--hub-white)] px-5 py-8 text-[var(--hub-ink)] sm:px-7 sm:py-10 lg:px-10 lg:py-14"
    >
      {/* Soft light-purple background glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[var(--hub-purple-soft)] blur-2xl sm:h-96 sm:w-96"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-[var(--hub-purple-soft)] blur-2xl sm:h-96 sm:w-96"
      />

      <div className="relative mx-auto w-full max-w-[1180px]">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-full border border-[var(--hub-purple)] bg-[var(--hub-white)] px-4 py-2 text-sm font-bold text-[var(--hub-orange)] transition-colors hover:bg-[var(--hub-orange-soft)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--hub-orange)]"
        >
          <span aria-hidden="true">←</span> Home
        </Link>

        <header className="mb-8 mt-7 max-w-2xl sm:mb-10">
          <span className="mb-3 inline-block rounded-full bg-[var(--hub-purple-soft)] px-3 py-1 text-xs font-extrabold tracking-[1.5px] text-[var(--hub-orange)]">
            YOUR LEARNING SPACE
          </span>

          <h1 className="mb-3 text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-[44px]">
            Choose a <span className="text-[var(--hub-orange)]">subject</span>
          </h1>

          <p className="max-w-xl text-sm leading-7 text-[var(--hub-text)] sm:text-base">
            Explore your lessons, practise new skills, and learn mathematics
            with your AI tutor.
          </p>
        </header>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-4">
          {subjects.map((subject) => {
            const Icon = subject.icon;

            return (
              <Link
                key={subject.path}
                to={subject.path}
                className="group flex min-h-[225px] flex-col rounded-2xl border border-[var(--hub-purple)]/60 bg-[var(--hub-white)] p-5 shadow-[0_6px_20px_rgba(109,79,194,0.08)] transition-all duration-200 hover:-translate-y-1 hover:border-[var(--hub-orange)] hover:shadow-[0_14px_30px_rgba(242,92,31,0.16)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--hub-orange)] active:scale-[0.98] sm:min-h-[245px] sm:p-6 lg:p-7"
              >
                <div className="flex items-center justify-between">
                  <div className="grid size-12 shrink-0 place-items-center rounded-[15px] bg-[var(--hub-orange)] text-white shadow-[0_6px_14px_rgba(242,92,31,0.3)] transition-colors duration-200 group-hover:bg-[var(--hub-orange-dark)] sm:size-[52px]">
                    <Icon size={25} strokeWidth={1.8} />
                  </div>

                  <span className="rounded-full bg-[var(--hub-purple-soft)] px-3 py-1 text-xs font-bold text-[var(--hub-purple-text)]">
                    {subject.number}
                  </span>
                </div>

                <div className="flex-1 pt-6">
                  <h2 className="mb-2 text-lg font-bold leading-snug sm:text-xl">
                    {subject.name}
                  </h2>

                  <p className="text-sm leading-relaxed text-[var(--hub-text)]">
                    {subject.description}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[var(--hub-purple-soft)] pt-4 text-sm font-bold text-[var(--hub-orange)]">
                  <span>Explore lessons</span>

                  <ArrowUpRight
                    size={19}
                    className="transition-transform duration-200 group-hover:-translate-y-1 group-hover:translate-x-1"
                  />
                </div>
              </Link>
            );
          })}
        </section>

        <footer className="mt-9 flex flex-col gap-2 rounded-2xl bg-[var(--hub-purple-soft)] px-5 py-4 text-xs text-[var(--hub-purple-text)] sm:flex-row sm:items-center sm:justify-between">
          <span>Learn at your own pace.</span>
          <span>Keep practising, keep growing.</span>
        </footer>
      </div>
    </main>
  );
}