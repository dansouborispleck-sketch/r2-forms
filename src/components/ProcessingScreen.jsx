import { useEffect, useRef, useState } from 'react';
import Icon from './Icon';
import { useLang } from '../lib/LangContext';

const STEPS = [
  { id: 'ps1', delay: 600, fr: 'Lecture du document', en: 'Reading document' },
  { id: 'ps2', delay: 1800, fr: 'Identification des questions', en: 'Identifying questions' },
  { id: 'ps3', delay: 3200, fr: 'Détection des types de réponses', en: 'Detecting response types' },
  { id: 'ps4', delay: 4400, fr: 'Finalisation du formulaire', en: 'Finalizing form' },
];

// Paliers fixes, plafonne a 95 % en attendant la vraie reponse du serveur.
export default function ProcessingScreen() {
  const { t } = useLang();
  const [pct, setPct] = useState(0);
  const [activeIdx, setActiveIdx] = useState(-1);
  const timers = useRef([]);

  useEffect(() => {
    const iv = setInterval(() => setPct((p) => Math.min(p + 1, 95)), 55);
    STEPS.forEach((s, i) => {
      timers.current.push(setTimeout(() => setActiveIdx(i), s.delay));
    });
    return () => {
      clearInterval(iv);
      timers.current.forEach(clearTimeout);
    };
  }, []);

  return (
    <div className="state" role="status" aria-live="polite">
      <div className="state-icon"><span className="spinner" /></div>
      <div className="state-title">{t('Analyse en cours', 'Analysing')}</div>
      <p className="state-text">{t('Veuillez patienter quelques instants', 'Please wait a moment')}</p>
      <div className="progress-bar"><div className="progress-fill" style={{ width: pct + '%' }} /></div>
      <ul className="proc-steps">
        {STEPS.map((s, i) => (
          <li key={s.id} className={'proc-step' + (i === activeIdx ? ' active' : i < activeIdx ? ' done' : '')}>
            <span className="dot">{i < activeIdx && <Icon name="check" size={12} strokeWidth={3} />}</span>
            <span>{t(s.fr, s.en)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
