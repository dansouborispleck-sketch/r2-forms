import { useState } from 'react';
import LogoMark from './LogoMark';
import Modal from './Modal';
import Icon from './Icon';
import { GoogleG } from './Panel2';
import { LangToggle } from './Header';
import { useLang } from '../lib/LangContext';

export default function AuthModal({ open, onLogin, onSignup, onGoogleSignIn, authError, clearAuthError }) {
  const { t } = useLang();
  const [tab, setTab] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [localMessage, setLocalMessage] = useState(null); // succes inscription, ou validation locale
  const [busy, setBusy] = useState(false);

  if (!open) return null;

  function switchTab(tabId) {
    setTab(tabId);
    setLocalMessage(null);
    clearAuthError();
  }

  // Distingue "email non confirme" (avertissement, l'utilisateur doit juste verifier sa
  // boite mail) d'une vraie erreur d'identifiants ou d'un message serveur brut — memes
  // trois cas que l'original.
  let displayError = null;
  let displayKind = 'error';
  if (localMessage) {
    displayError = localMessage.text;
    displayKind = localMessage.kind;
  } else if (authError === 'EMAIL_NOT_CONFIRMED') {
    displayError = t('Email non confirmé. Vérifiez votre boîte mail et cliquez sur le lien de confirmation.', 'Email not confirmed. Check your inbox and click the confirmation link.');
    displayKind = 'warn';
  } else if (authError) {
    displayError = authError;
    displayKind = 'error';
  }

  async function handleSubmit() {
    clearAuthError();
    setLocalMessage(null);
    if (!email.trim() || !password) {
      setLocalMessage({ text: t('Remplissez tous les champs', 'Fill in all fields'), kind: 'error' });
      return;
    }
    setBusy(true);
    try {
      if (tab === 'signup') {
        const ok = await onSignup(email.trim(), password, name);
        if (ok) {
          setLocalMessage({ text: t('Compte créé ! Un email de confirmation vous a été envoyé. Vérifiez votre boîte mail et cliquez sur le lien avant de vous connecter.', 'Account created! A confirmation email has been sent. Check your inbox and click the link before signing in.'), kind: 'success' });
          setTimeout(() => switchTab('login'), 3000);
        }
        // en cas d'erreur, authError (hook) porte deja le message precis
      } else {
        await onLogin(email.trim(), password);
      }
    } finally {
      setBusy(false);
    }
  }

  const kindIcon = { error: 'alert', warn: 'warning', success: 'checkCircle' }[displayKind];

  return (
    <Modal bare title={t('Connexion à TransQi', 'Sign in to TransQi')}>
      <form className="auth" onSubmit={(e) => { e.preventDefault(); handleSubmit(); }} noValidate>
        {/* La fenetre couvre tout l'ecran : le choix de langue de l'en-tete n'est pas
            cliquable tant qu'elle est ouverte, d'ou ce second selecteur. */}
        <div className="auth-top"><LangToggle /></div>
        <div className="auth-brand">
          <LogoMark size={48} />
          <h2 className="auth-title">{tab === 'login' ? t('Bon retour sur TransQi', 'Welcome back to TransQi') : t('Bienvenue sur TransQi', 'Welcome to TransQi')}</h2>
          <p className="auth-sub">
            {tab === 'login' ? t('Connectez-vous pour continuer', 'Sign in to continue') : t('Créez votre compte', 'Create your account')}
          </p>
        </div>
        <div className="tabs" role="tablist">
          <button type="button" role="tab" aria-selected={tab === 'login'} className={'tab' + (tab === 'login' ? ' active' : '')} onClick={() => switchTab('login')}>
            {t('Connexion', 'Sign in')}
          </button>
          <button type="button" role="tab" aria-selected={tab === 'signup'} className={'tab' + (tab === 'signup' ? ' active' : '')} onClick={() => switchTab('signup')}>
            {t('Inscription', 'Sign up')}
          </button>
        </div>
        <button type="button" onClick={onGoogleSignIn} className="btn btn-secondary btn-block">
          <GoogleG /> {t('Continuer avec Google', 'Continue with Google')}
        </button>
        <div className="divider">{t('ou avec votre email', 'or with your email')}</div>
        {tab === 'signup' && (
          <div className="field">
            <label className="field-label" htmlFor="auth-name">{t('Nom complet', 'Full name')}</label>
            <input id="auth-name" className="input" type="text" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
        )}
        <div className="field">
          <label className="field-label" htmlFor="auth-email">{t('Email', 'Email')}</label>
          <input id="auth-email" className="input" type="email" autoComplete="email" placeholder="vous@exemple.com" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="field">
          <label className="field-label" htmlFor="auth-pass">{t('Mot de passe', 'Password')}</label>
          <input id="auth-pass" className="input" type="password" autoComplete={tab === 'login' ? 'current-password' : 'new-password'} value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        <button type="submit" disabled={busy} className="btn btn-primary btn-block btn-lg">
          {busy && <span className="spinner spinner-light" />}
          {tab === 'login' ? t('Se connecter', 'Sign in') : t("S'inscrire", 'Sign up')}
        </button>
        {displayError && (
          <div className={'alert form-msg alert-' + displayKind} role="alert">
            <Icon name={kindIcon} size={18} />
            <div>{displayError}</div>
          </div>
        )}
      </form>
    </Modal>
  );
}
