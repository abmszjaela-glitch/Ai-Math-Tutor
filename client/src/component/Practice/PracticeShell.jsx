import { Link, NavLink } from 'react-router-dom';
import { ArrowLeft, BookOpen, ChartNoAxesCombined, Timer } from 'lucide-react';
import logo from '../../assets/img/logo/NUMORA.png';
import './practice.css';
export default function PracticeShell({ children, student }) {
  return <div className="practice-app">
    <header className="practice-nav">
      <Link className="practice-brand" to="/" aria-label="Numora home"><img src={logo} alt="Numora" /></Link>
      <nav aria-label="Practice navigation">
        <NavLink to="/practice" end><BookOpen size={17} /> Practice</NavLink>
        <NavLink to="/practice/tests"><Timer size={17} /> Mock tests</NavLink>
        <NavLink to="/practice/progress"><ChartNoAxesCombined size={17} /> My Progress</NavLink>
      </nav>
      <div className="practice-user">{student ? <><span>{student.name.charAt(0).toUpperCase()}</span><Link to="/profile" aria-label={`View ${student.name}'s profile`} style={{ color: 'inherit', textDecoration: 'none' }}>{student.name}<small>Grade {student.grade} learner</small></Link></> : <Link to="/login">Sign in</Link>}</div>
    </header>
    <main className="practice-main"><Link className="practice-back" to="/"><ArrowLeft size={15} /> Back to learning</Link>{children}</main>
    <footer className="practice-footer">A little practice. A lot of possibility. <Link to="/tutor-session">Ask your AI tutor →</Link></footer>
  </div>;
}
