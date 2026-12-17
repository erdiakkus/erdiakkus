import { QUESTIONS } from '../data/questions.js';
import { Header } from './ui.jsx';

export default function About() {
  return (
    <div className="screen">
      <Header title="About" onBack={() => history.back()} />
      <section className="card prose">
        <p>This is an independent practice app for the Life in the UK test. It is not affiliated with the Home Office or the UK government, and its questions are not the questions of the real test.</p>
        <p>The {QUESTIONS.length} questions are written from the facts in the official handbook, <i>Life in the United Kingdom: A Guide for New Residents</i> (3rd edition), which is what the test is based on. Read the handbook as well as practising.</p>
        <p>The real test has 24 questions and lasts 45 minutes; you need 18 correct answers to pass. Book and check the rules only at gov.uk/life-in-the-uk-test.</p>
        <p>Facts that have changed since the handbook was published (for example the current monarch or EU membership) are left out of the questions, to avoid teaching you an answer that differs from the handbook.</p>
        <p>No account, no ads, no tracking. Your progress stays on this device.</p>
      </section>
    </div>
  );
}
