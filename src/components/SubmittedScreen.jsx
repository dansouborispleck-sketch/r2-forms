// Ecran affiche juste apres le lancement : le travail continue en arriere-plan, le client
// recevra le lien par e-mail et peut suivre l'avancement dans la cloche de notifications.
export default function SubmittedScreen({ email, onRestart, t }) {
  return (
    <div style={{ textAlign: 'center', padding: '52px 24px' }}>
      <div className="submitted-check" aria-hidden="true">✓</div>
      <div className="deploy-title" style={{ marginBottom: 12 }}>
        {t('Votre demande a bien été enregistrée.', 'Your request has been received.')}
      </div>
      <p className="submitted-text">
        {t('Votre formulaire est en cours d’élaboration. Dès qu’il sera prêt, un lien d’accès vous sera adressé à ', 'Your form is being prepared. As soon as it is ready, an access link will be sent to ')}
        <strong>{email}</strong>
        {t('. Revenez plus tard.', '. Please come back later.')}
      </p>
      <div className="deploy-actions" style={{ marginTop: 26 }}>
        <button className="btn-deploy secondary" onClick={onRestart}>{t('Nouveau questionnaire', 'New questionnaire')}</button>
      </div>
    </div>
  );
}
