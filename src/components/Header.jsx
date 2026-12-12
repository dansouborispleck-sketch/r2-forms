import LogoMark from './LogoMark';
import { useLang } from '../lib/LangContext';
import NotificationsBell from './NotificationsBell';
import AccountMenu from './AccountMenu';

export function LangToggle() {
  const { lang, setLang } = useLang();
  return (
    <div className="lang-toggle" role="group" aria-label="Langue / Language">
      <button type="button" className={'lang-btn' + (lang === 'fr' ? ' active' : '')} aria-pressed={lang === 'fr'} onClick={() => setLang('fr')}>FR</button>
      <button type="button" className={'lang-btn' + (lang === 'en' ? ' active' : '')} aria-pressed={lang === 'en'} onClick={() => setLang('en')}>EN</button>
    </div>
  );
}

export default function Header({ jobs, showBell, account }) {
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <a className="brand" href="./" aria-label="TransQi">
          <LogoMark size={32} />
          <span className="brand-name">TransQi</span>
          <span className="brand-tag">Deploy</span>
        </a>
        {showBell && <NotificationsBell jobs={jobs || []} />}
        {account && <AccountMenu {...account} />}
        <LangToggle />
      </div>
    </header>
  );
}
