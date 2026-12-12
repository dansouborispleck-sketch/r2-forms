import { useState, useEffect } from 'react';
import ToolGrid from './ToolGrid';
import UploadZone from './UploadZone';
import Icon from './Icon';
import { useLang } from '../lib/LangContext';
import { estimateTarif } from '../lib/api';

// Panel 1 : choix de l'outil cible + import du document (fichier ou texte colle).
// selectedTool est controle par le parent (App) car il conditionne le contenu du
// panel 2 (etape suivante), pas seulement l'affichage local a ce panel.
export default function Panel1({ selectedTool, onSelectTool, onContinue, showToast }) {
  const { t } = useLang();
  const [fileContent, setFileContent] = useState('');
  const [pdfBase64Content, setPdfBase64Content] = useState(null);
  const [docxLayoutBlocksContent, setDocxLayoutBlocksContent] = useState(null);
  const [sourceImages, setSourceImages] = useState([]);
  const [pasteContent, setPasteContent] = useState('');
  const [tarifEstime, setTarifEstime] = useState(null);

  function handleImported({ fileContent: fc, pdfBase64Content: pdf, docxLayoutBlocksContent: blocks, sourceImages: imgs }) {
    setFileContent(fc);
    setPdfBase64Content(pdf);
    setDocxLayoutBlocksContent(blocks || null);
    setSourceImages(imgs);
  }

  function handlePasteChange(e) {
    const value = e.target.value;
    setPasteContent(value);
    // La saisie manuelle est prioritaire sur un PDF deja importe (meme logique que
    // l'original : coller du texte annule l'utilisation du PDF pour l'analyse).
    if (value.trim().length > 0 && pdfBase64Content) setPdfBase64Content(null);
  }

  const ready = fileContent.length > 0 || pasteContent.trim().length > 20 || !!pdfBase64Content;

  // Coût estimé, affiché AVANT de lancer l'analyse (jamais le prix final exact : les sauts
  // logiques/images ne sont connus qu'après la vraie analyse — voir le message affiché).
  // Débounce à 500ms pour ne pas appeler le serveur à chaque frappe pendant la saisie
  // manuelle ; annulé proprement si le contenu change avant la fin du délai.
  useEffect(() => {
    if (!ready) { setTarifEstime(null); return; }
    let cancelled = false;
    const timer = setTimeout(() => {
      const text = pdfBase64Content ? null : (fileContent || pasteContent);
      estimateTarif({ text, pdfBase64: pdfBase64Content, imageCount: sourceImages.length })
        .then((data) => { if (!cancelled) setTarifEstime(data.tarifEstime); })
        .catch(() => { if (!cancelled) setTarifEstime(null); }); // non bloquant : pas d'estimation affichee plutot qu'une erreur genante
    }, 500);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [ready, fileContent, pasteContent, pdfBase64Content, sourceImages]);

  function handleContinue() {
    onContinue({ selectedTool, fileContent, pdfBase64Content, docxLayoutBlocksContent, sourceImages, pasteContent });
  }

  return (
    <div className="panel active">
      <div className="panel-head">
        <div className="panel-kicker">{t('Étape 1 sur 3', 'Step 1 of 3')}</div>
        <h2 className="panel-title">{t('Votre questionnaire', 'Your questionnaire')}</h2>
        <p className="panel-sub">{t("Choisissez l'outil cible et importez votre document", 'Choose the target tool and import your document')}</p>
      </div>
      <div className="panel-body">
        <div className="section-label">{t('Outil de collecte cible', 'Target collection tool')}</div>
        <ToolGrid selectedTool={selectedTool} onSelect={onSelectTool} />
        <hr className="sep" />
        <div className="section-label">
          {t('Votre document', 'Your document')}
          <small>PDF, Word, Excel, TXT, CSV · 15 MB max</small>
        </div>
        <UploadZone onImported={handleImported} showToast={showToast} />
        <div className="or-div">{t('ou collez le texte directement', 'or paste the text directly')}</div>
        <label className="sr-only" htmlFor="paste-area">{t('Texte du questionnaire', 'Questionnaire text')}</label>
        <textarea
          id="paste-area"
          className="textarea"
          placeholder={t('Collez ici le contenu de votre questionnaire...', 'Paste your questionnaire content here...')}
          rows={5}
          value={pasteContent}
          onChange={handlePasteChange}
        />
        <div className="char-count">
          {pasteContent.length.toLocaleString('fr-FR')} {t('caractères', 'characters')}
        </div>
        {tarifEstime != null && (
          <div className="estimate">
            <span>{t('Coût estimé : environ', 'Estimated cost: about')} <strong>{tarifEstime.toLocaleString('fr-FR')} FCFA</strong></span>
            <span>{t('Estimation avant analyse, le prix final peut légèrement différer', 'Pre-analysis estimate, the final price may differ slightly')}</span>
          </div>
        )}
      </div>
      <div className="card-footer">
        <button type="button" className="btn btn-primary" disabled={!ready} onClick={handleContinue}>
          {t('Continuer', 'Continue')} <Icon name="arrowRight" size={18} />
        </button>
      </div>
    </div>
  );
}
