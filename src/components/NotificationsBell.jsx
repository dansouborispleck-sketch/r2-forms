import { useEffect, useRef, useState } from 'react';
import { toolById } from '../lib/tools';
import { useLang } from '../lib/LangContext';
import Icon from './Icon';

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
      <button type="button" className="icon-btn" onClick={() => setOpen((o) => !o)} aria-label={t('Notifications', 'Notifications') + (running ? ` (${running})` : '')} aria-expanded={open}>
        <Icon name="bell" size={19} />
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
                      <div className="notif-status"><span className="spinner" />{t('En cours', 'In progress')}{j.step ? ' · ' + j.step : ''}</div>
                      <div className="notif-bar"><span style={{ width: Math.max(4, Math.min(100, j.progress || 0)) + '%' }} /></div>
                    </>
                  )}
                  {j.status === 'termine' && (
                    <>
                      <div className="notif-status ok"><Icon name="checkCircle" size={16} />{t('Masque déployé avec succès', 'Form deployed successfully')}</div>
                      {j.form_url && <a className="btn btn-primary btn-sm" href={j.form_url} target="_blank" rel="noreferrer">{t('Accéder au formulaire', 'Open the form')} <Icon name="external" size={14} /></a>}
                    </>
                  )}
                  {j.status === 'echec' && <div className="notif-status ko"><Icon name="alert" size={16} />{t('Échec', 'Failed')}{j.error ? ' : ' + j.error : ''}</div>}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
