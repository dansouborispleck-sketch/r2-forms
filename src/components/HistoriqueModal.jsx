import { useEffect, useState } from 'react';
import { sbFetch } from '../lib/supabase';
import { useLang } from '../lib/LangContext';
import Modal from './Modal';
import Icon from './Icon';

export default function HistoriqueModal({ open, onClose, user, accessToken }) {
  const { t, lang } = useLang();
  const [transactions, setTransactions] = useState(null); // null = chargement

  useEffect(() => {
    if (!open) return;
    setTransactions(null);
    if (!user || !accessToken) { setTransactions([]); return; }
    sbFetch(`/rest/v1/transactions?user_id=eq.${user.id}&select=*&order=created_at.desc&limit=50`, 'GET', null, accessToken)
      .then((data) => setTransactions(Array.isArray(data) ? data : []));
  }, [open, user, accessToken]);

  if (!open) return null;

  return (
    <Modal title={t('Historique des transactions', 'Transaction history')} onClose={onClose} closeLabel={t('Fermer', 'Close')}>
      {transactions === null && <div className="empty"><span className="spinner" />{t('Chargement...', 'Loading...')}</div>}
      {transactions && transactions.length === 0 && (
        <div className="empty">
          <div className="empty-icon"><Icon name="history" size={22} /></div>
          {!user ? t('Non connecté', 'Not signed in') : t('Aucune transaction pour le moment', 'No transactions yet')}
        </div>
      )}
      {transactions && transactions.length > 0 && (
        <ul className="plain-list">
          {transactions.map((tx) => {
            const date = new Date(tx.created_at).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-US', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
            const isDebit = tx.type === 'debit';
            const isGratuit = tx.type === 'bonus_gratuit';
            const sign = isDebit ? '−' : '+';
            const label = isDebit ? (tx.questionnaire_titre || t('Analyse', 'Analysis')) : isGratuit ? t('Crédit gratuit', 'Free credit') : t('Recharge Mobile Money', 'Mobile Money top-up');
            return (
              <li key={tx.id} className="tx">
                <span className={'tx-icon' + (isDebit ? '' : isGratuit ? ' gift' : ' in')}><Icon name={isDebit ? 'file' : isGratuit ? 'gift' : 'wallet'} size={18} /></span>
                <div className="tx-main">
                  <div className="tx-label">{label}</div>
                  <div className="tx-meta">{date}{tx.nb_questions ? ` · ${tx.nb_questions} ${t('questions', 'questions')}` : ''}</div>
                </div>
                <div className="tx-amount">
                  <div className={'v' + (isDebit ? '' : ' in')}>{sign}{(tx.montant || 0).toLocaleString('fr-FR')} FCFA</div>
                  <div className="b">{t('Solde : ', 'Balance: ')}{(tx.solde_apres || 0).toLocaleString('fr-FR')}</div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Modal>
  );
}
