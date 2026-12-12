import { useState } from 'react';
import { lancerPaiementRecharge, lancerPaiementRechargeKora } from '../lib/payment';
import { useLang } from '../lib/LangContext';
import Modal from './Modal';

const PACKS = [
  { labelFr: 'Découverte', labelEn: 'Discovery', prix: 1000 },
  { labelFr: 'Standard', labelEn: 'Standard', prix: 2500, badgeFr: 'POPULAIRE', badgeEn: 'POPULAR' },
  { labelFr: 'Chercheur', labelEn: 'Researcher', prix: 5000 },
  { labelFr: 'Institution', labelEn: 'Institution', prix: 10000 },
  { labelFr: 'Avancé', labelEn: 'Advanced', prix: 15000 },
  { labelFr: 'Expert', labelEn: 'Expert', prix: 20000 },
  { labelFr: 'Premium', labelEn: 'Premium', prix: 25000 },
  { labelFr: 'Forfait Pro', labelEn: 'Pro Plan', prix: 30000 },
];

const CURRENCIES = [
  { value: 'XOF', labelFr: "FCFA : Bénin, Burkina Faso, Côte d'Ivoire, Guinée, Mali, Niger, Sénégal, Togo (Mobile Money)", labelEn: "FCFA: Benin, Burkina Faso, Côte d'Ivoire, Guinea, Mali, Niger, Senegal, Togo (Mobile Money)" },
  { value: 'XAF', labelFr: 'FCFA : Cameroun (Mobile Money / Carte)', labelEn: 'FCFA: Cameroon (Mobile Money / Card)' },
  { value: 'NGN', labelFr: 'Naira : Nigeria (Mobile Money / Carte)', labelEn: 'Naira: Nigeria (Mobile Money / Card)' },
  { value: 'GHS', labelFr: 'Cedi : Ghana (Mobile Money / Carte)', labelEn: 'Cedi: Ghana (Mobile Money / Card)' },
  { value: 'KES', labelFr: 'Shilling : Kenya (M-Pesa / Carte)', labelEn: 'Shilling: Kenya (M-Pesa / Card)' },
];

export default function RechargeModal({ open, onClose, email, accessToken, showToast, onCredited }) {
  const { t } = useLang();
  const [currency, setCurrency] = useState('XOF');
  const [selectedPack, setSelectedPack] = useState(null);
  const [busy, setBusy] = useState(false);

  if (!open) return null;

  function handleClose() {
    setSelectedPack(null);
    setCurrency('XOF');
    onClose();
  }

  async function handleProceed() {
    if (!selectedPack) return;
    onClose();
    setBusy(true);
    try {
      if (currency === 'XOF') {
        await lancerPaiementRecharge(selectedPack.prix, selectedPack.prix, { email, accessToken, showToast, onCredited, t });
      } else {
        await lancerPaiementRechargeKora(selectedPack.prix, selectedPack.prix, currency, { email, accessToken, showToast, onCredited, t });
      }
    } finally {
      setBusy(false);
      setSelectedPack(null);
    }
  }

  return (
    <Modal
      title={t('Recharger mon solde', 'Top up my balance')}
      subtitle={t('Choisissez un montant puis payez par Mobile Money ou carte', 'Choose an amount, then pay by Mobile Money or card')}
      onClose={handleClose}
      closeLabel={t('Fermer', 'Close')}
      footer={
        <>
          <button type="button" onClick={handleClose} className="btn btn-secondary">{t('Annuler', 'Cancel')}</button>
          <button type="button" onClick={handleProceed} disabled={!selectedPack || busy} className="btn btn-primary">
            {selectedPack
              ? t('Payer ', 'Pay ') + selectedPack.prix.toLocaleString('fr-FR') + ' FCFA'
              : t('Payer via Mobile Money', 'Pay via Mobile Money')}
          </button>
        </>
      }
    >
      <div className="field">
        <label className="field-label" htmlFor="recharge-currency">{t('Pays / moyen de paiement', 'Country / payment method')}</label>
        <select id="recharge-currency" className="select" value={currency} onChange={(e) => setCurrency(e.target.value)}>
          {CURRENCIES.map((c) => <option key={c.value} value={c.value}>{t(c.labelFr, c.labelEn)}</option>)}
        </select>
      </div>
      <div className="field-label" style={{ margin: '20px 0 10px' }}>{t('Montant', 'Amount')}</div>
      <div className="pack-grid" role="radiogroup" aria-label={t('Montant', 'Amount')}>
        {PACKS.map((pack) => {
          const selected = selectedPack?.prix === pack.prix;
          return (
            <button type="button" role="radio" aria-checked={selected} key={pack.prix} className={'pack' + (selected ? ' selected' : '')} onClick={() => setSelectedPack(pack)}>
              {pack.badgeFr && <span className="pack-badge">{t(pack.badgeFr, pack.badgeEn)}</span>}
              <span className="pack-name">{t(pack.labelFr, pack.labelEn)}</span>
              <span className="pack-price">{pack.prix.toLocaleString('fr-FR')}<small>FCFA</small></span>
            </button>
          );
        })}
      </div>
    </Modal>
  );
}
