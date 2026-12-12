import { useLang } from '../lib/LangContext';

export default function UserBar({ profile, onSignOut, onRecharge, onHistorique, onDeploiements }) {
  const { t } = useLang();
  if (!profile) return null;
  const solde = (profile.solde || 0).toLocaleString('fr-FR');
  const cg = profile.credit_gratuit || 0;

  return (
    <div style={{ background: '#1A1A1A', color: '#fff', padding: '8px 24px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8, fontSize: 13 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12, rowGap: 4 }}>
        <span style={{ fontWeight: 600 }}>{profile.full_name || profile.email || t('Utilisateur', 'User')}</span>
        <span style={{ color: '#aaa' }}>|</span>
        <span>{t('Solde', 'Balance')} : <strong>{solde} FCFA</strong></span>
        {cg > 0 && <span style={{ color: '#aaa', fontSize: 11 }}>({t('Crédit gratuit', 'Free credit')} : {cg.toLocaleString('fr-FR')} FCFA)</span>}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {/* Tous les boutons au meme niveau visuel : le travail de l'utilisateur (ses
            deploiements) d'abord, la recharge parmi les autres — jamais mise en avant. */}
        <button onClick={onDeploiements} className="nav-btn">{t('Mes déploiements', 'My deployments')}</button>
        <button onClick={onHistorique} className="nav-btn">{t('Historique', 'History')}</button>
        <button onClick={onRecharge} className="nav-btn">{t('Recharger', 'Top up')}</button>
        <button onClick={onSignOut} className="nav-btn">{t('Déconnexion', 'Sign out')}</button>
      </div>
    </div>
  );
}
