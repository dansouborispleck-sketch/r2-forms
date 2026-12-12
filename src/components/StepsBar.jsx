import { Fragment } from 'react';
import Icon from './Icon';
import { useLang } from '../lib/LangContext';

const STEPS = [
  { n: 1, fr: 'Import', en: 'Import' },
  { n: 2, fr: 'Connexion', en: 'Connect' },
  { n: 3, fr: 'Déploiement', en: 'Deploy' },
];

// currentStep: 1..3. Une etape est "done" si elle est avant currentStep, "active" si c'est elle.
export default function StepsBar({ currentStep }) {
  const { t } = useLang();
  return (
    <ol className="steps-bar" aria-label={t('Étapes', 'Steps')}>
      {STEPS.map((s, i) => {
        const done = s.n < currentStep;
        const active = s.n === currentStep;
        return (
          <Fragment key={s.n}>
            <li className="step" aria-current={active ? 'step' : undefined}>
              <span className={'step-num' + (active ? ' active' : '') + (done ? ' done' : '')}>
                {done ? <Icon name="check" size={14} strokeWidth={2.6} /> : s.n}
              </span>
              <span className={'step-label' + (active ? ' active' : '')}>{t(s.fr, s.en)}</span>
            </li>
            {i < STEPS.length - 1 && <li aria-hidden="true" className={'step-line' + (done ? ' done' : '')} />}
          </Fragment>
        );
      })}
    </ol>
  );
}
