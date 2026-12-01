
import { Link } from "react-router-dom";
import { Calculator, Shapes, BarChart3, Puzzle, ArrowUpRight } from "lucide-react";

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
    <main className="learning-hub">
      <div className="learning-container">

        <Link to="/" className="home-link">
          <span>←</span> Home
        </Link>

        <header className="learning-header">
          <span className="learning-label">YOUR LEARNING SPACE</span>
          <h1>Choose a subject</h1>
          <p>
            Explore your lessons, practise new skills, and learn
            mathematics with your AI tutor.
          </p>
        </header>

        <section className="subject-grid">
          {subjects.map((subject) => {
            const Icon = subject.icon;

            return (
              <Link
                key={subject.path}
                to={subject.path}
                className="subject-card"
              >
                <div className="card-top">
                  <div className="subject-icon">
                    <Icon size={25} strokeWidth={1.8} />
                  </div>

                  <span className="subject-number">
                    {subject.number}
                  </span>
                </div>

                <div className="card-content">
                  <h2>{subject.name}</h2>
                  <p>{subject.description}</p>
                </div>

                <div className="card-footer">
                  <span>Explore lessons</span>
                  <ArrowUpRight size={19} />
                </div>
              </Link>
            );
          })}
        </section>

        <div className="learning-footer">
          <span>Learn at your own pace.</span>
          <span>Keep practising, keep growing.</span>
        </div>

      </div>
    </main>
  );
}
