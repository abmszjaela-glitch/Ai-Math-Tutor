
import { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft, ArrowRight, Check, CheckCircle2, Home,
  RotateCcw, Sparkles, Volume2, VolumeX, XCircle
} from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { practiceRequest } from './Practice/practiceApi';
import TutorAvatar from './TutorAvatar';

const TUTOR_IDS = ['kanga', 'koala', 'pandy'];

function tutorFromStorage() {
  try {
    const stored = window.localStorage.getItem('selectedTutorId');
    return TUTOR_IDS.includes(stored) ? stored : 'kanga';
  } catch {
    return 'kanga';
  }
}

function QuestionFigure({ question }) {
  if (!question?.visual) return null;

  return (
    <figure className="lesson-game-figure">
      <span aria-hidden="true">🧩</span>
      <figcaption>{question.visual}</figcaption>
    </figure>
  );
}

function requestLessonAttempt(lessonId, signal) {
  return practiceRequest('/lesson-sessions/start', {
    method: 'POST',
    signal,
    body: JSON.stringify({ lessonId }),
  });
}

function GameResults({ result, onRetry, speaking, onSpeak }) {
  const stars = result.score >= 90 ? 3 : result.score >= 70 ? 2 : result.score >= 40 ? 1 : 0;
  const review = result.reviews || [];

  return (
    <section className="lesson-game-results" aria-live="polite">
      <div className="lesson-game-results-icon" aria-hidden="true">
        {result.score >= 70 ? '🏆' : '🌱'}
      </div>

      <p className="lesson-game-eyebrow">
        GRADE {result.grade} · {result.subject}
      </p>

      <h2>{result.score >= 70 ? 'Brilliant learning!' : 'Every try helps you grow!'}</h2>

      <p className="lesson-game-result-title">{result.title}</p>

      <div className="lesson-game-score">
        {result.score}<span>%</span>
      </div>

      <p className="lesson-game-score-copy">
        {result.correct} of {result.total} correct on the first try · {result.solved} solved with practice
      </p>

      <div className="lesson-game-stars" aria-label={`${stars} stars earned`}>
        {[1, 2, 3].map((star) => (
          <span key={star} aria-hidden="true">
            {star <= stars ? '⭐' : '☆'}
          </span>
        ))}
      </div>

      <div className="lesson-game-result-actions">
        <button className="lesson-game-button" type="button" onClick={onRetry}>
          <RotateCcw size={18} /> Play this lesson again
        </button>

        <Link className="lesson-game-button lesson-game-button-secondary" to="/practice/progress">
          See my progress <ArrowRight size={18} />
        </Link>
      </div>

      <div className="lesson-game-review">
        <h3>Let’s review what you learned ✨</h3>

        {review.map((item, index) => (
          <article
            className={`lesson-game-review-item ${item.correct ? 'is-correct' : 'needs-practice'}`}
            key={item.id}
          >
            <div className="lesson-game-review-heading">
              {item.correct ? <CheckCircle2 size={20} /> : <XCircle size={20} />}
              <span>
                Question {index + 1} · {item.correct ? 'First-try star!' : item.solved ? 'Solved after a retry' : 'Keep practising'}
              </span>
            </div>

            <p>{item.prompt}</p>
            <strong>Answer: {item.answer}{item.unit ? ` ${item.unit}` : ''}</strong>
            <small>{item.explanation}</small>
          </article>
        ))}
      </div>

      <button className="lesson-game-speak" type="button" onClick={onSpeak}>
        {speaking ? <VolumeX size={18} /> : <Volume2 size={18} />}
        Hear your result
      </button>
    </section>
  );
}

