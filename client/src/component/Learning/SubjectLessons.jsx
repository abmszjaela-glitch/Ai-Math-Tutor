
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { API_URL } from '../../config/api';

export default function SubjectLessons({ subject }) {
  const navigate = useNavigate();
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function get(path) {
      const response = await fetch(`${API_URL}${path}`, {
        credentials: 'include',
        signal: controller.signal,
      });

      if (response.status === 401) {
        navigate('/login', { replace: true });
        throw new Error('Please log in');
      }

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Unable to load lessons');
      }

      return data;
    }

    async function load() {
      try {
        setLoading(true);
        setError('');

        const { student } = await get('/students/me');

        const { topics } = await get(
          `/curriculum/grades/${encodeURIComponent(student.grade.id)}/topics`
        );

        const topic = topics.find((item) => item.name === subject);

        if (!topic) {
          setLessons([]);
          return;
        }

        const data = await get(
          `/curriculum/topics/${encodeURIComponent(topic.id)}/lessons`
        );

        setLessons(data.lessons);
      } catch (error) {
        if (error.name !== 'AbortError') {
          setError(error.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    load();

    return () => controller.abort();
  }, [subject, navigate]);

  return (
    <main className="subject-lessons-page">

      <style>{`
        .subject-lessons-page {
          --sl-purple: #8875e8;
          --sl-purple-dark: #705bd0;
          --sl-purple-light: #f0edff;
          --sl-purple-border: #e4defd;
          --sl-orange: #ffb36b;
          --sl-orange-light: #fff2e5;
          --sl-orange-border: #ffe2c5;
          --sl-text: #333149;
          --sl-muted: #858397;
          --sl-white: #ffffff;

          width: 100%;
          max-width: 1200px;
          min-height: 100vh;
          margin: 0 auto;
          padding: 32px 30px 60px;
          color: var(--sl-text);
          box-sizing: border-box;
          font-family: inherit;
        }

        .subject-lessons-page *,
        .subject-lessons-page *::before,
        .subject-lessons-page *::after {
          box-sizing: border-box;
        }

        /* Back navigation */

        .sl-back {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          min-height: 44px;
          padding: 10px 17px;
          border-radius: 14px;
          background: var(--sl-white);
          border: 1px solid var(--sl-purple-border);
          color: var(--sl-purple-dark);
          font-size: 14px;
          font-weight: 700;
          text-decoration: none;
          transition: all 0.2s ease;
        }

        .sl-back:hover {
          background: var(--sl-purple-light);
          transform: translateX(-3px);
        }

        /* Hero section */

        .sl-hero {
          position: relative;
          isolation: isolate;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 25px;
          min-height: 205px;
          margin: 25px 0 35px;
          padding: 35px 42px;
          border: 1px solid var(--sl-purple-border);
          border-radius: 30px;
          background: linear-gradient(
            115deg,
            #eeeaff 0%,
            #f5f1ff 55%,
            #fff0df 100%
          );
          overflow: hidden;
        }

        .sl-hero::before {
          content: "";
          position: absolute;
          z-index: -1;
          width: 230px;
          height: 230px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.55);
          right: 12%;
          top: -130px;
        }

        .sl-hero::after {
          content: "";
          position: absolute;
          z-index: -1;
          width: 160px;
          height: 160px;
          border-radius: 50%;
          background: rgba(255, 179, 107, 0.18);
          right: -35px;
          bottom: -75px;
        }

        .sl-hero-content {
          position: relative;
          z-index: 1;
        }

        .sl-hero-badge {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 8px 15px;
          border-radius: 30px;
          background: white;
          color: var(--sl-purple-dark);
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 1.2px;
          text-transform: uppercase;
          border: 1px solid var(--sl-purple-border);
        }

        .sl-hero h1 {
          margin: 15px 0 8px;
          color: #37304f;
          font-size: clamp(30px, 3.5vw, 42px);
          font-weight: 850;
          line-height: 1.2;
          letter-spacing: -1px;
          overflow-wrap: anywhere;
        }

        .sl-hero p {
          margin: 0;
          color: #77718e;
          font-size: 15px;
          line-height: 1.6;
        }

        .sl-hero-decoration {
          position: relative;
          z-index: 1;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 115px;
          height: 115px;
          border-radius: 32px;
          background: rgba(255, 255, 255, 0.75);
          border: 1px solid white;
          box-shadow: 0 10px 30px rgba(115, 92, 170, 0.08);
          font-size: 57px;
          transform: rotate(5deg);
        }

        /* Section heading */

        .sl-section-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          margin-bottom: 22px;
        }

        .sl-section-heading h2 {
          margin: 0;
          font-size: 22px;
          font-weight: 800;
          color: var(--sl-text);
        }

        .sl-section-heading span {
          color: var(--sl-muted);
          font-size: 13px;
          font-weight: 600;
        }

        /* Lesson grid */

        .sl-lesson-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 22px;
          width: 100%;
        }

        .sl-lesson-card {
          position: relative;
          display: flex;
          flex-direction: column;
          min-width: 0;
          min-height: 255px;
          padding: 25px;
          border-radius: 25px;
          border: 1px solid #eeebf5;
          background: var(--sl-white);
          box-shadow: 0 5px 20px rgba(64, 52, 105, 0.055);
          transition:
            transform 0.25s ease,
            box-shadow 0.25s ease,
            border-color 0.25s ease;
          animation: sl-fade-up 0.45s both;
        }

        .sl-lesson-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 14px 32px rgba(91, 72, 148, 0.11);
          border-color: var(--sl-purple-border);
        }

        .sl-lesson-card:nth-child(even) {
          border-bottom: 3px solid var(--sl-orange);
        }

        .sl-lesson-card:nth-child(odd) {
          border-bottom: 3px solid #c9bcff;
        }

        .sl-lesson-number {
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          width: 49px;
          height: 49px;
          margin-bottom: 19px;
          border-radius: 17px;
          font-size: 19px;
          font-weight: 850;
        }

        .sl-lesson-card:nth-child(odd) .sl-lesson-number {
          background: var(--sl-purple-light);
          color: var(--sl-purple-dark);
        }

        .sl-lesson-card:nth-child(even) .sl-lesson-number {
          background: var(--sl-orange-light);
          color: #d98538;
        }

        .sl-lesson-card h3 {
          margin: 0 0 11px;
          color: #353249;
          font-size: 20px;
          line-height: 1.4;
          font-weight: 800;
          overflow-wrap: anywhere;
        }

        .sl-lesson-description {
          flex: 1;
          margin: 0 0 23px;
          color: var(--sl-muted);
          font-size: 14px;
          line-height: 1.75;
          overflow-wrap: anywhere;
        }

        /* Learn button */

        .sl-learn-button {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          width: 100%;
          min-height: 49px;
          padding: 12px 16px;
          border-radius: 15px;
          background: var(--sl-purple);
          color: white;
          font-size: 14px;
          font-weight: 750;
          text-decoration: none;
          text-align: center;
          transition: all 0.2s ease;
        }

        .sl-learn-button:hover {
          background: var(--sl-purple-dark);
          box-shadow: 0 6px 16px rgba(112, 91, 208, 0.2);
        }

        .sl-learn-arrow {
          font-size: 18px;
          transition: transform 0.2s ease;
        }

        .sl-learn-button:hover .sl-learn-arrow {
          transform: translateX(4px);
        }

        /* Loading skeleton */

        .sl-skeleton {
          min-height: 255px;
          padding: 25px;
          border-radius: 25px;
          background: white;
          border: 1px solid #eeebf5;
        }

        .sl-skeleton-block {
          border-radius: 12px;
          background: linear-gradient(
            90deg,
            #f0edff 25%,
            #faf3ed 50%,
            #f0edff 75%
          );
          background-size: 200% 100%;
          animation: sl-shimmer 1.5s infinite linear;
        }

        .sl-skeleton-icon {
          width: 49px;
          height: 49px;
          margin-bottom: 20px;
        }

        .sl-skeleton-title {
          width: 70%;
          height: 18px;
          margin-bottom: 17px;
        }

        .sl-skeleton-line {
          width: 100%;
          height: 11px;
          margin-bottom: 11px;
        }

        .sl-skeleton-line.short {
          width: 65%;
        }

        /* Error and empty states */

        .sl-error {
          padding: 19px 22px;
          border: 1px solid #ffd5d5;
          border-left: 5px solid #e87575;
          border-radius: 17px;
          background: #fff1f1;
          color: #bd4848;
          font-size: 14px;
          font-weight: 650;
          line-height: 1.6;
          overflow-wrap: anywhere;
        }

        .sl-empty {
          display: grid;
          justify-items: center;
          gap: 12px;
          padding: 55px 25px;
          border: 2px dashed var(--sl-purple-border);
          border-radius: 27px;
          background: linear-gradient(
            135deg,
            #faf9ff,
            #fff8f0
          );
          text-align: center;
        }

        .sl-empty-icon {
          display: grid;
          place-items: center;
          width: 76px;
          height: 76px;
          border-radius: 25px;
          background: var(--sl-orange-light);
          font-size: 38px;
        }

        .sl-empty h3 {
          margin: 5px 0 0;
          color: var(--sl-text);
          font-size: 19px;
          font-weight: 800;
        }

        .sl-empty p {
          margin: 0;
          color: var(--sl-muted);
          font-size: 14px;
          line-height: 1.6;
        }

        /* Animations */

        @keyframes sl-fade-up {
          from {
            opacity: 0;
            transform: translateY(15px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes sl-shimmer {
          from {
            background-position: 200% 0;
          }
          to {
            background-position: -200% 0;
          }
        }

        /* Large tablets and iPad Pro landscape */

        @media (min-width: 1100px) {
          .sl-lesson-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
            gap: 24px;
          }
        }

        /* iPad Pro portrait and medium tablets */

        @media (max-width: 1024px) {
          .subject-lessons-page {
            padding: 28px 26px 50px;
          }

          .sl-hero {
            min-height: 185px;
            padding: 30px;
          }

          .sl-hero-decoration {
            width: 95px;
            height: 95px;
            font-size: 46px;
            border-radius: 27px;
          }

          .sl-lesson-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 18px;
          }

          .sl-lesson-card {
            min-height: 245px;
            padding: 22px;
          }
        }

        /* iPad Mini portrait and smaller tablets */

        @media (max-width: 768px) {
          .subject-lessons-page {
            padding: 24px 22px 45px;
          }

          .sl-hero {
            min-height: 170px;
            margin: 22px 0 30px;
            padding: 27px;
            border-radius: 25px;
          }

          .sl-hero h1 {
            font-size: 32px;
          }

          .sl-hero-decoration {
            width: 80px;
            height: 80px;
            font-size: 40px;
            border-radius: 23px;
          }

          .sl-lesson-grid {
            gap: 16px;
          }

          .sl-lesson-card {
            min-height: 240px;
            padding: 20px;
            border-radius: 22px;
          }

          .sl-lesson-card h3 {
            font-size: 18px;
          }

          .sl-lesson-description {
            font-size: 13px;
          }

          .sl-learn-button {
            min-height: 48px;
            font-size: 13px;
          }
        }

        /* Mobile phones */

        @media (max-width: 540px) {
          .subject-lessons-page {
            padding: 20px 17px 35px;
          }

          .sl-back {
            min-height: 42px;
            font-size: 13px;
          }

          .sl-hero {
            min-height: 150px;
            margin: 19px 0 26px;
            padding: 23px 20px;
            border-radius: 22px;
          }

          .sl-hero h1 {
            margin-top: 12px;
            font-size: 27px;
          }

          .sl-hero p {
            font-size: 13px;
          }

          .sl-hero-badge {
            padding: 7px 11px;
            font-size: 10px;
          }

          .sl-hero-decoration {
            width: 62px;
            height: 62px;
            border-radius: 19px;
            font-size: 31px;
          }

          .sl-section-heading {
            margin-bottom: 17px;
          }

          .sl-section-heading h2 {
            font-size: 19px;
          }

          .sl-section-heading span {
            font-size: 11px;
          }

          .sl-lesson-grid {
            grid-template-columns: 1fr;
            gap: 15px;
          }

          .sl-lesson-card {
            min-height: 220px;
            padding: 21px;
            border-radius: 21px;
          }

          .sl-lesson-number {
            width: 44px;
            height: 44px;
            margin-bottom: 15px;
            border-radius: 14px;
            font-size: 17px;
          }

          .sl-lesson-card h3 {
            font-size: 19px;
          }

          .sl-lesson-description {
            margin-bottom: 19px;
            font-size: 14px;
          }

          .sl-learn-button {
            min-height: 49px;
            font-size: 14px;
          }

          .sl-empty {
            padding: 40px 18px;
          }
        }

        /* Very small phones */

        @media (max-width: 360px) {
          .subject-lessons-page {
            padding-left: 13px;
            padding-right: 13px;
          }

          .sl-hero {
            padding: 20px 16px;
          }

          .sl-hero-decoration {
            width: 52px;
            height: 52px;
            font-size: 26px;
          }

          .sl-hero h1 {
            font-size: 24px;
          }

          .sl-lesson-card {
            padding: 18px;
          }
        }

        /* Landscape tablets */

        @media (min-width: 700px) and (max-width: 1100px)
          and (orientation: landscape) {
          .sl-lesson-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }

          .sl-lesson-card {
            min-height: 250px;
          }
        }

        /* Reduce motion accessibility */

        @media (prefers-reduced-motion: reduce) {
          .subject-lessons-page *,
          .subject-lessons-page *::before,
          .subject-lessons-page *::after {
            animation-duration: 0.01ms !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>

      {/* Back button */}

      <Link to="/start-learning" className="sl-back">
        <span aria-hidden="true">←</span>
        All subjects
      </Link>

      {/* Hero */}

      <section className="sl-hero">
        <div className="sl-hero-content">
          <span className="sl-hero-badge">
            ✨ Your lessons
          </span>

          <h1>{subject}</h1>

          {!loading && !error && lessons.length > 0 && (
            <p>
              {lessons.length} {lessons.length === 1 ? 'lesson' : 'lessons'} ready for you. Let's start learning!
            </p>
          )}
        </div>

        <div className="sl-hero-decoration" aria-hidden="true">
          📚
        </div>
      </section>

      {/* Loading */}

      {loading && (
        <div
          className="sl-lesson-grid"
          role="status"
          aria-live="polite"
        >
          <span className="sr-only">Loading your lessons...</span>

          {[0, 1, 2, 3].map((i) => (
            <div className="sl-skeleton" key={i}>
              <div className="sl-skeleton-block sl-skeleton-icon" />
              <div className="sl-skeleton-block sl-skeleton-title" />
              <div className="sl-skeleton-block sl-skeleton-line" />
              <div className="sl-skeleton-block sl-skeleton-line short" />
            </div>
          ))}
        </div>
      )}

      {/* Error */}

      {error && (
        <div className="sl-error" role="alert">
          {error}
        </div>
      )}

      {/* Empty state */}

      {!loading && !error && !lessons.length && (
        <div className="sl-empty">
          <div className="sl-empty-icon" aria-hidden="true">
            📚
          </div>

          <h3>No lessons available yet!</h3>

          <p>
            Your teacher will add lessons here soon. Come back again!
          </p>
        </div>
      )}

      {/* Lessons */}

      {!loading && !error && lessons.length > 0 && (
        <>
          <div className="sl-section-heading">
            <h2>Choose a lesson</h2>
            <span>{lessons.length} available</span>
          </div>

          <ul className="sl-lesson-grid" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {lessons.map((lesson, i) => (
              <li
                key={lesson.id}
                className="sl-lesson-card"
                style={{ animationDelay: `${i * 70}ms` }}
              >
                <span className="sl-lesson-number">
                  {i + 1}
                </span>

                <h3>{lesson.title}</h3>

                <p className="sl-lesson-description">
                  {lesson.description}
                </p>

                <Link
                  to={`/tutor-session?lesson=${encodeURIComponent(lesson.id)}`}
                  className="sl-learn-button"
                >
                  Learn with your tutor
                  <span className="sl-learn-arrow" aria-hidden="true">
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}

    </main>
  );
}
