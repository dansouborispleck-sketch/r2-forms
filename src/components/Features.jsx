import Icon from './Icon';
import { useLang } from '../lib/LangContext';

const FEATS = [
  {
    icon: 'file',
    title: ['Tous formats acceptés', 'All formats accepted'],
    desc: ['PDF, Word, Excel, texte brut : importez votre document tel quel.', 'PDF, Word, Excel, plain text: import as is.'],
  },
  {
    icon: 'eye',
    title: ['Visualisation fidèle', 'Faithful preview'],
    desc: ['Voyez exactement ce que vos enquêteurs verront sur le terrain, avant déploiement.', 'See exactly what your enumerators will see in the field, before deployment.'],
  },
  {
    icon: 'shield',
    title: ['Sécurisé & confidentiel', 'Secure & confidential'],
    desc: ['Vos documents et identifiants sont traités de façon sécurisée et ne sont jamais conservés.', 'Your documents and credentials are processed securely and never stored.'],
  },
];

export default function Features() {
  const { t } = useLang();
  return (
    <section className="features" aria-label={t('Atouts', 'Highlights')}>
      {FEATS.map((f) => (
        <div className="feat" key={f.icon}>
          <div className="feat-icon"><Icon name={f.icon} size={20} /></div>
          <div className="feat-title">{t(...f.title)}</div>
          <div className="feat-desc">{t(...f.desc)}</div>
        </div>
      ))}
    </section>
  );
}
