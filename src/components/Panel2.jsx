import { useEffect, useState } from 'react';
import { toolById } from '../lib/tools';
import { startGoogleAuth } from '../lib/google';
import { useLang } from '../lib/LangContext';
import Icon from './Icon';

// Panel 2 : connexion au compte de l'outil CIBLE (Kobo/ODK/JotForm/Google), a ne pas
// confondre avec la connexion au compte TransQi lui-meme (facturation), geree separement.
export default function Panel2({ selectedTool, googleAccessToken, onBack, onContinue, showToast, pendingContent, redeployMode, redeployAnalysis }) {
  const { t } = useLang();
  const [authMode, setAuthMode] = useState('existing');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [server, setServer] = useState('');
  const [jotformKey, setJotformKey] = useState('');

  const tool = toolById(selectedTool);
  const isJotform = selectedTool === 'jotform';
  const isGoogle = selectedTool === 'google';
  const isKoboOdk = !isJotform && !isGoogle;

  // Reinitialise le mode auth quand on change d'outil, comme selectTool() dans l'original.
  useEffect(() => { setAuthMode('existing'); }, [selectedTool]);

  function handleSignup() {
    if (!tool.signupUrl) return;
    window.open(tool.signupUrl, '_blank');
    showToast(t("✅ Page d'inscription ouverte. Revenez ici après avoir créé votre compte", '✅ Signup page opened. Come back here after creating your account'));
  }

  function handleGoogleConnect() {
    startGoogleAuth({ selectedTool, fileContent: pendingContent, pasteContent: pendingContent, redeployAnalysis: redeployMode ? redeployAnalysis : null });
  }

  function handleContinue() {
    if (isGoogle) {
      onContinue({ type: 'google', googleAccessToken });
    } else if (isJotform) {
      onContinue({ type: 'jotform', apiKey: jotformKey });
    } else {
      onContinue({ type: authMode, username, password, server: selectedTool === 'odk' ? server : null });
    }
  }

  const lockNote = (text) => (
    <div className="alert" style={{ marginTop: 16 }}>
      <Icon name="lock" size={18} />
      <div>{text}</div>
    </div>
  );

  return (
    <div className="panel active">
      <div className="panel-head">
        <div className="panel-kicker">{t('Étape 2 sur 3', 'Step 2 of 3')}</div>
        <h2 className="panel-title">
          {redeployMode
            ? t('Redéployer vers ', 'Redeploy to ') + tool.name
            : t('Connexion à ', 'Connect to ') + tool.name}
        </h2>
        <p className="panel-sub">
          {isGoogle
            ? t('Autorisez TransQi à créer le formulaire dans votre compte Google', 'Allow TransQi to create the form in your Google account')
            : isJotform
              ? t('Votre clé API permet de déposer le formulaire dans votre compte', 'Your API key lets us place the form in your account')
              : t('Le formulaire sera déposé directement dans votre compte', 'The form will be placed directly in your account')}
        </p>
      </div>
      <div className="panel-body">
        {isKoboOdk && (
          <>
            <div className="segmented" role="radiogroup" aria-label={t('Compte', 'Account')}>
              <button type="button" role="radio" aria-checked={authMode === 'existing'} className={'seg-opt' + (authMode === 'existing' ? ' selected' : '')} onClick={() => setAuthMode('existing')}>
                <span className="radio" aria-hidden="true" />
                <span>
                  <span className="seg-title">{t("J'ai déjà un compte", 'I have an account')}</span>
                  <span className="seg-desc">{t('Le masque sera ajouté à mon compte', 'The form will be added to my account')}</span>
                </span>
              </button>
              <button type="button" role="radio" aria-checked={authMode === 'new'} className={'seg-opt' + (authMode === 'new' ? ' selected' : '')} onClick={() => setAuthMode('new')}>
                <span className="radio" aria-hidden="true" />
                <span>
                  <span className="seg-title">{t("Je n'ai pas de compte", "I don't have an account")}</span>
                  <span className="seg-desc">{t('Un compte sera créé automatiquement', 'An account will be created automatically')}</span>
                </span>
              </button>
            </div>

            {authMode === 'existing' && (
              <div>
                <div className="field">
                  <label className="field-label" htmlFor="tool-user">{t("Nom d'utilisateur ou email", 'Username or email')}</label>
                  <input id="tool-user" type="email" className="input" placeholder="votre@email.com" autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} />
                </div>
                <div className="field">
                  <label className="field-label" htmlFor="tool-pass">{t('Mot de passe', 'Password')}</label>
                  <input id="tool-pass" type="password" className="input" placeholder="••••••••" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
                </div>
                {selectedTool === 'odk' && (
                  <div className="field">
                    <label className="field-label" htmlFor="tool-server">{t('URL du serveur', 'Server URL')}</label>
                    <input id="tool-server" type="url" className="input" placeholder="https://kf.kobotoolbox.org" value={server} onChange={(e) => setServer(e.target.value)} />
                  </div>
                )}
              </div>
            )}

            {authMode === 'new' && (
              <div className="callout">
                <div className="callout-title">{t('Créer un compte ', 'Create a ') + tool.name + t('', ' account')}</div>
                <div className="callout-text">
                  {t(
                    `Vous serez redirigé vers le site de ${tool.name} pour créer votre compte gratuitement. Revenez ensuite sur cette page et connectez-vous.`,
                    `You'll be redirected to ${tool.name}'s website to create your account for free. Then come back here and log in.`
                  )}
                </div>
                {tool.signupUrl && (
                  <button type="button" onClick={handleSignup} className="btn btn-primary btn-block">
                    {t('Créer mon compte sur ', 'Create my account on ') + tool.name} <Icon name="external" size={16} />
                  </button>
                )}
                <div className="alert">
                  <Icon name="info" size={18} />
                  <div>{t('Après avoir créé votre compte, revenez ici et choisissez « J\'ai déjà un compte » pour vous connecter.', 'After creating your account, come back here and choose “I have an account” to log in.')}</div>
                </div>
              </div>
            )}

            {lockNote(t('Vos identifiants sont chiffrés et utilisés uniquement pour déposer votre masque. Ils ne sont jamais conservés.', 'Your credentials are encrypted and only used to deploy your form. They are never stored.'))}
          </>
        )}

        {isJotform && (
          <>
            <div className="alert alert-warn">
              <Icon name="warning" size={18} />
              <div>
                {t('Votre clé API doit avoir le niveau d\'accès ', 'Your API key must have the ')}
                <strong>Full Access</strong>
                {t('. Une clé en Read Access ne permettra pas de créer des formulaires.', ' access level. A Read Access key will not allow creating forms.')}
              </div>
            </div>
            <div className="callout" style={{ marginTop: 12 }}>
              <div className="callout-title">{t('Obtenir votre clé API JotForm', 'Get your JotForm API key')}</div>
              <ol className="steps-list">
                <li><span>{t('Connectez-vous sur', 'Log in at')} <a href="https://www.jotform.com" target="_blank" rel="noreferrer">jotform.com</a></span></li>
                <li>{t('Cliquez sur votre photo de profil en haut à droite, puis Mes paramètres', 'Click your profile photo top right, then My Account')}</li>
                <li>{t('Cliquez sur API dans le menu', 'Click API in the menu')}</li>
                <li>{t('Cliquez sur Créer une nouvelle clé', 'Click Create New Key')}</li>
                <li>{t('Copiez la clé et collez-la ci-dessous', 'Copy the key and paste it below')}</li>
              </ol>
            </div>
            <div className="field">
              <label className="field-label" htmlFor="jotform-key">{t('Clé API JotForm', 'JotForm API key')}</label>
              <input id="jotform-key" type="text" className="input" autoComplete="off" spellCheck={false} placeholder={t('Collez votre clé API JotForm ici...', 'Paste your JotForm API key here...')} value={jotformKey} onChange={(e) => setJotformKey(e.target.value)} />
            </div>
            {lockNote(t("Votre clé API est utilisée uniquement pour déposer votre masque. Elle n'est jamais conservée.", 'Your API key is only used to deploy your form. It is never stored.'))}
          </>
        )}

        {isGoogle && (
          <>
            <div className="callout">
              <div className="callout-title">{t('Connexion Google', 'Google connection')}</div>
              <div className="callout-text">
                {t(
                  'Cliquez sur le bouton ci-dessous pour autoriser TransQi à créer des formulaires dans votre compte Google. Vous serez redirigé vers Google et reviendrez automatiquement.',
                  'Click the button below to authorize TransQi to create forms in your Google account. You will be redirected to Google and will come back automatically.'
                )}
              </div>
              {googleAccessToken ? (
                <div className="alert alert-success" style={{ marginTop: 0 }}>
                  <Icon name="checkCircle" size={18} />
                  <div><strong>{t('Compte Google connecté', 'Google account connected')}</strong></div>
                </div>
              ) : (
                <button type="button" onClick={handleGoogleConnect} className="btn btn-secondary btn-block">
                  <GoogleG /> {t('Connecter mon compte Google', 'Connect my Google account')}
                </button>
              )}
            </div>
            {lockNote(t("TransQi n'accède qu'à Google Forms. Vos autres données Google ne sont pas accessibles.", "TransQi only accesses Google Forms. Your other Google data isn't accessible."))}
          </>
        )}
      </div>
      <div className="card-footer">
        <button type="button" className="btn btn-secondary" onClick={onBack}><Icon name="arrowLeft" size={18} /><span className="btn-text">{t('Retour', 'Back')}</span></button>
        <button type="button" className="btn btn-primary" onClick={handleContinue} disabled={isGoogle && !googleAccessToken}>
          {redeployMode ? t('Redéployer', 'Redeploy') : t('Analyser le questionnaire', 'Analyse questionnaire')} <Icon name="arrowRight" size={18} />
        </button>
      </div>
    </div>
  );
}

export function GoogleG({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}
