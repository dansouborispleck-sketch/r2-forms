import LogoMark from './LogoMark';
import Icon from './Icon';
import { useLang } from '../lib/LangContext';

export default function Footer() {
  const { t } = useLang();
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div>
          <div className="brand">
            <LogoMark size={26} />
            <span className="brand-name">TransQi</span>
          </div>
          <div className="foot-tagline">{t('Du questionnaire au formulaire, en quelques minutes', 'From questionnaire to form, in minutes')}</div>
        </div>
        <div className="foot-links">
          <a href="mailto:contact@transqi.com"><Icon name="mail" size={16} />contact@transqi.com</a>
          <span>© 2026 TransQi Deploy</span>
        </div>
      </div>
    </footer>
  );
}
