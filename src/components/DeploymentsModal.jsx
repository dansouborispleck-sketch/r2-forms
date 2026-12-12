import { useEffect, useState } from 'react';
import { sbFetch } from '../lib/supabase';
import { LANGUAGES } from '../lib/languages';
import { toolById } from '../lib/tools';
import { useLang } from '../lib/LangContext';
import Modal from './Modal';
import Icon from './Icon';

const REDEPLOY_TOOLS = ['kobo', 'google', 'jotform', 'excel'];

function Row({ analysis, onRedeploy, busy }) {
  const { t, lang } = useLang();
  const [targetTool, setTargetTool] = useState('kobo');
  const [targetLangCode, setTargetLangCode] = useState('');

  const date = new Date(analysis.created_at).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-US', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  const deps = Array.isArray(analysis.deployments)
    ? [...analysis.deployments].sort((a, b) => new Date(b.deployed_at) - new Date(a.deployed_at))
    : [];
  const hasXlsform = !!analysis.xlsform_json;
  const deployedTools = deps.map((d) => d.outil);
  const langueLabel = analysis.langue ? LANGUAGES.find((l) => l.code === analysis.langue)?.label : null;

  return (
    <li className="dep">
      <div className="dep-title">
        {analysis.titre || t('Questionnaire', 'Questionnaire')}
        {langueLabel && <span> · {langueLabel}</span>}
      </div>
      <div className="dep-meta">
        {date}{analysis.nb_questions ? ` · ${analysis.nb_questions} ${t('questions', 'questions')}` : ''}
      </div>
      {deps.length === 0 ? (
        <div className="dep-none">{t('Pas encore déployé', 'Not deployed yet')}</div>
      ) : (
        <ul className="dep-list">
          {deps.map((d) => (
            <li key={d.id} className="dep-row">
              <span className="chip-dot" style={{ background: toolById(d.outil).color }} aria-hidden="true" />
              <span className="name">{toolById(d.outil).name}</span>
              {d.outil === 'excel'
                ? (hasXlsform && <button type="button" className="btn btn-secondary btn-sm" onClick={() => onRedeploy(analysis, 'excel', '')}><Icon name="download" size={15} />{t('Retélécharger', 'Re-download')}</button>)
                : (d.form_url && <a className="btn btn-secondary btn-sm" href={d.form_url} target="_blank" rel="noopener noreferrer">{t('Ouvrir', 'Open')}<Icon name="external" size={14} /></a>)}
            </li>
          ))}
        </ul>
      )}
      {hasXlsform ? (
        <div className="dep-redeploy">
          <select aria-label={t('Outil cible', 'Target tool')} className="select select-sm" value={targetTool} onChange={(e) => setTargetTool(e.target.value)}>
            {REDEPLOY_TOOLS.map((tid) => (
              <option key={tid} value={tid}>{toolById(tid).name}{deployedTools.includes(tid) ? ' ' + t('(déjà déployé)', '(already deployed)') : ''}</option>
            ))}
          </select>
          <select aria-label={t('Langue', 'Language')} className="select select-sm" value={targetLangCode} onChange={(e) => setTargetLangCode(e.target.value)}>
            <option value="">{t('Même langue', 'Same language')}{langueLabel ? ` (${langueLabel})` : ''}</option>
            {LANGUAGES.filter((l) => l.code !== analysis.langue).map((l) => <option key={l.code} value={l.code}>{l.label}</option>)}
          </select>
          <button type="button" className="btn btn-primary btn-sm" disabled={busy} onClick={() => onRedeploy(analysis, targetTool, targetLangCode)}>
            {busy ? <span className="spinner spinner-light spinner-xs" /> : <Icon name="refresh" size={15} />}
            {t('Redéployer', 'Redeploy')}
          </button>
        </div>
      ) : (
        <div className="dep-none">{t('Redéploiement indisponible pour cette ancienne analyse.', 'Redeployment unavailable for this older analysis.')}</div>
      )}
    </li>
  );
}

export default function DeploymentsModal({ open, onClose, user, accessToken, onRedeploy }) {
  const { t } = useLang();
  const [analyses, setAnalyses] = useState(null);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    if (!open) return;
    setAnalyses(null);
    if (!user || !accessToken) { setAnalyses([]); return; }
    sbFetch(
      `/rest/v1/analyses?user_id=eq.${user.id}&select=id,titre,created_at,nb_questions,xlsform_json,langue,deployments(id,outil,form_url,form_id,deployed_at)&order=created_at.desc&limit=30`,
      'GET', null, accessToken
    ).then((data) => setAnalyses(Array.isArray(data) ? data : []));
  }, [open, user, accessToken]);

  if (!open) return null;

  async function handleRedeploy(analysis, targetTool, targetLangCode) {
    setBusyId(analysis.id);
    try {
      await onRedeploy(analysis, targetTool, targetLangCode);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <Modal size="lg" title={t('Mes déploiements', 'My deployments')} subtitle={t('Rouvrez un formulaire ou redéployez-le vers un autre outil ou une autre langue', 'Reopen a form or redeploy it to another tool or language')} onClose={onClose} closeLabel={t('Fermer', 'Close')}>
      {analyses === null && <div className="empty"><span className="spinner" />{t('Chargement...', 'Loading...')}</div>}
      {analyses && analyses.length === 0 && (
        <div className="empty">
          <div className="empty-icon"><Icon name="rocket" size={22} /></div>
          {!user ? t('Non connecté', 'Not signed in') : t('Aucun questionnaire analysé pour le moment', 'No questionnaire analysed yet')}
        </div>
      )}
      {analyses && analyses.length > 0 && (
        <ul className="plain-list">
          {analyses.map((a) => (
            <Row key={a.id} analysis={a} onRedeploy={handleRedeploy} busy={busyId === a.id} />
          ))}
        </ul>
      )}
    </Modal>
  );
}
