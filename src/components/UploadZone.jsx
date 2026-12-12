import { useRef, useState } from 'react';
import { importFile } from '../lib/api';
import { useLang } from '../lib/LangContext';
import Icon from './Icon';

const ACCEPT = '.pdf,.doc,.docx,.txt,.xlsx,.xls,.csv,.odt';
const MAX_SIZE = 15 * 1024 * 1024;

// status: 'idle' | 'loading' | 'success' | 'error' | 'server-down'
export default function UploadZone({ onImported, showToast }) {
  const { t, lang } = useLang();
  const [status, setStatus] = useState('idle');
  const [info, setInfo] = useState(null); // { fileName, fileSize, chars, isPdf, message }
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef(null);

  async function processFile(file) {
    if (file.size > MAX_SIZE) {
      showToast(t('Fichier trop volumineux (max 15 MB)', 'File too large (max 15 MB)'));
      return;
    }
    setStatus('loading');
    try {
      const data = await importFile(file);
      if (data.images && data.images.length > 0) {
        showToast(
          t(
            `🖼️ ${data.images.length} image(s) trouvée(s) dans le document, proposées au téléchargement au déploiement`,
            `🖼️ ${data.images.length} image(s) found in the document, offered for download at deployment`
          )
        );
      }
      setStatus('success');
      setInfo({
        fileName: file.name,
        fileSize: file.size,
        isPdf: !!data.isPdf,
        chars: data.metadata?.chars ?? data.text?.length ?? 0,
      });
      onImported({
        fileContent: data.isPdf ? '' : data.text || '',
        pdfBase64Content: data.isPdf ? data.pdfBase64 : null,
        // Blocs de mise en page ordonnes (texte + images) extraits cote serveur via
        // mammoth pour un DOCX — sert uniquement a l'association image -> modalite/note
        // par ordre de lecture a l'analyse, jamais a ce que Claude lit (qui reste
        // fileContent ci-dessus pour un DOCX).
        docxLayoutBlocksContent: data.isPdf ? null : data.docxLayoutBlocks || null,
        sourceImages: data.images || [],
        fileObject: file,
      });
    } catch (err) {
      if (err.data) {
        setStatus('error');
        setInfo({ message: err.data.message || t('Erreur de lecture', 'Read error') });
        showToast('⚠️ ' + (err.data.message || t('Erreur', 'Error')));
      } else {
        setStatus('server-down');
        showToast(t('⚠️ Erreur serveur, utilisez le champ texte', '⚠️ Server error, use the text field'));
      }
    }
  }

  function handleDrop(e) {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files[0];
    if (f) processFile(f);
  }

  function handleFileInput(e) {
    const f = e.target.files[0];
    e.target.value = ''; // permet de choisir a nouveau le meme fichier
    if (f) processFile(f);
  }

  function openPicker() {
    if (status !== 'loading') inputRef.current?.click();
  }

  const stateClass = status === 'success' ? ' is-success' : status === 'error' ? ' is-error' : status === 'server-down' ? ' is-warn' : '';

  return (
    <div
      className={'upload-zone' + stateClass + (dragOver ? ' dragover' : '')}
      role="button"
      tabIndex={0}
      aria-label={t('Importer un fichier', 'Import a file')}
      onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
      onClick={openPicker}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openPicker(); } }}
    >
      {status === 'idle' && (
        <>
          <div className="upload-badge"><Icon name="upload" size={22} /></div>
          <div className="upload-title">
            {t('Glissez votre fichier ici ou ', 'Drag your file here or ')}
            <span className="link">{t('parcourez', 'browse')}</span>
          </div>
          <div className="upload-sub">
            {t("Questionnaire, guide d'entretien, grille d'observation...", 'Questionnaire, interview guide, observation grid...')}
          </div>
          <div className="upload-formats">
            {['PDF', 'Word', 'Excel', 'TXT', 'CSV'].map((f) => (
              <span className="fmt-tag" key={f}>{f}</span>
            ))}
          </div>
        </>
      )}
      {status === 'loading' && (
        <>
          <div className="upload-badge"><span className="spinner" /></div>
          <div className="upload-title">{t('Lecture du fichier...', 'Reading file...')}</div>
        </>
      )}
      {status === 'success' && info && (
        <>
          <div className="upload-badge"><Icon name="fileCheck" size={22} /></div>
          <div className="upload-title">{info.fileName}</div>
          <div className="upload-sub">
            {(info.fileSize / 1024).toFixed(0)} KB ·{' '}
            {info.isPdf
              ? t("PDF prêt, lu directement par notre moteur d'analyse", 'PDF ready, read directly by our analysis engine')
              : `${info.chars.toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US')} ${t('caractères extraits', 'characters extracted')}`}
          </div>
          <div className="upload-change">{t('Changer de fichier', 'Change file')}</div>
        </>
      )}
      {status === 'error' && info && (
        <>
          <div className="upload-badge"><Icon name="alert" size={22} /></div>
          <div className="upload-title">{info.message}</div>
          <div className="upload-sub">{t('Collez le texte ci-dessous', 'Paste text below')}</div>
        </>
      )}
      {status === 'server-down' && (
        <>
          <div className="upload-badge"><Icon name="warning" size={22} /></div>
          <div className="upload-title">{t('Serveur non disponible', 'Server unavailable')}</div>
          <div className="upload-sub">{t('Collez le texte ci-dessous', 'Paste text below')}</div>
        </>
      )}
      <input ref={inputRef} type="file" accept={ACCEPT} onChange={handleFileInput} hidden tabIndex={-1} />
    </div>
  );
}
