import Icon from './Icon';

// Ecran affiche juste apres le lancement : le travail continue en arriere-plan, le client
// recevra le lien par e-mail et peut suivre l'avancement dans la cloche de notifications.
export default function SubmittedScreen({ email, onRestart, t }) {
  return (
    <div className="state">
      <div className="state-icon"><Icon name="mail" size={28} /></div>
      <h2 className="state-title">{t('Votre demande a bien été enregistrée.', 'Your request has been received.')}</h2>
      <p className="state-text">
        {t('Votre formulaire est en cours d’élaboration. Dès qu’il sera prêt, un lien d’accès vous sera adressé à ', 'Your form is being prepared. As soon as it is ready, an access link will be sent to ')}
        <strong>{email}</strong>
        {t('. Revenez plus tard.', '. Please come back later.')}
      </p>
      <div className="state-actions">
        <button type="button" className="btn btn-secondary" onClick={onRestart}><Icon name="plus" size={18} />{t('Nouveau questionnaire', 'New questionnaire')}</button>
      </div>
    </div>
  );
}