export default function PracticeSessions() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const lessonId = searchParams.get('lesson') || '';

  const [tutorId] = useState(tutorFromStorage);
  const [student, setStudent] = useState(null);
  const [attempt, setAttempt] = useState(null);
  const [phase, setPhase] = useState(lessonId ? 'loading' : 'error');
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(
    lessonId ? '' : 'This practice game needs a lesson. Please return to your tutor and choose a lesson first.'
  );
  const [result, setResult] = useState(null);
  const [speaking, setSpeaking] = useState(false);

  const speak = useCallback((text) => {
    if (
      !('speechSynthesis' in window) ||
      typeof window.SpeechSynthesisUtterance !== 'function'
    ) return;

    window.speechSynthesis.cancel();

    const utterance = new window.SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 0.92;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);

    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  }, []);

  const cancelSpeech = useCallback(() => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  }, []);

  const startAttempt = useCallback(async (signal) => {
    try {
      const data = await requestLessonAttempt(lessonId, signal);

      if (signal?.aborted) return;

      setStudent(data.student);
      setAttempt(data.attempt);
      setQuestionIndex(0);
      setSelectedAnswer('');
      setFeedback(null);
      setResult(null);
      setPhase('intro');
    } catch (requestError) {
      if (signal?.aborted) return;

      if (requestError.status === 401) {
        navigate('/login', { replace: true });
        return;
      }

      setError(requestError.message || 'We could not load this lesson game. Please try again.');
      setPhase('error');
    }
  }, [lessonId, navigate]);

  useEffect(() => {
    if (!lessonId) return undefined;

    const controller = new AbortController();

    requestLessonAttempt(lessonId, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;

        setStudent(data.student);
        setAttempt(data.attempt);
        setQuestionIndex(0);
        setSelectedAnswer('');
        setFeedback(null);
        setError('');
        setPhase('intro');
      })
      .catch((requestError) => {
        if (controller.signal.aborted) return;

        if (requestError.status === 401) {
          navigate('/login', { replace: true });
          return;
        }

        setError(requestError.message || 'We could not load this lesson game. Please try again.');
        setPhase('error');
      });

    return () => {
      controller.abort();
      cancelSpeech();
    };
  }, [lessonId, navigate, cancelSpeech]);

  const currentQuestion = attempt?.questions?.[questionIndex];

  const beginGame = () => {
    setPhase('playing');

    if (attempt) {
      const opening = `${attempt.title}. ${attempt.summary} Here is a quick example. ${attempt.example} First question. ${attempt.questions[0].prompt}`;
      speak(opening);
    }
  };

  const chooseAnswer = async (answer) => {
    if (!attempt || !currentQuestion || busy || feedback?.correct) return;

    setSelectedAnswer(answer);
    setBusy(true);
    setError('');

    try {
      const data = await practiceRequest('/lesson-sessions/answer', {
        method: 'POST',
        body: JSON.stringify({
          token: attempt.token,
          questionId: currentQuestion.id,
          answer,
        }),
      });

      setFeedback(data);

      const unit = currentQuestion.unit ? ` ${currentQuestion.unit}` : '';

      speak(
        data.correct
          ? `${data.feedback} ${data.explanation}`
          : `${data.feedback} The correct answer is ${data.correctAnswer}${unit}. ${data.explanation}`
      );
    } catch (requestError) {
      if (requestError.status === 401) {
        navigate('/login', { replace: true });
      }

      setError(requestError.message || 'We could not check that answer. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const nextQuestion = async () => {
    if (!attempt || !feedback?.correct || busy) return;

    if (questionIndex < attempt.questions.length - 1) {
      const nextIndex = questionIndex + 1;

      setQuestionIndex(nextIndex);
      setSelectedAnswer('');
      setFeedback(null);
      setError('');

      speak(`Question ${nextIndex + 1}. ${attempt.questions[nextIndex].prompt}`);
      return;
    }

    setBusy(true);
    setError('');

    try {
      const data = await practiceRequest('/lesson-sessions/submit', {
        method: 'POST',
        body: JSON.stringify({ token: attempt.token }),
      });

      setResult(data.result);
      setPhase('complete');

      speak(
        `You scored ${data.result.score} percent on ${data.result.title}. ${data.result.correct} out of ${data.result.total} correct on your first try. Great work!`
      );
    } catch (requestError) {
      if (requestError.status === 401) {
        navigate('/login', { replace: true });
      }

      setError(requestError.message || 'We could not save your score. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const retryQuestion = () => {
    setSelectedAnswer('');
    setFeedback(null);
    setError('');
  };

  const replayLesson = () => {
    cancelSpeech();
    setPhase('loading');
    setError('');
    startAttempt();
  };

  const retryAttempt = () => {
    setPhase('loading');
    setError('');
    startAttempt();
  };

  const hearLesson = () => {
    if (!attempt) return;

    speak(
      `${attempt.title}. ${attempt.summary} ${attempt.steps.join('. ')} For example: ${attempt.example}`
    );
  };

  const tutorName = tutorId === 'pandy'
    ? 'Pandy'
    : tutorId === 'koala'
      ? 'Koala'
      : 'Kanga';

  return (
    <main className="lesson-game-page">

      <style>{`
        .lesson-game-page {
          --game-purple: #8068df;
          --game-purple-dark: #654cc9;
          --game-purple-light: #f0ecff;
          --game-purple-border: #e2dafd;
          --game-orange: #ffb66e;
          --game-orange-light: #fff2e4;
          --game-orange-border: #ffe1c0;
          --game-green: #199b85;
          --game-green-light: #e6f8f2;
          --game-text: #333047;
          --game-muted: #858197;
          --game-white: #ffffff;

          min-height: 100vh;
          width: 100%;
          padding: 22px 32px 55px;
          background:
            radial-gradient(ellipse at 5% 5%, #f0eaff 0%, transparent 30%),
            radial-gradient(ellipse at 95% 20%, #fff0df 0%, transparent 28%),
            #faf9ff;
          color: var(--game-text);
          font-family: inherit;
          box-sizing: border-box;
          overflow-x: hidden;
        }

        .lesson-game-page *,
        .lesson-game-page *::before,
        .lesson-game-page *::after {
          box-sizing: border-box;
        }

        .lesson-game-page button,
        .lesson-game-page a {
          font-family: inherit;
        }

        /* Navigation */

        .lesson-game-header {
          width: 100%;
          max-width: 1200px;
          margin: 0 auto 25px;
          display: flex;
          justify-content: flex-end;
        }

        .lesson-game-header nav {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .lesson-game-nav-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          min-height: 43px;
          padding: 9px 16px;
          border: 1px solid #e9e5f4;
          border-radius: 13px;
          background: white;
          color: var(--game-text);
          text-decoration: none;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          transition: all .2s ease;
        }

        .lesson-game-nav-button:hover {
          background: var(--game-purple-light);
          border-color: var(--game-purple-border);
          color: var(--game-purple-dark);
        }

        /* Main layout */

        .lesson-game-layout {
          width: 100%;
          max-width: 1200px;
          margin: 0 auto;
        }

        /* Lesson heading */

        .lesson-game-heading {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 25px;
          padding: 27px 32px;
          margin-bottom: 24px;
          border: 1px solid var(--game-purple-border);
          border-radius: 25px;
          background: linear-gradient(115deg, #eae5ff, #f4efff 65%, #fff0df);
          overflow: hidden;
        }

        .lesson-game-heading > div:first-child {
          min-width: 0;
        }

        .lesson-game-heading h1 {
          margin: 8px 0 7px;
          color: #393052;
          font-size: clamp(25px, 3vw, 36px);
          font-weight: 850;
          line-height: 1.25;
          letter-spacing: -.8px;
          overflow-wrap: anywhere;
        }

        .lesson-game-heading > div:first-child > p:last-child {
          margin: 0;
          color: #77718d;
          font-size: 14px;
          line-height: 1.6;
        }

        .lesson-game-eyebrow {
          margin: 0;
          color: var(--game-purple-dark);
          font-size: 11px;
          font-weight: 850;
          letter-spacing: 1.5px;
          text-transform: uppercase;
        }

        .lesson-game-student-badge {
          flex-shrink: 0;
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 17px;
          border: 1px solid white;
          border-radius: 17px;
          background: rgba(255,255,255,.82);
          box-shadow: 0 4px 15px rgba(80,60,120,.05);
          font-size: 13px;
          font-weight: 750;
        }

        .lesson-game-student-badge > span:first-child {
          display: grid;
          place-items: center;
          width: 38px;
          height: 38px;
          border-radius: 12px;
          background: var(--game-orange-light);
          font-size: 20px;
        }

        .lesson-game-student-badge small {
          display: block;
          margin-top: 4px;
          color: var(--game-muted);
          font-size: 11px;
          font-weight: 600;
        }

        /* Lesson and tutor columns */

        .lesson-game-main {
          display: grid;
          grid-template-columns: minmax(0, 1fr) 265px;
          align-items: stretch;
          gap: 22px;
        }

        .lesson-game-board {
          min-width: 0;
          min-height: 410px;
          padding: 30px;
          border: 1px solid #eeeaf5;
          border-radius: 25px;
          background: white;
          box-shadow: 0 8px 28px rgba(64,48,110,.06);
        }

        /* Intro screen */

        .lesson-game-intro {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
        }

        .lesson-game-intro-art {
          display: flex;
          align-items: center;
          gap: 13px;
          margin-bottom: 23px;
          font-size: 25px;
        }

        .lesson-game-intro-art span:nth-child(1) {
          color: var(--game-purple);
        }

        .lesson-game-intro-art span:nth-child(2) {
          color: var(--game-orange);
        }

        .lesson-game-intro-art span:nth-child(3) {
          color: var(--game-green);
        }

        .lesson-game-intro h2 {
          margin: 10px 0 19px;
          color: var(--game-text);
          font-size: clamp(23px, 2.4vw, 29px);
          line-height: 1.3;
          font-weight: 850;
        }

        .lesson-game-intro ol {
          display: grid;
          gap: 13px;
          width: 100%;
          margin: 0 0 22px;
          padding: 0;
          list-style: none;
        }

        .lesson-game-intro ol li {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          color: #625e75;
          font-size: 14px;
          line-height: 1.6;
        }

        .lesson-game-intro ol li span {
          display: grid;
          place-items: center;
          flex-shrink: 0;
          width: 27px;
          height: 27px;
          border-radius: 9px;
          background: var(--game-purple-light);
          color: var(--game-purple-dark);
          font-size: 12px;
          font-weight: 850;
        }

        .lesson-game-intro ol li:nth-child(even) span {
          background: var(--game-orange-light);
          color: #d1843b;
        }

        .lesson-game-example {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          width: 100%;
          padding: 18px;
          border: 1px solid var(--game-orange-border);
          border-radius: 17px;
          background: #fff8ec;
          color: #d18b3e;
        }

        .lesson-game-example > svg {
          flex-shrink: 0;
          margin-top: 2px;
        }

        .lesson-game-example strong {
          display: block;
          margin-bottom: 6px;
          color: #9d672d;
          font-size: 13px;
          font-weight: 800;
        }

        .lesson-game-example p {
          margin: 0;
          color: #755a3b;
          font-size: 14px;
          line-height: 1.65;
          overflow-wrap: anywhere;
        }

        .lesson-game-challenge {
          margin: 19px 0;
          color: #77718a;
          font-size: 13px;
          font-weight: 650;
          line-height: 1.6;
        }

        /* Buttons */

        .lesson-game-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          min-height: 49px;
          padding: 12px 20px;
          border: 1px solid var(--game-purple);
          border-radius: 13px;
          background: var(--game-purple);
          color: white;
          text-decoration: none;
          text-align: center;
          font-size: 14px;
          font-weight: 750;
          cursor: pointer;
          transition: all .2s ease;
        }

        .lesson-game-button:hover:not(:disabled) {
          background: var(--game-purple-dark);
          border-color: var(--game-purple-dark);
          transform: translateY(-2px);
          box-shadow: 0 6px 15px rgba(101,76,201,.2);
        }

        .lesson-game-button:disabled {
          opacity: .6;
          cursor: not-allowed;
        }

        .lesson-game-button-secondary {
          background: white;
          color: var(--game-purple-dark);
          border-color: var(--game-purple-border);
        }

        .lesson-game-button-secondary:hover:not(:disabled) {
          background: var(--game-purple-light);
          color: var(--game-purple-dark);
        }

        /* Tutor panel */

        .lesson-game-coach {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: flex-start;
          min-width: 0;
          min-height: 410px;
          padding: 25px 19px;
          border: 1px solid var(--game-orange-border);
          border-radius: 25px;
          background: linear-gradient(155deg, #fff7ed, #fff 65%);
          text-align: center;
          box-shadow: 0 8px 25px rgba(110,76,42,.05);
          overflow: hidden;
        }

        .lesson-game-coach-art {
          position: relative;
          display: grid;
          place-items: center;
          width: 100%;
          min-height: 185px;
          margin-bottom: 14px;
          border-radius: 21px;
          background: linear-gradient(140deg, #f1ebff, #fff0df);
        }

        .lesson-game-coach-art > div,
        .lesson-game-coach-art > img {
          position: relative;
          z-index: 1;
          max-width: 100%;
        }

        .lesson-game-coach-sparkle {
          position: absolute;
          color: var(--game-orange);
          font-size: 25px;
        }

        .sparkle-one {
          top: 22px;
          left: 22px;
        }

        .sparkle-two {
          right: 22px;
          bottom: 22px;
          color: var(--game-purple);
        }

        .lesson-game-coach-name {
          margin: 5px 0 7px;
          color: var(--game-text);
          font-size: 19px;
          font-weight: 850;
        }

        .lesson-game-coach-name span {
          display: block;
          margin-top: 5px;
          color: var(--game-muted);
          font-size: 12px;
          font-weight: 600;
        }

        .lesson-game-coach-copy {
          max-width: 210px;
          margin: 7px 0 19px;
          color: #858096;
          font-size: 12px;
          line-height: 1.7;
        }

        .lesson-game-speak {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          min-height: 42px;
          padding: 10px 15px;
          border: 1px solid #ccebe3;
          border-radius: 12px;
          background: #edfaf6;
          color: #198b79;
          font-size: 12px;
          font-weight: 800;
          cursor: pointer;
          transition: all .2s ease;
        }

        .lesson-game-speak:hover:not(:disabled) {
          background: #dcf5ed;
        }

        .lesson-game-speak:disabled {
          opacity: .65;
          cursor: not-allowed;
        }

        /* Questions */

        .lesson-game-question {
          display: flex;
          flex-direction: column;
          width: 100%;
        }

        .lesson-game-question-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 15px;
        }

        .lesson-game-pill {
          padding: 7px 12px;
          border-radius: 30px;
          background: var(--game-orange-light);
          color: #b87531;
          font-size: 11px;
          font-weight: 800;
        }

        .lesson-game-progress {
          width: 100%;
          height: 9px;
          margin-bottom: 27px;
          border-radius: 20px;
          background: #f0edfa;
          overflow: hidden;
        }

        .lesson-game-progress span {
          display: block;
          height: 100%;
          border-radius: inherit;
          background: linear-gradient(90deg, #8b75e9, #ffb66e);
          transition: width .3s ease;
        }

        .lesson-game-question h2 {
          margin: 0 0 23px;
          color: var(--game-text);
          font-size: clamp(22px, 2.5vw, 30px);
          font-weight: 850;
          line-height: 1.45;
          overflow-wrap: anywhere;
        }

        .lesson-game-figure {
          display: flex;
          align-items: center;
          gap: 15px;
          margin: 0 0 22px;
          padding: 17px;
          border: 1px solid var(--game-purple-border);
          border-radius: 17px;
          background: #faf8ff;
        }

        .lesson-game-figure > span {
          font-size: 32px;
        }

        .lesson-game-figure figcaption {
          color: #625d78;
          font-size: 14px;
          line-height: 1.6;
        }

        .lesson-game-options {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 13px;
        }

        .lesson-game-option {
          display: flex;
          align-items: center;
          gap: 12px;
          min-width: 0;
          min-height: 65px;
          padding: 14px;
          border: 1.5px solid #e9e5f2;
          border-radius: 16px;
          background: white;
          color: var(--game-text);
          text-align: left;
          cursor: pointer;
          transition: all .2s ease;
        }

        .lesson-game-option > span {
          display: grid;
          place-items: center;
          flex-shrink: 0;
          width: 33px;
          height: 33px;
          border-radius: 11px;
          background: var(--game-purple-light);
          color: var(--game-purple-dark);
          font-size: 13px;
          font-weight: 850;
        }

        .lesson-game-option strong {
          flex: 1;
          min-width: 0;
          font-size: 15px;
          font-weight: 750;
          overflow-wrap: anywhere;
        }

        .lesson-game-option:hover:not(:disabled) {
          border-color: var(--game-purple);
          background: #faf8ff;
          transform: translateY(-2px);
        }

        .lesson-game-option.is-selected {
          border-color: var(--game-purple);
          background: var(--game-purple-light);
        }

        .lesson-game-option.is-right {
          border-color: #70c9a9;
          background: #e8f8ef;
          color: #177a58;
        }

        .lesson-game-option.is-wrong {
          border-color: #ef9b9b;
          background: #fff0f0;
          color: #ba4a4a;
        }

        .lesson-game-status {
          margin: 15px 0;
          color: var(--game-purple-dark);
          font-size: 13px;
          font-weight: 700;
        }

        .lesson-game-inline-error {
          padding: 12px;
          border-radius: 12px;
          background: #fff0f0;
          color: #b74444;
          font-size: 13px;
        }

        .lesson-game-feedback {
          display: flex;
          align-items: flex-start;
          gap: 13px;
          margin-top: 20px;
          padding: 17px;
          border-radius: 17px;
        }

        .lesson-game-feedback > span {
          font-size: 25px;
        }

        .lesson-game-feedback.is-right {
          border: 1px solid #bce8d1;
          background: #ecf9f1;
          color: #247d54;
        }

        .lesson-game-feedback.is-wrong {
          border: 1px solid #ffdfb6;
          background: #fff6e9;
          color: #a76b2f;
        }

        .lesson-game-feedback strong {
          display: block;
          font-size: 14px;
          line-height: 1.5;
        }

        .lesson-game-feedback p {
          margin: 6px 0 0;
          font-size: 13px;
          line-height: 1.6;
        }

        .lesson-game-question-actions {
          display: flex;
          justify-content: flex-end;
          margin-top: 23px;
        }

        /* Results */

        .lesson-game-results {
          display: flex;
          flex-direction: column;
          align-items: center;
          width: 100%;
          text-align: center;
        }

        .lesson-game-results-icon {
          display: grid;
          place-items: center;
          width: 85px;
          height: 85px;
          margin-bottom: 16px;
          border-radius: 28px;
          background: linear-gradient(135deg, #f0eaff, #fff0df);
          font-size: 44px;
        }

        .lesson-game-results h2 {
          margin: 10px 0;
          font-size: clamp(24px, 3vw, 32px);
          font-weight: 850;
        }

        .lesson-game-result-title {
          color: var(--game-muted);
          font-size: 14px;
        }

        .lesson-game-score {
          margin: 10px 0;
          color: var(--game-purple-dark);
          font-size: clamp(55px, 7vw, 76px);
          line-height: 1.1;
          font-weight: 900;
        }

        .lesson-game-score span {
          font-size: 32px;
        }

        .lesson-game-score-copy {
          color: var(--game-muted);
          font-size: 13px;
          line-height: 1.6;
        }

        .lesson-game-stars {
          display: flex;
          gap: 12px;
          margin: 12px 0 22px;
          font-size: 30px;
        }

        .lesson-game-result-actions {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 12px;
          width: 100%;
        }

        .lesson-game-review {
          width: 100%;
          margin-top: 30px;
          text-align: left;
        }

        .lesson-game-review h3 {
          margin: 0 0 18px;
          font-size: 19px;
          font-weight: 850;
        }

        .lesson-game-review-item {
          display: grid;
          gap: 9px;
          margin-bottom: 13px;
          padding: 17px;
          border: 1px solid #e9e5f2;
          border-radius: 16px;
          background: #fff;
        }

        .lesson-game-review-item.is-correct {
          border-left: 4px solid #67bd91;
        }

        .lesson-game-review-item.needs-practice {
          border-left: 4px solid var(--game-orange);
        }

        .lesson-game-review-heading {
          display: flex;
          align-items: center;
          gap: 9px;
          font-size: 13px;
          font-weight: 800;
        }

        .lesson-game-review-item.is-correct .lesson-game-review-heading {
          color: #26835d;
        }

        .lesson-game-review-item.needs-practice .lesson-game-review-heading {
          color: #b87531;
        }

        .lesson-game-review-item p,
        .lesson-game-review-item strong,
        .lesson-game-review-item small {
          margin: 0;
          line-height: 1.6;
          overflow-wrap: anywhere;
        }

        .lesson-game-review-item p {
          font-size: 14px;
        }

        .lesson-game-review-item strong {
          font-size: 13px;
        }

        .lesson-game-review-item small {
          color: var(--game-muted);
          font-size: 12px;
        }

        .lesson-game-results > .lesson-game-speak {
          margin-top: 20px;
        }

        /* Loading and error */

        .lesson-game-message {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 370px;
          padding: 35px;
          border: 1px solid var(--game-purple-border);
          border-radius: 25px;
          background: white;
          text-align: center;
          box-shadow: 0 8px 25px rgba(64,48,110,.06);
        }

        .lesson-game-message > span {
          display: grid;
          place-items: center;
          width: 85px;
          height: 85px;
          margin-bottom: 20px;
          border-radius: 28px;
          background: linear-gradient(135deg, #f0eaff, #fff0df);
          font-size: 42px;
        }

        .lesson-game-message h1 {
          margin: 0 0 12px;
          font-size: 25px;
          font-weight: 850;
        }

        .lesson-game-message p {
          max-width: 550px;
          margin: 0 0 22px;
          color: var(--game-muted);
          font-size: 14px;
          line-height: 1.7;
        }

        .lesson-game-error {
          border-color: var(--game-orange-border);
        }

        /* Focus accessibility */

        .lesson-game-page button:focus-visible,
        .lesson-game-page a:focus-visible {
          outline: 3px solid rgba(128,104,223,.4);
          outline-offset: 3px;
        }

        /* Desktop and smaller laptops */

        @media (min-width: 1100px) {
          .lesson-game-page {
            padding: 28px 45px 60px;
          }

          .lesson-game-board {
            padding: 36px;
          }

          .lesson-game-coach {
            padding: 27px 20px;
          }

          .lesson-game-coach-art {
            min-height: 200px;
          }
        }

        /* Tablets and iPad Pro */

        @media (max-width: 1099px) {
          .lesson-game-page {
            padding: 22px 24px 45px;
          }

          .lesson-game-main {
            grid-template-columns: minmax(0, 1fr) 225px;
            gap: 17px;
          }

          .lesson-game-board {
            padding: 25px;
          }

          .lesson-game-coach {
            padding: 21px 15px;
          }

          .lesson-game-coach-art {
            min-height: 170px;
          }
        }

        /* iPad portrait and smaller tablets */

        @media (max-width: 850px) {
          .lesson-game-page {
            padding: 20px 23px 40px;
          }

          .lesson-game-main {
            grid-template-columns: minmax(0, 1fr) 210px;
            gap: 15px;
          }

          .lesson-game-heading {
            padding: 23px;
          }

          .lesson-game-board {
            padding: 22px;
          }

          .lesson-game-coach {
            min-height: 370px;
          }

          .lesson-game-coach-art {
            min-height: 150px;
          }

          .lesson-game-option {
            min-height: 59px;
          }
        }

        /* Smaller tablets */

        @media (max-width: 680px) {
          .lesson-game-main {
            grid-template-columns: 1fr;
          }

          .lesson-game-board {
            min-height: auto;
          }

          .lesson-game-coach {
            min-height: auto;
            display: grid;
            grid-template-columns: 115px minmax(0, 1fr);
            align-items: center;
            gap: 8px 17px;
            padding: 17px;
            text-align: left;
          }

          .lesson-game-coach-art {
            grid-row: span 3;
            min-height: 125px;
            margin: 0;
          }

          .lesson-game-coach-name {
            margin: 0;
            font-size: 17px;
          }

          .lesson-game-coach-copy {
            max-width: none;
            margin: 0;
          }

          .lesson-game-coach .lesson-game-speak {
            justify-self: start;
          }
        }

        /* Mobile */

        @media (max-width: 520px) {
          .lesson-game-page {
            padding: 14px 15px 35px;
          }

          .lesson-game-header {
            margin-bottom: 17px;
          }

          .lesson-game-nav-button {
            min-height: 42px;
            padding: 9px 13px;
            font-size: 12px;
          }

          .lesson-game-heading {
            flex-direction: column;
            align-items: flex-start;
            gap: 16px;
            margin-bottom: 16px;
            padding: 21px;
            border-radius: 21px;
          }

          .lesson-game-heading h1 {
            font-size: 27px;
          }

          .lesson-game-student-badge {
            width: 100%;
          }

          .lesson-game-main {
            gap: 14px;
          }

          .lesson-game-board {
            padding: 20px 17px;
            border-radius: 21px;
          }

          .lesson-game-intro-art {
            margin-bottom: 18px;
          }

          .lesson-game-intro h2 {
            font-size: 23px;
          }

          .lesson-game-intro ol {
            gap: 11px;
          }

          .lesson-game-example {
            padding: 15px;
          }

          .lesson-game-button {
            width: 100%;
            min-height: 50px;
          }

          .lesson-game-options {
            grid-template-columns: 1fr;
            gap: 11px;
          }

          .lesson-game-option {
            min-height: 58px;
          }

          .lesson-game-question h2 {
            font-size: 22px;
          }

          .lesson-game-question-actions {
            justify-content: stretch;
          }

          .lesson-game-coach {
            grid-template-columns: 95px minmax(0, 1fr);
            padding: 14px;
            border-radius: 20px;
          }

          .lesson-game-coach-art {
            min-height: 110px;
          }

          .lesson-game-coach-copy {
            font-size: 11px;
          }

          .lesson-game-coach .lesson-game-speak {
            min-height: 39px;
            padding: 8px 11px;
            font-size: 11px;
          }

          .lesson-game-result-actions {
            flex-direction: column;
          }

          .lesson-game-results h2 {
            font-size: 25px;
          }

          .lesson-game-message {
            min-height: 320px;
            padding: 25px 18px;
          }
        }

        /* Very small phones */

        @media (max-width: 360px) {
          .lesson-game-page {
            padding-left: 11px;
            padding-right: 11px;
          }

          .lesson-game-board {
            padding: 17px 13px;
          }

          .lesson-game-heading {
            padding: 17px;
          }

          .lesson-game-heading h1 {
            font-size: 24px;
          }

          .lesson-game-coach {
            grid-template-columns: 80px minmax(0, 1fr);
            gap: 8px 11px;
          }

          .lesson-game-coach-art {
            min-height: 95px;
          }

          .lesson-game-coach-name {
            font-size: 15px;
          }

          .lesson-game-intro h2 {
            font-size: 21px;
          }
        }

        /* Landscape tablets */

        @media (min-width: 681px) and (max-width: 1100px)
          and (orientation: landscape) {
          .lesson-game-main {
            grid-template-columns: minmax(0, 1fr) 230px;
          }

          .lesson-game-board,
          .lesson-game-coach {
            min-height: 390px;
          }
        }

        /* Reduced motion */

        @media (prefers-reduced-motion: reduce) {
          .lesson-game-page *,
          .lesson-game-page *::before,
          .lesson-game-page *::after {
            animation-duration: .01ms !important;
            transition-duration: .01ms !important;
          }
        }
      `}</style>

      {/* Navigation */}

      <header className="lesson-game-header">
        <nav aria-label="Practice navigation">
          <button
            type="button"
            className="lesson-game-nav-button"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft size={17} /> Back
          </button>

          <Link to="/" className="lesson-game-nav-button">
            <Home size={17} /> Home
          </Link>
        </nav>
      </header>

      <div className="lesson-game-layout">

        {/* Loading */}

        {phase === 'loading' && (
          <section className="lesson-game-message" role="status">
            <span>🧠</span>
            <h1>Getting your lesson ready…</h1>
            <p>Your grade and lesson are being checked.</p>
          </section>
        )}

        {/* Error */}

        {phase === 'error' && (
          <section className="lesson-game-message lesson-game-error" role="alert">
            <span>🛠️</span>
            <h1>Let’s get your game ready</h1>
            <p>{error}</p>

            <div className="lesson-game-result-actions">
              {lessonId && (
                <button className="lesson-game-button" type="button" onClick={retryAttempt}>
                  <RotateCcw size={18} /> Try again
                </button>
              )}

              <button
                className="lesson-game-button lesson-game-button-secondary"
                type="button"
                onClick={() => navigate('/practice')}
              >
                <ArrowLeft size={18} /> Back to practice
              </button>
            </div>
          </section>
        )}

        {/* Main lesson */}

        {attempt && student && phase !== 'loading' && phase !== 'error' && (
          <>
            <section className="lesson-game-heading">
              <div>
                <p className="lesson-game-eyebrow">
                  GRADE {student.grade} · {attempt.subject}
                </p>

                <h1>
                  {attempt.title} <span aria-hidden="true">✨</span>
                </h1>

                <p>{attempt.summary}</p>
              </div>

              <div className="lesson-game-student-badge">
                <span aria-hidden="true">🎒</span>
                <span>
                  {student.name || 'Math Explorer'}
                  <small>Grade {student.grade}</small>
                </span>
              </div>
            </section>

            <div className="lesson-game-main">

              {/* Lesson workspace */}

              <section className="lesson-game-board">

                {phase === 'intro' && (
                  <div className="lesson-game-intro">
                    <div className="lesson-game-intro-art" aria-hidden="true">
                      <span>🧩</span>
                      <span>⭐</span>
                      <span>🎯</span>
                    </div>

                    <p className="lesson-game-eyebrow">YOUR MINI LESSON</p>

                    <h2>Learn it, then play it!</h2>

                    <ol>
                      {attempt.steps.map((step, index) => (
                        <li key={step}>
                          <span>{index + 1}</span>
                          {step}
                        </li>
                      ))}
                    </ol>

                    <div className="lesson-game-example">
                      <Sparkles size={18} />

                      <div>
                        <strong>Quick example</strong>
                        <p>{attempt.example}</p>
                      </div>
                    </div>

                    <p className="lesson-game-challenge">
                      Answer {attempt.questions.length} questions. You can retry any tricky one! 🌈
                    </p>

                    <button
                      className="lesson-game-button"
                      type="button"
                      onClick={beginGame}
                    >
                      Let’s play! <ArrowRight size={18} />
                    </button>
                  </div>
                )}

                {/* Question */}

                {phase === 'playing' && currentQuestion && (
                  <div className="lesson-game-question" aria-live="polite">

                    <div className="lesson-game-question-top">
                      <p className="lesson-game-eyebrow">
                        QUESTION {questionIndex + 1} OF {attempt.questions.length}
                      </p>

                      <span className="lesson-game-pill">
                        {currentQuestion.difficulty} level
                      </span>
                    </div>

                    <div
                      className="lesson-game-progress"
                      role="progressbar"
                      aria-label="Lesson progress"
                      aria-valuemin={0}
                      aria-valuemax={attempt.questions.length}
                      aria-valuenow={questionIndex + (feedback?.correct ? 1 : 0)}
                    >
                      <span
                        style={{
                          width: `${((questionIndex + (feedback?.correct ? 1 : 0)) / attempt.questions.length) * 100}%`,
                        }}
                      />
                    </div>

                    <h2>{currentQuestion.prompt}</h2>

                    <QuestionFigure question={currentQuestion} />

                    <div className="lesson-game-options" role="group" aria-label="Choose an answer">
                      {currentQuestion.options.map((option, index) => {
                        const chosen = selectedAnswer === option;
                        const correctChoice = feedback?.correct && chosen;
                        const incorrectChoice = feedback && !feedback.correct && chosen;

                        return (
                          <button
                            key={`${currentQuestion.id}-${option}`}
                            type="button"
                            className={`lesson-game-option ${chosen ? 'is-selected' : ''} ${correctChoice ? 'is-right' : ''} ${incorrectChoice ? 'is-wrong' : ''}`}
                            disabled={busy || Boolean(feedback?.correct)}
                            onClick={() => chooseAnswer(option)}
                          >
                            <span>{String.fromCharCode(65 + index)}</span>

                            <strong>
                              {option}{currentQuestion.unit ? ` ${currentQuestion.unit}` : ''}
                            </strong>

                            {correctChoice && <Check size={19} />}
                          </button>
                        );
                      })}
                    </div>

                    {busy && (
                      <p className="lesson-game-status" role="status">
                        Checking your answer…
                      </p>
                    )}

                    {error && (
                      <p className="lesson-game-inline-error" role="alert">
                        {error}
                      </p>
                    )}

                    {feedback && !busy && (
                      <div
                        className={`lesson-game-feedback ${feedback.correct ? 'is-right' : 'is-wrong'}`}
                        role="status"
                      >
                        <span aria-hidden="true">
                          {feedback.correct ? '🎉' : '💡'}
                        </span>

                        <div>
                          <strong>
                            {feedback.correct
                              ? 'Brilliant! ⭐'
                              : `Not quite! The answer is ${feedback.correctAnswer}${currentQuestion.unit ? ` ${currentQuestion.unit}` : ''}.`}
                          </strong>

                          <p>{feedback.explanation}</p>
                        </div>
                      </div>
                    )}

                    <div className="lesson-game-question-actions">
                      {feedback?.correct ? (
                        <button
                          className="lesson-game-button"
                          type="button"
                          disabled={busy}
                          onClick={nextQuestion}
                        >
                          {questionIndex === attempt.questions.length - 1
                            ? 'See my score'
                            : 'Next question'}
                          <ArrowRight size={18} />
                        </button>
                      ) : feedback ? (
                        <button
                          className="lesson-game-button"
                          type="button"
                          onClick={retryQuestion}
                        >
                          <RotateCcw size={18} /> Try again
                        </button>
                      ) : null}
                    </div>
                  </div>
                )}

                {/* Results */}

                {phase === 'complete' && result && (
                  <GameResults
                    result={result}
                    onRetry={replayLesson}
                    speaking={speaking}
                    onSpeak={() =>
                      speak(
                        `You scored ${result.score} percent on ${result.title}. ${result.correct} out of ${result.total} correct on your first try. You solved ${result.solved} questions. Keep learning!`
                      )
                    }
                  />
                )}

              </section>

              {/* Tutor panel */}

              <aside className="lesson-game-coach" aria-label="Your speaking math coach">

                <div className="lesson-game-coach-art">
                  <span className="lesson-game-coach-sparkle sparkle-one" aria-hidden="true">
                    ✦
                  </span>

                  <span className="lesson-game-coach-sparkle sparkle-two" aria-hidden="true">
                    ✧
                  </span>

                  <TutorAvatar
                    tutorId={tutorId}
                    speaking={speaking}
                    size={154}
                  />
                </div>

                <p className="lesson-game-coach-name">
                  {tutorName}
                  <span>your coach</span>
                </p>

                <p className="lesson-game-coach-copy">
                  {speaking
                    ? 'I’m talking you through it!'
                    : 'I’ll cheer you on and read the lesson aloud.'}
                </p>

                <button
                  className="lesson-game-speak"
                  type="button"
                  onClick={
                    phase === 'complete'
                      ? () => speak(`Your score is ${result?.score} percent. Keep practising and you will get even stronger!`)
                      : hearLesson
                  }
                  disabled={!attempt || speaking}
                >
                  {speaking ? <VolumeX size={17} /> : <Volume2 size={17} />}
                  {speaking ? 'Speaking…' : 'Hear the lesson'}
                </button>

              </aside>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
