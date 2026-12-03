import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Home, RotateCcw, Sparkles, Volume2, VolumeX, XCircle } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { practiceRequest } from './Practice/practiceApi';
import TutorAvatar from './TutorAvatar';
import practiceBackground from '../assets/img/tutor-session/Peach Practice Study Board.png';
import './PracticeSessions.css';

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
      <div className="lesson-game-results-icon" aria-hidden="true">{result.score >= 70 ? '🏆' : '🌱'}</div>
      <p className="lesson-game-eyebrow">GRADE {result.grade} · {result.subject}</p>
      <h2>{result.score >= 70 ? 'Brilliant learning!' : 'Every try helps you grow!'}</h2>
      <p className="lesson-game-result-title">{result.title}</p>
      <div className="lesson-game-score">{result.score}<span>%</span></div>
      <p className="lesson-game-score-copy">
        {result.correct} of {result.total} correct on the first try · {result.solved} solved with practice
      </p>
      <div className="lesson-game-stars" aria-label={`${stars} stars earned`}>
        {[1, 2, 3].map((star) => <span key={star} aria-hidden="true">{star <= stars ? '⭐' : '☆'}</span>)}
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
          <article className={`lesson-game-review-item ${item.correct ? 'is-correct' : 'needs-practice'}`} key={item.id}>
            <div className="lesson-game-review-heading">
              {item.correct ? <CheckCircle2 size={20} /> : <XCircle size={20} />}
              <span>Question {index + 1} · {item.correct ? 'First-try star!' : item.solved ? 'Solved after a retry' : 'Keep practising'}</span>
            </div>
            <p>{item.prompt}</p>
            <strong>Answer: {item.answer}{item.unit ? ` ${item.unit}` : ''}</strong>
            <small>{item.explanation}</small>
          </article>
        ))}
      </div>
      <button className="lesson-game-speak" type="button" onClick={onSpeak} aria-label={speaking ? 'Tutor is speaking' : 'Hear your result'}>
        {speaking ? <VolumeX size={18} /> : <Volume2 size={18} />} Hear your result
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
  const [error, setError] = useState(lessonId ? '' : 'This practice game needs a lesson. Please return to your tutor and choose a lesson first.');
  const [result, setResult] = useState(null);
  const [speaking, setSpeaking] = useState(false);

  const speak = useCallback((text) => {
    if (!('speechSynthesis' in window) || typeof window.SpeechSynthesisUtterance !== 'function') return;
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
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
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
        body: JSON.stringify({ token: attempt.token, questionId: currentQuestion.id, answer }),
      });
      setFeedback(data);
      const unit = currentQuestion.unit ? ` ${currentQuestion.unit}` : '';
      speak(data.correct
        ? `${data.feedback} ${data.explanation}`
        : `${data.feedback} The correct answer is ${data.correctAnswer}${unit}. ${data.explanation}`);
    } catch (requestError) {
      if (requestError.status === 401) navigate('/login', { replace: true });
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
      speak(`You scored ${data.result.score} percent on ${data.result.title}. ${data.result.correct} out of ${data.result.total} correct on your first try. Great work!`);
    } catch (requestError) {
      if (requestError.status === 401) navigate('/login', { replace: true });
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
    speak(`${attempt.title}. ${attempt.summary} ${attempt.steps.join('. ')} For example: ${attempt.example}`);
  };

  return (
    <main className="lesson-game-page" style={{ '--lesson-game-board': `url("${practiceBackground}")` }}>
      <header className="lesson-game-header">
        <Link to="/practice" className="lesson-game-brand" aria-label="Numora practice home">
          <span aria-hidden="true">✦</span> Numora <small>PLAY & LEARN</small>
        </Link>
        <nav aria-label="Practice navigation">
          <button type="button" className="lesson-game-nav-button" onClick={() => navigate(-1)}><ArrowLeft size={17} /> Back</button>
          <Link to="/" className="lesson-game-nav-button"><Home size={17} /> Home</Link>
        </nav>
      </header>

      <div className="lesson-game-layout">
        {phase === 'loading' && <section className="lesson-game-message" role="status"><span>🧠</span><h1>Getting your lesson ready…</h1><p>Your grade and lesson are being checked.</p></section>}

        {phase === 'error' && <section className="lesson-game-message lesson-game-error" role="alert">
          <span>🛠️</span><h1>Let’s get your game ready</h1><p>{error}</p>
          <div className="lesson-game-result-actions">
            {lessonId && <button className="lesson-game-button" type="button" onClick={retryAttempt}><RotateCcw size={18} /> Try again</button>}
            <button className="lesson-game-button lesson-game-button-secondary" type="button" onClick={() => navigate('/practice')}><ArrowLeft size={18} /> Back to practice</button>
          </div>
        </section>}

        {attempt && student && phase !== 'loading' && phase !== 'error' && (
          <>
            <section className="lesson-game-heading">
              <div>
                <p className="lesson-game-eyebrow">GRADE {student.grade} · {attempt.subject}</p>
                <h1>{attempt.title} <span aria-hidden="true">✨</span></h1>
                <p>{attempt.summary}</p>
              </div>
              <div className="lesson-game-student-badge"><span aria-hidden="true">🎒</span><span>{student.name || 'Math Explorer'}<small>Grade {student.grade}</small></span></div>
            </section>

            <div className="lesson-game-main">
              <section className="lesson-game-board">
                {phase === 'intro' && (
                  <div className="lesson-game-intro">
                    <div className="lesson-game-intro-art" aria-hidden="true"><span>🧩</span><span>⭐</span><span>🎯</span></div>
                    <p className="lesson-game-eyebrow">YOUR MINI LESSON</p>
                    <h2>Learn it, then play it!</h2>
                    <ol>{attempt.steps.map((step, index) => <li key={step}><span>{index + 1}</span>{step}</li>)}</ol>
                    <div className="lesson-game-example"><Sparkles size={18} /><div><strong>Quick example</strong><p>{attempt.example}</p></div></div>
                    <p className="lesson-game-challenge">Answer {attempt.questions.length} questions. You can retry any tricky one! 🌈</p>
                    <button className="lesson-game-button" type="button" onClick={beginGame}>Let’s play! <ArrowRight size={18} /></button>
                  </div>
                )}

                {phase === 'playing' && currentQuestion && (
                  <div className="lesson-game-question" aria-live="polite">
                    <div className="lesson-game-question-top">
                      <p className="lesson-game-eyebrow">QUESTION {questionIndex + 1} OF {attempt.questions.length}</p>
                      <span className="lesson-game-pill">{currentQuestion.difficulty} level</span>
                    </div>
                    <div className="lesson-game-progress" role="progressbar" aria-label="Lesson progress" aria-valuemin={0} aria-valuemax={attempt.questions.length} aria-valuenow={questionIndex + (feedback?.correct ? 1 : 0)}>
                      <span style={{ width: `${((questionIndex + (feedback?.correct ? 1 : 0)) / attempt.questions.length) * 100}%` }} />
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
                            <strong>{option}{currentQuestion.unit ? ` ${currentQuestion.unit}` : ''}</strong>
                            {correctChoice && <Check size={19} />}
                          </button>
                        );
                      })}
                    </div>
                    {busy && <p className="lesson-game-status" role="status">Checking your answer…</p>}
                    {error && <p className="lesson-game-inline-error" role="alert">{error}</p>}
                    {feedback && !busy && (
                      <div className={`lesson-game-feedback ${feedback.correct ? 'is-right' : 'is-wrong'}`} role="status">
                        <span aria-hidden="true">{feedback.correct ? '🎉' : '💡'}</span>
                        <div>
                          <strong>{feedback.correct ? 'Brilliant! ⭐' : `Not quite! The answer is ${feedback.correctAnswer}${currentQuestion.unit ? ` ${currentQuestion.unit}` : ''}.`}</strong>
                          <p>{feedback.explanation}</p>
                        </div>
                      </div>
                    )}
                    <div className="lesson-game-question-actions">
                      {feedback?.correct
                        ? <button className="lesson-game-button" type="button" disabled={busy} onClick={nextQuestion}>{questionIndex === attempt.questions.length - 1 ? 'See my score' : 'Next question'} <ArrowRight size={18} /></button>
                        : feedback && <button className="lesson-game-button" type="button" onClick={retryQuestion}><RotateCcw size={18} /> Try again</button>}
                    </div>
                  </div>
                )}

                {phase === 'complete' && result && (
                  <GameResults
                    result={result}
                    onRetry={replayLesson}
                    speaking={speaking}
                    onSpeak={() => speak(`You scored ${result.score} percent on ${result.title}. ${result.correct} out of ${result.total} correct on your first try. You solved ${result.solved} questions. Keep learning!`)}
                  />
                )}
              </section>

              <aside className="lesson-game-coach" aria-label="Your speaking math coach">
                <div className="lesson-game-coach-art">
                  <span className="lesson-game-coach-sparkle sparkle-one" aria-hidden="true">✦</span>
                  <span className="lesson-game-coach-sparkle sparkle-two" aria-hidden="true">✧</span>
                  <TutorAvatar tutorId={tutorId} speaking={speaking} size={154} />
                </div>
                <p className="lesson-game-coach-name">{tutorId === 'pandy' ? 'Pandy' : tutorId === 'koala' ? 'Koala' : 'Kanga'} <span>your coach</span></p>
                <p className="lesson-game-coach-copy">{speaking ? 'I’m talking you through it!' : 'I’ll cheer you on and read the lesson aloud.'}</p>
                <button className="lesson-game-speak" type="button" onClick={phase === 'complete' ? () => speak(`Your score is ${result?.score} percent. Keep practising and you will get even stronger!`) : hearLesson} disabled={!attempt || speaking}>
                  {speaking ? <VolumeX size={17} /> : <Volume2 size={17} />} {speaking ? 'Speaking…' : 'Hear the lesson'}
                </button>
              </aside>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
