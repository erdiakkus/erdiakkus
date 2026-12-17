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
        <p>The handbook was published in 2013 and some facts have changed since (for example the monarch, EU membership, the Senedd and voter ID). The app teaches the current facts. Where the answer differs from the handbook, the question is marked <i>Updated since the 2013 handbook</i> and the explanation tells you what the handbook says, because the official test is still based on the handbook.</p>
        <p>No account, no ads, no tracking. Your progress stays on this device.</p>
      </section>
    </div>
  );
}
