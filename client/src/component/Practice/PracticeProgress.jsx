import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Trophy } from 'lucide-react';
import { practiceRequest } from './practiceApi';
import usePracticeCatalog from './usePracticeCatalog';
import PracticeShell from './PracticeShell';
import './practice.css';

export default function PracticeProgress() {
  const catalog = usePracticeCatalog();
  const navigate = useNavigate();
  const [gameLessons, setGameLessons] = useState([]);
  const [gameLoading, setGameLoading] = useState(true);
  const [gameError, setGameError] = useState('');
  const [gameRevision, setGameRevision] = useState(0);
  const attempted = catalog.lessons.filter((lesson) => lesson.progress);
  const completed = attempted.filter((lesson) => lesson.progress.completed).length;
  const average = attempted.length ? Math.round(attempted.reduce((sum, lesson) => sum + lesson.progress.score, 0) / attempted.length) : 0;

  useEffect(() => {
    const controller = new AbortController();
    practiceRequest('/lesson-sessions/progress', { signal: controller.signal })
      .then((data) => {
        setGameLessons(data.lessons);
        setGameLoading(false);
      })
      .catch((error) => {
        if (error.name === 'AbortError') return;
        if (error.status === 401) navigate('/login', { replace: true });
        setGameError(error.message);
        setGameLoading(false);
      });
    return () => controller.abort();
  }, [navigate, gameRevision]);

  return (
    <PracticeShell student={catalog.student}>
      <section className="practice-progress-panel">
        <div className="practice-section-title">
          <div><span className="practice-eyebrow">YOUR SAVED PRACTICE RESULTS</span><h1>Practice progress</h1></div>
          <Link className="practice-btn" to="/practice">Practise now <ArrowRight size={15} /></Link>
        </div>
        {catalog.loading
          ? <p role="status">Loading saved scores…</p>
          : catalog.error
            ? <p role="alert">{catalog.error} <button onClick={catalog.refresh}>Retry</button></p>
            : <>
                <div className="practice-progress-summary">
                  <span><CheckCircle2 size={19} /><strong>{completed} / {catalog.lessons.length}</strong> lessons mastered</span>
                  <span><Trophy size={19} /><strong>{average}%</strong> average best score</span>
                  <Link to="/practice/tests">Take a mock test →</Link>
                </div>
                {attempted.length
                  ? <div className="practice-progress-list">{attempted.map((lesson) => <div key={lesson.id}><span>{lesson.title}<small>{lesson.subject} · {lesson.progress.attempts} attempts</small></span><strong>{lesson.progress.score}%</strong><span className="practice-pill">{lesson.progress.completed ? 'Mastered' : 'In progress'}</span></div>)}</div>
                  : <p>Your first guided practice result will appear here.</p>}
              </>}
      </section>

      <section className="practice-progress-panel">
        <div className="practice-section-title">
          <div><span className="practice-eyebrow">LESSON GAME SCORES</span><h2>Curriculum lessons</h2></div>
          <Link className="practice-btn" to="/start-learning">Choose a lesson <ArrowRight size={15} /></Link>
        </div>
        {gameLoading
          ? <p role="status">Loading lesson game scores…</p>
          : gameError
            ? <p role="alert">{gameError} <button onClick={() => { setGameError(''); setGameLoading(true); setGameRevision((value) => value + 1); }}>Retry</button></p>
            : gameLessons.length
              ? <div className="practice-progress-list">{gameLessons.map((lesson) => <div key={lesson.id}><span>{lesson.title}<small>{lesson.subject} · {lesson.attempts} {lesson.attempts === 1 ? 'attempt' : 'attempts'}</small></span><strong>{lesson.score}%</strong><span className="practice-pill">{lesson.completed ? 'Mastered' : 'Keep practising'}</span></div>)}</div>
              : <p>Start a game from any subject lesson and your saved score will appear here.</p>}
      </section>
    </PracticeShell>
  );
}
