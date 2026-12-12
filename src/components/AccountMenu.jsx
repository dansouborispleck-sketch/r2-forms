import { useEffect, useRef, useState } from 'react';
import Icon from './Icon';
import { useLang } from '../lib/LangContext';

// Menu du compte TransQi (remplace l'ancienne barre noire) : nom + solde visibles, actions
// regroupees au meme niveau — Recharger n'est volontairement pas mis en avant.
export default function AccountMenu({ profile, onSignOut, onRecharge, onHistorique, onDeploiements }) {
  const { t } = useLang();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const btnRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
  }, [open]);

  if (!profile) return null;
  const name = profile.full_name || profile.email || t('Utilisateur', 'User');
  const initial = (name.trim()[0] || '?').toUpperCase();
  const solde = (profile.solde || 0).toLocaleString('fr-FR') + ' FCFA';
  const cg = profile.credit_gratuit || 0;

  // Focus rendu au bouton du compte avant d'ouvrir une fenetre : il y revient a la fermeture.
  function run(fn) { setOpen(false); btnRef.current?.focus(); fn(); }

  return (
    <div className="account" ref={ref}>
      <button ref={btnRef} type="button" className="account-btn" onClick={() => setOpen((o) => !o)} aria-haspopup="menu" aria-expanded={open} aria-label={t('Mon compte', 'My account')}>
        <span className="avatar" aria-hidden="true">{initial}</span>
        <span className="account-meta">
          <span className="account-name">{name}</span>
          <span className="account-balance">{solde}</span>
        </span>
        <Icon name="chevronDown" size={16} />
      </button>
      {open && (
        <div className="menu" role="menu">
          <div className="menu-head">
            <div className="account-name">{name}</div>
            {profile.email && profile.full_name && <div className="menu-email">{profile.email}</div>}
            <div className="menu-balance">
              {t('Solde', 'Balance')}
              <strong>{solde}</strong>
              {cg > 0 && <span>{t('dont crédit gratuit', 'incl. free credit')} : {cg.toLocaleString('fr-FR')} FCFA</span>}
            </div>
          </div>
          <button type="button" role="menuitem" className="menu-item" onClick={() => run(onDeploiements)}><Icon name="rocket" />{t('Mes déploiements', 'My deployments')}</button>
          <button type="button" role="menuitem" className="menu-item" onClick={() => run(onHistorique)}><Icon name="history" />{t('Historique', 'History')}</button>
          <button type="button" role="menuitem" className="menu-item" onClick={() => run(onRecharge)}><Icon name="wallet" />{t('Recharger', 'Top up')}</button>
          <div className="menu-sep" />
          <button type="button" role="menuitem" className="menu-item" onClick={() => run(onSignOut)}><Icon name="logout" />{t('Déconnexion', 'Sign out')}</button>
        </div>
      )}
    </div>
  );
}
