import { Link } from "react-router-dom";
import {
  Calculator,
  Shapes,
  BarChart3,
  Puzzle,
  ArrowUpRight,
  ArrowLeft,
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

const styles = `
  /* ================= COLORS (edit here) ================= */
  .lh-page {
    --lh-white: #FFFFFF;          /* main background (most of the page) */
    --lh-ink: #1F1B2E;            /* headings */
    --lh-text: #5B5670;           /* body text */

    --lh-orange: #F26A1B;         /* accent: icons, buttons */
    --lh-orange-dark: #eba47d;    /* hover state */
    --lh-orange-text: #e15d2a;    /* orange text (readable on white) */
    --lh-orange-soft: #FFF3EA;    /* very light orange tint */

    --lh-purple: #EFE9FC;         /* light purple: glow, chips, badges */
    --lh-purple-deep: #6B4FC8;    /* text on purple */
    --lh-purple-line: #E6DEF8;    /* subtle purple borders */

    --lh-shadow: 0 1px 2px rgba(31, 27, 46, 0.04), 0 8px 24px rgba(107, 79, 200, 0.08);
    --lh-shadow-hover: 0 14px 34px rgba(242, 106, 27, 0.18);
  }

  /* ================= BASE (laptop / desktop) ================= */
  .lh-page {
    position: relative;
    box-sizing: border-box;
    min-height: 100vh;
    min-height: 100dvh;
    overflow: hidden;
    background: var(--lh-white);
    color: var(--lh-ink);
    padding:
      calc(clamp(20px, 4vw, 56px) + env(safe-area-inset-top, 0px))
      calc(clamp(16px, 4vw, 40px) + env(safe-area-inset-right, 0px))
      calc(clamp(24px, 4vw, 56px) + env(safe-area-inset-bottom, 0px))
      calc(clamp(16px, 4vw, 40px) + env(safe-area-inset-left, 0px));
  }

  .lh-page *,
  .lh-page *::before,
  .lh-page *::after {
    box-sizing: border-box;
  }

  /* soft purple glows (decor only) */
  .lh-glow {
    position: absolute;
    z-index: 0;
    border-radius: 50%;
    pointer-events: none;
    filter: blur(2px);
  }

  .lh-glow-top {
    top: -140px;
    right: -120px;
    width: clamp(260px, 40vw, 520px);
    height: clamp(260px, 40vw, 520px);
    background: radial-gradient(circle, var(--lh-purple) 0%, rgba(239, 233, 252, 0) 70%);
  }

  .lh-glow-bottom {
    bottom: -160px;
    left: -140px;
    width: clamp(240px, 36vw, 460px);
    height: clamp(240px, 36vw, 460px);
    background: radial-gradient(circle, var(--lh-orange-soft) 0%, rgba(255, 243, 234, 0) 70%);
  }

  .lh-wrap {
    position: relative;
    z-index: 1;
    width: 100%;
    max-width: 1180px;
    margin: 0 auto;
  }

  /* ---------- Back link ---------- */
  .lh-back {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-height: 44px;
    padding: 0 16px 0 12px;
    border-radius: 999px;
    border: 1.5px solid var(--lh-purple-line);
    background: var(--lh-white);
    color: var(--lh-ink);
    font-size: 14px;
    font-weight: 700;
    text-decoration: none;
    transition: border-color 0.2s ease, color 0.2s ease, transform 0.2s ease;
  }

  .lh-back:active {
    transform: scale(0.97);
  }

  /* ---------- Header ---------- */
  .lh-header {
    max-width: 640px;
    margin: clamp(24px, 4vw, 40px) 0 clamp(24px, 4vw, 44px);
  }

  .lh-eyebrow {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 14px;
    padding: 7px 14px;
    border-radius: 999px;
    background: var(--lh-purple);
    color: var(--lh-purple-deep);
    font-size: 12px;
    font-weight: 800;
    letter-spacing: 1.4px;
  }

  .lh-eyebrow::before {
    content: "";
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--lh-orange);
  }

  .lh-title {
    margin: 0 0 12px;
    font-size: clamp(30px, 5vw, 46px);
    font-weight: 800;
    line-height: 1.12;
    letter-spacing: -0.02em;
    color: var(--lh-ink);
  }

  .lh-title span {
    color: var(--lh-orange);
  }

  .lh-lead {
    margin: 0;
    max-width: 520px;
    font-size: clamp(15px, 1.6vw, 17px);
    line-height: 1.7;
    color: var(--lh-text);
  }

  /* ---------- Grid ---------- */
  .lh-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: clamp(14px, 2vw, 24px);
  }

  /* ---------- Card ---------- */
  .lh-card {
    position: relative;
    display: flex;
    flex-direction: column;
    min-height: 250px;
    padding: clamp(18px, 2vw, 26px);
    border-radius: 22px;
    border: 1.5px solid var(--lh-purple-line);
    background: var(--lh-white);
    box-shadow: var(--lh-shadow);
    color: inherit;
    text-decoration: none;
    -webkit-tap-highlight-color: transparent;
    transition: transform 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease;
    animation: lh-rise 0.6s cubic-bezier(0.25, 0.1, 0.25, 1) both;
    animation-delay: calc(var(--i, 0) * 90ms);
  }

  .lh-card:active {
    transform: scale(0.98);
  }

  .lh-card-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .lh-icon {
    display: grid;
    place-items: center;
    width: 54px;
    height: 54px;
    flex-shrink: 0;
    border-radius: 16px;
    background: var(--lh-orange);
    color: var(--lh-white);
    box-shadow: 0 8px 18px rgba(242, 106, 27, 0.28);
    transition: transform 0.25s ease, background 0.25s ease;
  }

  .lh-number {
    display: grid;
    place-items: center;
    min-width: 36px;
    height: 28px;
    padding: 0 10px;
    border-radius: 999px;
    background: var(--lh-purple);
    color: var(--lh-purple-deep);
    font-size: 12px;
    font-weight: 800;
  }

  .lh-card-body {
    flex: 1;
    padding-top: 22px;
  }

  .lh-card-title {
    margin: 0 0 8px;
    font-size: clamp(18px, 1.6vw, 21px);
    font-weight: 800;
    line-height: 1.25;
    color: var(--lh-ink);
  }

  .lh-card-desc {
    margin: 0;
    font-size: 14.5px;
    line-height: 1.6;
    color: var(--lh-text);
  }

  .lh-card-foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: 20px;
    padding-top: 16px;
    border-top: 1.5px dashed var(--lh-purple-line);
    font-size: 14px;
    font-weight: 800;
    color: var(--lh-orange-text);
  }

  .lh-arrow {
    display: grid;
    place-items: center;
    width: 34px;
    height: 34px;
    border-radius: 50%;
    background: var(--lh-orange-soft);
    color: var(--lh-orange-text);
    transition: background 0.25s ease, color 0.25s ease, transform 0.25s ease;
  }

  /* ---------- Keyboard focus ---------- */
  .lh-card:focus-visible,
  .lh-back:focus-visible {
    outline: 3px solid var(--lh-orange);
    outline-offset: 3px;
  }

  /* ---------- Hover (only devices that support hover) ---------- */
  @media (hover: hover) {
    .lh-back:hover {
      border-color: var(--lh-orange);
      color: var(--lh-orange-text);
    }

    .lh-card:hover {
      transform: translateY(-6px);
      border-color: var(--lh-orange);
      box-shadow: var(--lh-shadow-hover);
    }

    .lh-card:hover .lh-icon {
      transform: rotate(-6deg) scale(1.06);
      background: var(--lh-orange-dark);
    }

    .lh-card:hover .lh-arrow {
      background: var(--lh-orange);
      color: var(--lh-white);
      transform: translate(3px, -3px);
    }
  }

  /* ---------- Footer ---------- */
  .lh-footer {
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-top: clamp(28px, 4vw, 44px);
    padding-top: 18px;
    border-top: 1.5px solid var(--lh-purple-line);
    font-size: 13px;
    color: var(--lh-text);
  }

  .lh-footer strong {
    color: var(--lh-orange-text);
    font-weight: 800;
  }

  @keyframes lh-rise {
    from { opacity: 0; transform: translateY(18px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  /* ================= LAPTOP SMALL (1024 - 1199) ================= */
  @media (max-width: 1199px) {
    .lh-card {
      min-height: 235px;
    }
    .lh-icon {
      width: 50px;
      height: 50px;
    }
  }

  /* ================= TABLET (560 - 1023): 2 columns ================= */
  @media (max-width: 1023px) {
    .lh-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .lh-card {
      min-height: 230px;
    }
  }

  /* ================= PHONE (< 560): 1 column ================= */
  @media (max-width: 559px) {
    .lh-grid {
      grid-template-columns: 1fr;
    }

    .lh-card {
      min-height: 0;
      border-radius: 20px;
    }

    .lh-card-body {
      padding-top: 16px;
    }

    .lh-card-desc {
      font-size: 14px;
    }

    .lh-icon {
      width: 48px;
      height: 48px;
      border-radius: 14px;
    }

    .lh-footer {
      flex-direction: column;
      align-items: flex-start;
    }
  }

  /* ================= SMALL PHONES (<= 360) ================= */
  @media (max-width: 360px) {
    .lh-title {
      font-size: 27px;
    }
    .lh-eyebrow {
      font-size: 11px;
      letter-spacing: 1.1px;
    }
  }

  /* ================= LANDSCAPE PHONES ================= */
  @media (max-height: 520px) and (orientation: landscape) {
    .lh-page {
      min-height: 0;
    }
    .lh-header {
      margin-top: 16px;
      margin-bottom: 20px;
    }
  }

  /* ================= LARGE SCREENS (>= 1600) ================= */
  @media (min-width: 1600px) {
    .lh-wrap {
      max-width: 1320px;
    }
  }

  /* ================= REDUCED MOTION ================= */
  @media (prefers-reduced-motion: reduce) {
    .lh-card,
    .lh-card *,
    .lh-back {
      animation: none !important;
      transition: none !important;
    }
  }
`;

export default function LearningHub() {
  return (
    <main className="lh-page">
      <style>{styles}</style>

      <div className="lh-glow lh-glow-top" aria-hidden="true" />
      <div className="lh-glow lh-glow-bottom" aria-hidden="true" />

      <div className="lh-wrap">
        <Link to="/" className="lh-back">
          <ArrowLeft size={18} aria-hidden="true" />
          Home
        </Link>

        <header className="lh-header">
          <span className="lh-eyebrow">YOUR LEARNING SPACE</span>

          <h1 className="lh-title">
            Choose a <span>subject</span>
          </h1>

          <p className="lh-lead">
            Explore your lessons, practise new skills, and learn mathematics
            with your AI tutor.
          </p>
        </header>

        <section className="lh-grid" aria-label="Subjects">
          {subjects.map((subject, index) => {
            const Icon = subject.icon;

            return (
              <Link
                key={subject.path}
                to={subject.path}
                className="lh-card"
                style={{ "--i": index }}
                aria-label={`${subject.name} – explore lessons`}
              >
                <div className="lh-card-top">
                  <div className="lh-icon">
                    <Icon size={25} strokeWidth={1.9} aria-hidden="true" />
                  </div>
                  <span className="lh-number">{subject.number}</span>
                </div>

                <div className="lh-card-body">
                  <h2 className="lh-card-title">{subject.name}</h2>
                  <p className="lh-card-desc">{subject.description}</p>
                </div>

                <div className="lh-card-foot">
                  <span>Explore lessons</span>
                  <span className="lh-arrow">
                    <ArrowUpRight size={18} aria-hidden="true" />
                  </span>
                </div>
              </Link>
            );
          })}
        </section>

        <footer className="lh-footer">
          <span>Learn at your own pace.</span>
          <strong>Keep practising, keep growing.</strong>
        </footer>
      </div>
    </main>
  );
}