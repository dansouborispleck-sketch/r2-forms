import Icon from './Icon';

const TOOL_URLS = {
  kobo: 'https://kf.kobotoolbox.org',
  odk: 'https://your-server.com',
  jotform: 'https://www.jotform.com/myforms/',
  xlsform: null,
  google: 'https://docs.google.com/forms',
  excel: null,
};

const ACCESS_LABELS = {
  kobo: ['Accéder à KoboToolbox', 'Open KoboToolbox'],
  odk: ['Accéder à ODK Central', 'Open ODK Central'],
  google: ['Accéder à Google Forms', 'Open Google Forms'],
  jotform: ['Accéder à JotForm', 'Open JotForm'],
  xlsform: ['Télécharger XLSForm', 'Download XLSForm'],
  excel: ['Fichier téléchargé', 'File downloaded'],
};

export default function Panel5({ selectedTool, deployedFormUrl, xlsform, title, onRestart, showToast, t }) {
  function handleOpenAccount() {
    const url = deployedFormUrl || TOOL_URLS[selectedTool];
    if (url) window.open(url, '_blank');
    else showToast(t("Téléchargez le fichier pour l'importer", 'Download the file to import it'));
  }

  function handleDownloadFinal() {
    if (!xlsform) return;
    const blob = new Blob([JSON.stringify(xlsform, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = (title || 'masque').replace(/\s+/g, '_') + '_xlsform.json';
    a.click();
  }

  const accessLabel = t(...(ACCESS_LABELS[selectedTool] || ['Accéder à ' + selectedTool, 'Open ' + selectedTool]));

  return (
    <div className="state">
      <div className="state-icon"><Icon name="checkCircle" size={30} /></div>
      <h2 className="state-title">{t('Formulaire déployé avec succès', 'Form deployed successfully')}</h2>
      <div className="state-actions">
        <button type="button" className="btn btn-primary btn-lg" onClick={handleOpenAccount}>{accessLabel} <Icon name="external" size={17} /></button>
      </div>
      <div className="state-actions" style={{ marginTop: 12 }}>
        <button type="button" className="btn btn-ghost" onClick={handleDownloadFinal}><Icon name="download" size={18} />{t('Télécharger', 'Download')}</button>
        <button type="button" className="btn btn-ghost" onClick={onRestart}><Icon name="plus" size={18} />{t('Nouveau questionnaire', 'New questionnaire')}</button>
      </div>
    </div>
  );
}
