import { useEffect, useRef, useState } from 'react';
import { toolById } from '../lib/tools';
import { useLang } from '../lib/LangContext';

// Cloche de notifications : le chiffre = nombre de formulaires en cours. La liste montre
// chaque formulaire avec sa barre de progression (etapes reelles cote serveur), ou le lien
// direct vers le formulaire une fois depose.
export default function NotificationsBell({ jobs }) {
  const { t } = useLang();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const running = jobs.filter((j) => j.status === 'en_cours').length;

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
  }, [open]);

  return (
    <div className="notif" ref={ref}>
      <button className="notif-btn" onClick={() => setOpen((o) => !o)} aria-label={t('Notifications', 'Notifications')} aria-expanded={open}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
        </svg>
        {running > 0 && <span className="notif-badge">{running}</span>}
      </button>
      {open && (
        <div className="notif-panel" role="dialog" aria-label={t('Notifications', 'Notifications')}>
          <div className="notif-head">{t('Notifications', 'Notifications')}</div>
          {jobs.length === 0 ? (
            <div className="notif-empty">{t('Aucune activité pour le moment.', 'No activity yet.')}</div>
          ) : (
            <ul className="notif-list">
              {jobs.map((j) => (
                <li key={j.id} className="notif-item">
                  <div className="notif-title">{j.title || t('Questionnaire', 'Questionnaire')}</div>
                  <div className="notif-meta">{toolById(j.tool).name}</div>
                  {j.status === 'en_cours' && (
                    <>
                      <div className="notif-status">{t('En cours', 'In progress')}{j.step ? ' · ' + j.step : ''}</div>
                      <div className="notif-bar"><span style={{ width: Math.max(4, Math.min(100, j.progress || 0)) + '%' }} /></div>
                    </>
                  )}
                  {j.status === 'termine' && (
                    <>
                      <div className="notif-status ok">{t('Masque déployé avec succès', 'Form deployed successfully')}</div>
                      {j.form_url && <a className="notif-link" href={j.form_url} target="_blank" rel="noreferrer">{t('Accéder au formulaire', 'Open the form')}</a>}
                    </>
                  )}
                  {j.status === 'echec' && <div className="notif-status ko">{t('Échec', 'Failed')}{j.error ? ' : ' + j.error : ''}</div>}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
