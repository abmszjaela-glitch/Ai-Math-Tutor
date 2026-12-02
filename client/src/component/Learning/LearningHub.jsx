
import { Link } from "react-router-dom";
import {
  Calculator,
  Shapes,
  BarChart3,
  Puzzle,
  ArrowUpRight,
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
    <main className="min-h-screen bg-[var(--color-page)] px-5 py-8 text-[var(--color-ink)] sm:px-7 sm:py-10 lg:px-10 lg:py-14">

      <div className="mx-auto w-full max-w-[1180px]">

        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-lg py-2 text-sm font-bold text-[var(--color-link)] transition-colors hover:opacity-70"
        >
          <span>←</span> Home
        </Link>

        <header className="mb-8 mt-7 max-w-2xl sm:mb-10">

          <span className="mb-3 inline-block text-xs font-extrabold tracking-[1.5px] text-[var(--color-link)]">
            YOUR LEARNING SPACE
          </span>

          <h1 className="mb-3 text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-[44px]">
            Choose a subject
          </h1>

          <p className="max-w-xl text-sm leading-7 text-[var(--color-text)] sm:text-base">
            Explore your lessons, practise new skills, and learn
            mathematics with your AI tutor.
          </p>

        </header>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-4">

          {subjects.map((subject) => {
            const Icon = subject.icon;

            return (
              <Link
                key={subject.path}
                to={subject.path}
                className="group flex min-h-[225px] flex-col rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-card)] transition-all duration-200 hover:-translate-y-1 hover:border-[var(--color-link)] hover:shadow-lg active:scale-[0.98] sm:min-h-[245px] sm:p-6 lg:p-7"
              >

                <div className="flex items-center justify-between">

                  <div className="grid size-12 shrink-0 place-items-center rounded-[15px] bg-[var(--color-primary)] text-[var(--color-on-primary)] sm:size-[52px]">
                    <Icon size={25} strokeWidth={1.8} />
                  </div>

                  <span className="text-xs font-bold text-[var(--color-text)] opacity-60">
                    {subject.number}
                  </span>

                </div>

                <div className="flex-1 pt-6">

                  <h2 className="mb-2 text-lg font-bold leading-snug sm:text-xl">
                    {subject.name}
                  </h2>

                  <p className="text-sm leading-relaxed text-[var(--color-text)]">
                    {subject.description}
                  </p>

                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[var(--color-border)] pt-4 text-sm font-bold text-[var(--color-link)]">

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

        <footer className="mt-9 flex flex-col gap-2 border-t border-[var(--color-border)] pt-5 text-xs text-[var(--color-text)] sm:flex-row sm:items-center sm:justify-between">
          <span>Learn at your own pace.</span>
          <span>Keep practising, keep growing.</span>
        </footer>

      </div>

    </main>
  );
}
