import { useEffect, useRef, useState } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import DemoVideo from './components/DemoVideo';
import StepsBar from './components/StepsBar';
import Panel1 from './components/Panel1';
import Panel2 from './components/Panel2';
import ProcessingScreen from './components/ProcessingScreen';
import ProcessingScreen2 from './components/ProcessingScreen2';
import Panel5 from './components/Panel5';
import SubmittedScreen from './components/SubmittedScreen';
import Features from './components/Features';
import Footer from './components/Footer';
import Toast from './components/Toast';
import AuthModal from './components/AuthModal';
import RechargeModal from './components/RechargeModal';
import HistoriqueModal from './components/HistoriqueModal';
import DeploymentsModal from './components/DeploymentsModal';
import { useToast } from './lib/useToast';
import { useLang } from './lib/LangContext';
import { consumeGoogleOAuthReturn } from './lib/google';
import { useAuth } from './lib/useAuth';
import { LANGUAGES } from './lib/languages';
import { sbFetch } from './lib/supabase';
import {
  analyseQuestionnaire, retryAnalysisBilling, deployToKobo, deployToJotForm, deployToGoogle, deployToExcel,
  downloadImagesZip, triggerBlobDownload, startJob, listJobs, translateXlsform, redeployBill,
} from './lib/api';

// Sixieme tranche : historique des transactions + historique des deploiements avec
// redeploiement (vers le meme outil ou un autre, avec ou sans traduction) sans reprendre
// l'analyse du document source. Dernier morceau fonctionnel du chantier avant la passe
// de tests complete.
export default function App() {
  const { t, lang } = useLang();
  const { message, showToast } = useToast();
  const [step, setStep] = useState(1);
  const [phase, setPhase] = useState('wizard'); // wizard | analyzing | deploying | done | submitted

  // A chaque changement d'etape, ramene le haut de la carte sous l'en-tete s'il est sorti
  // de l'ecran (sinon le nouveau contenu s'affiche a moitie cache).
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) { firstRender.current = false; return; }
    const card = document.querySelector('.steps-bar') || document.querySelector('.main-card');
    if (!card) return;
    const top = card.getBoundingClientRect().top;
    if (top < 64) window.scrollTo({ top: window.scrollY + top - 76, behavior: 'smooth' });
  }, [step, phase]);
  // Travaux en arriere-plan (cloche de notifications) et adresse e-mail affichee apres lancement.
  const [jobs, setJobs] = useState([]);
  const [submittedEmail, setSubmittedEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const finishedJobIds = useRef(new Set());
  const [selectedTool, setSelectedTool] = useState('kobo');
  const [step1Data, setStep1Data] = useState(null);
  const [googleAccessToken, setGoogleAccessToken] = useState(null);
  const [procTitle, setProcTitle] = useState('');
  const [procSub, setProcSub] = useState('');
  const [result, setResult] = useState(null); // { deployedFormUrl, xlsform, title }
  const [rechargeOpen, setRechargeOpen] = useState(false);
  // Non-null si une analyse a deja ete calculee (appel Claude reussi) mais pas encore
  // facturee faute de solde suffisant au tarif reel — permet, apres recharge, de refacturer
  // ce resultat deja pret (retryAnalysisBilling) au lieu de relancer toute l'analyse et
  // payer un second appel Claude pour le meme document. Voir onCredited de RechargeModal.
  const [pendingAnalysis, setPendingAnalysis] = useState(null); // { id, data, credentials }
  const [historiqueOpen, setHistoriqueOpen] = useState(false);
  const [deploiementsOpen, setDeploiementsOpen] = useState(false);
  // Non-null pendant un redeploiement depuis l'historique : le xlsform est deja pret,
  // handleStep2Continue doit alors deployer directement plutot que relancer une analyse.
  const [redeployPending, setRedeployPending] = useState(null); // { analysis: {xlsform,title,analysisId} }

  const [googleToolReturn] = useState(() => consumeGoogleOAuthReturn());

  useEffect(() => {
    if (!googleToolReturn) return;
    setGoogleAccessToken(googleToolReturn.googleAccessToken);
    setSelectedTool(googleToolReturn.selectedTool);
    if (googleToolReturn.content) {
      setStep1Data((prev) => ({ ...(prev || {}), pasteContent: googleToolReturn.content, fileContent: googleToolReturn.content }));
    }
    if (googleToolReturn.redeployAnalysis) {
      setRedeployPending({ analysis: googleToolReturn.redeployAnalysis });
    }
    setStep(2);
    showToast(t('✅ Compte Google connecté', '✅ Google account connected'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const auth = useAuth(!!googleToolReturn);

  // Suivi des travaux du client : toutes les 5 s tant qu'un formulaire est en cours, sinon
  // toutes les 60 s. Quand un travail se termine, le solde affiche est rafraichi (le debit a
  // eu lieu cote serveur).
  const userId = auth.user?.id;
  const hasRunningJob = jobs.some((j) => j.status === 'en_cours');
  useEffect(() => {
    if (!userId) { setJobs([]); return undefined; }
    let cancelled = false;
    async function refresh() {
      try {
        const list = await listJobs();
        if (cancelled) return;
        let justFinished = false;
        list.forEach((j) => {
          if (j.status !== 'en_cours' && !finishedJobIds.current.has(j.id)) {
            if (finishedJobIds.current.size > 0 || jobs.length > 0) justFinished = true;
            finishedJobIds.current.add(j.id);
          }
        });
        setJobs(list);
        if (justFinished) auth.loadProfile();
      } catch (e) { /* serveur momentanement injoignable : nouvel essai au prochain tour */ }
    }
    refresh();
    const iv = setInterval(refresh, hasRunningJob ? 5000 : 60000);
    return () => { cancelled = true; clearInterval(iv); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, hasRunningJob, phase]);

  function handleStep1Continue(data) {
    setStep1Data(data);
    if (data.selectedTool === 'excel') {
      submitJob(data, null);
      return;
    }
    setStep(2);
  }

  // Lance l'analyse ET le depot en arriere-plan : le serveur verifie tout de suite les
  // identifiants de l'outil et le solde, puis travaille seul. Le client recoit le lien par
  // e-mail et suit l'avancement dans la cloche.
  async function submitJob(data, credentials) {
    if (!auth.user) {
      showToast(t('🔒 Connexion requise pour analyser un questionnaire', '🔒 Login required to analyse a questionnaire'));
      return;
    }
    if (submitting) return;
    const payload = data.pdfBase64Content
      ? Object.assign({ pdfBase64: data.pdfBase64Content, uiLang: lang }, data.sourceImages?.length ? { images: data.sourceImages } : {})
      : Object.assign(
          { text: data.fileContent || data.pasteContent, uiLang: lang },
          data.sourceImages?.length ? { images: data.sourceImages } : {},
          data.docxLayoutBlocksContent ? { docxLayoutBlocks: data.docxLayoutBlocksContent } : {}
        );
    const firstLine = (data.fileContent || data.pasteContent || '').split('\n').map((l) => l.trim()).find((l) => l.length > 3);
    const title = (firstLine || t('Questionnaire', 'Questionnaire')).slice(0, 80);
    const { type, ...toolCredentials } = credentials || {}; // eslint-disable-line no-unused-vars
    setSubmitting(true);
    try {
      const res = await startJob({ payload, tool: data.selectedTool, credentials: credentials ? toolCredentials : null, title });
      setSubmittedEmail(res.email || auth.user.email || '');
      setPhase('submitted');
      setStep(3);
      try { setJobs(await listJobs()); } catch (e) { /* la cloche se mettra a jour au prochain tour */ }
    } catch (e) {
      if (e.code === 'INSUFFICIENT_BALANCE') {
        showToast('❌ ' + (e.message || t('Solde insuffisant, rechargez votre compte', 'Insufficient balance, top up your account')));
        setRechargeOpen(true);
      } else if (e.code === 'UNAUTHORIZED') {
        showToast(t('🔒 Connexion requise', '🔒 Login required'));
      } else {
        showToast('❌ ' + (e.message || t('Erreur. Veuillez réessayer.', 'Error. Please try again.')));
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleStep2Continue(credentials) {
    if (redeployPending) {
      const { analysis } = redeployPending;
      setRedeployPending(null);
      await runDeploy({ selectedTool, sourceImages: [] }, credentials, analysis);
      return;
    }
    await submitJob(step1Data, credentials);
  }

  // Reproduit redeployFromHistory() de l'original : facture le redeploiement (10% du
  // tarif d'origine) ou, si une langue differente est demandee, traduit d'abord
  // (20%, nouvelle ligne "analyses" liee via source_analysis_id pour ne jamais perdre la
  // version d'origine) — puis deploie directement le xlsform deja pret, sans reprendre
  // l'analyse du document source. Les identifiants de deploiement sont toujours
  // redemandes (jamais stockes).
  async function handleRedeployFromHistory(a, targetTool, targetLangCode) {
    if (!a.xlsform_json) { showToast(t('❌ Xlsform introuvable pour cette analyse', '❌ Xlsform not found for this analysis')); return; }
    if (!auth.user) { showToast(t('🔒 Connexion requise', '🔒 Login required')); return; }

    let current = a;
    try {
      if (targetLangCode) {
        const langue = LANGUAGES.find((l) => l.code === targetLangCode);
        if (!langue) { showToast(t('❌ Langue inconnue', '❌ Unknown language')); return; }
        const tData = await translateXlsform({
          xlsform: a.xlsform_json, targetLang: langue.label, targetLangCode, titre: a.titre,
          sourceAnalysisId: a.id, outil: targetTool,
        });
        const titreTraduit = (a.titre || t('Questionnaire', 'Questionnaire')) + ' (' + langue.label + ')';
        const titreDeploye = tData.xlsform?.settings?.[0]?.form_title || titreTraduit;
        current = { id: tData.analysis_id, xlsform_json: tData.xlsform, titre: titreDeploye, nb_questions: a.nb_questions };
        await auth.loadProfile();
        showToast(
          t(`🌐 Traduit en ${langue.label} (-${(tData.tarif || 0).toLocaleString('fr-FR')} FCFA)`, `🌐 Translated to ${langue.label} (-${(tData.tarif || 0).toLocaleString('en-US')} FCFA)`)
          + (tData.truncated ? t(' (partiellement : questionnaire volumineux, le reste reste dans la langue d\'origine)', ' (partially: large questionnaire, the rest stays in the original language)') : '')
        );
      } else {
        const bData = await redeployBill({ xlsform: a.xlsform_json, targetTool, titre: a.titre });
        await auth.loadProfile();
        showToast(t(`💳 Redéploiement facturé (-${(bData.tarif || 0).toLocaleString('fr-FR')} FCFA)`, `💳 Redeployment billed (-${(bData.tarif || 0).toLocaleString('en-US')} FCFA)`));
      }
    } catch (e) {
      showToast('❌ ' + (e.message || t('Erreur', 'Error')));
      if (/solde insuffisant/i.test(e.message || '')) setRechargeOpen(true);
      return;
    }

    if (targetTool === 'excel') {
      try {
        const { blob, filename } = await deployToExcel({ xlsform: current.xlsform_json, title: current.titre });
        triggerBlobDownload(blob, filename);
        await sbFetch('/rest/v1/deployments', 'POST', {
          analysis_id: current.id, user_id: auth.user.id, outil: 'excel', form_url: null, form_id: null,
        }, auth.accessToken);
        showToast(t('✅ Fichier Excel régénéré', '✅ Excel file regenerated'));
      } catch (e) {
        showToast('❌ ' + (e.message || t('Erreur génération Excel', 'Excel generation error')));
      }
      return;
    }

    setDeploiementsOpen(false);
    setSelectedTool(targetTool);
    setRedeployPending({ analysis: { xlsform: current.xlsform_json, title: current.titre, media: [], analysisId: current.id, needsReview: [] } });
    setStep(2);
    setPhase('wizard'); // sinon l'ecran precedent (ex: le resultat d'un deploiement Google
    // Forms deja termine) reste affiche, puisque le rendu se decide sur `phase`, pas sur
    // `step` seul — sans ca, changer d'outil cible depuis l'historique n'avait aucun effet
    // visible tant qu'un deploiement precedent avait deja abouti dans la meme session.
  }

  async function runAnalysis(data, credentials) {
    // Verification appliquee uniformement a TOUS les outils (y compris le chemin direct
    // Excel, qui saute l'etape 2) — comme l'original, ou startAnalysis() fait ce controle
    // avant toute chose. En pratique la modale de connexion bloque deja toute interaction
    // avec l'appli tant que personne n'est connecte ; ce controle reste une securite
    // redondante plutot que le seul rempart.
    if (!auth.user) {
      showToast(t('🔒 Connexion requise pour analyser un questionnaire', '🔒 Login required to analyse a questionnaire'));
      return;
    }
    setPhase('analyzing');
    // uiLang : langue de l'INTERFACE choisie par l'utilisateur (FR/EN) — sert uniquement a
    // generer le rapport de coherence/l'avertissement dans cette langue (le message qui
    // s'affiche puis disparait apres le deploiement). Ne change JAMAIS la langue du
    // questionnaire lui-meme (toujours celle du document source), ce sont deux choses
    // distinctes.
    const payload = data.pdfBase64Content
      ? Object.assign({ pdfBase64: data.pdfBase64Content, uiLang: lang }, data.sourceImages?.length ? { images: data.sourceImages } : {})
      : Object.assign(
          { text: data.fileContent || data.pasteContent, uiLang: lang },
          data.sourceImages?.length ? { images: data.sourceImages } : {},
          // Blocs de mise en page ordonnes extraits d'un DOCX (voir /api/import) — sert
          // uniquement a l'association image -> modalite/note par ordre de lecture,
          // jamais a ce que Claude lit (le texte ci-dessus reste inchange).
          data.docxLayoutBlocksContent ? { docxLayoutBlocks: data.docxLayoutBlocksContent } : {}
        );

    try {
      const analysis = await analyseQuestionnaire(payload, data.selectedTool);
      await auth.loadProfile(); // le debit a deja eu lieu cote serveur, on rafraichit juste l'affichage
      await new Promise((r) => setTimeout(r, 1000));
      await handleAnalysisResult(analysis, data, credentials);
    } catch (e) {
      console.error('Erreur analyse:', e);
      setPhase('wizard');
      if (e.code === 'UNAUTHORIZED') {
        showToast(t('🔒 Connexion requise', '🔒 Login required'));
      } else if (e.code === 'INSUFFICIENT_BALANCE') {
        // Le xlsform est deja calcule et conserve cote serveur (e.pendingAnalysisId) : pas
        // besoin de relancer l'analyse (donc un nouvel appel Claude payant) apres la
        // recharge, onCredited de RechargeModal se charge de le refacturer directement.
        if (e.pendingAnalysisId) setPendingAnalysis({ id: e.pendingAnalysisId, data, credentials });
        showToast('❌ ' + (e.message || t('Solde insuffisant, rechargez votre compte', 'Insufficient balance, top up your account')));
        setRechargeOpen(true);
      } else {
        showToast(t('Erreur. Veuillez réessayer.', 'Error. Please try again.'));
      }
    }
  }

  // Suite commune apres une analyse reussie (nouvelle ou refacturee via retryAnalysisBilling
  // sans nouvel appel Claude) : deploiement.
  async function handleAnalysisResult(analysis, data, credentials) {
    // Aucun message d'analyse (rapport, elements a revoir, avertissements) : deploiement direct.
    await runDeploy(data, credentials, analysis);
  }

  // Appele apres une recharge reussie (onCredited de RechargeModal) quand une analyse
  // etait en attente de facturation : refacture le xlsform deja produit, SANS relancer
  // Claude. Si le solde est encore insuffisant (recharge partielle), l'attente est
  // conservee pour une nouvelle tentative apres une recharge complementaire.
  async function retryPendingAnalysis() {
    if (!pendingAnalysis) return;
    const { id, data, credentials } = pendingAnalysis;
    setPhase('analyzing');
    try {
      const analysis = await retryAnalysisBilling(id);
      setPendingAnalysis(null);
      await auth.loadProfile();
      await handleAnalysisResult(analysis, data, credentials);
    } catch (e) {
      console.error('Erreur refacturation analyse en attente:', e);
      setPhase('wizard');
      if (e.code === 'INSUFFICIENT_BALANCE' && e.pendingAnalysisId) {
        showToast('❌ ' + (e.message || t('Solde toujours insuffisant', 'Balance still insufficient')));
        setRechargeOpen(true);
      } else {
        setPendingAnalysis(null);
        showToast('❌ ' + (e.message || t('Analyse en attente expirée. Merci de relancer l\'analyse.', 'Pending analysis expired. Please re-run the analysis.')));
      }
    }
  }

  async function runDeploy(data, credentials, analysis) {
    setPhase('deploying');
    setProcTitle(t('Déploiement en cours...', 'Deploying...'));
    setProcSub(t('Connexion à votre compte...', 'Connecting to your account...'));

    const form = { xlsform: analysis.xlsform, title: analysis.title, media: analysis.media };
    let deployResult;
    try {
      if (data.selectedTool === 'jotform') {
        setProcSub(t('Déploiement JotForm...', 'Deploying to JotForm...'));
        deployResult = await deployToJotForm(form, { apiKey: credentials.apiKey });
      } else if (data.selectedTool === 'google') {
        setProcSub(t('Déploiement Google Forms...', 'Deploying to Google Forms...'));
        if (!credentials.googleAccessToken) throw new Error(t('Connectez votre compte Google à l\'étape 2.', 'Connect your Google account in step 2.'));
        deployResult = await deployToGoogle(form, { accessToken: credentials.googleAccessToken });
      } else if (data.selectedTool === 'excel') {
        setProcSub(t('Génération du fichier Excel...', 'Generating Excel file...'));
        const { blob, filename } = await deployToExcel(form);
        triggerBlobDownload(blob, filename);
        deployResult = { uid: 'excel', url: '#' };
      } else {
        if (!credentials?.username || !credentials?.password) throw new Error(t('Identifiants manquants', 'Missing credentials'));
        deployResult = await deployToKobo(form, credentials);
      }

      const deployedFormUrl = deployResult.url;

      if (auth.user && analysis.analysisId) {
        try {
          const depInsert = await sbFetch('/rest/v1/deployments', 'POST', {
            analysis_id: analysis.analysisId, user_id: auth.user.id, outil: data.selectedTool,
            form_url: data.selectedTool === 'excel' ? null : (deployResult.url || null),
            form_id: deployResult.uid || null,
          }, auth.accessToken, { Prefer: 'return=representation' });
          if (depInsert && depInsert.code) console.error('[HISTORIQUE] Echec enregistrement deploiement:', depInsert);
        } catch (e) { console.error('[HISTORIQUE] Erreur reseau enregistrement deploiement:', e); }
      }

      if (data.sourceImages?.length > 0) {
        try {
          const { blob, filename } = await downloadImagesZip(data.sourceImages, analysis.title || 'formulaire');
          triggerBlobDownload(blob, filename);
        } catch (e) { console.error('[ZIP] Erreur:', e.message); }
      }

      setResult({
        deployedFormUrl,
        xlsform: analysis.xlsform,
        title: analysis.title,
      });
      setStep(3);
      setPhase('done');
    } catch (err) {
      console.error('Erreur deploiement:', err);
      setPhase('wizard');
      setStep(2);
      showToast('❌ ' + (err.message || t('Erreur de déploiement. Vérifiez vos identifiants.', 'Deployment error.')));
    }
  }

  function restart() {
    window.location.reload();
  }

  return (
    <>
      <Header
        jobs={jobs}
        showBell={!!auth.user}
        account={auth.ready && auth.profile ? {
          profile: auth.profile,
          onSignOut: auth.signOut,
          onRecharge: () => setRechargeOpen(true),
          onHistorique: () => setHistoriqueOpen(true),
          onDeploiements: () => setDeploiementsOpen(true),
        } : null}
      />
      <Hero />
      {auth.user && <DemoVideo />}
      <StepsBar currentStep={step} />
      <main className="main-wrap">
        <div className="main-card">
          {phase === 'wizard' && (
            <>
              <div style={{ display: step === 1 ? 'block' : 'none' }}>
                <Panel1 selectedTool={selectedTool} onSelectTool={setSelectedTool} onContinue={handleStep1Continue} showToast={showToast} />
              </div>
              <div style={{ display: step === 2 ? 'block' : 'none' }}>
                <Panel2
                  selectedTool={selectedTool}
                  googleAccessToken={googleAccessToken}
                  onBack={() => { setRedeployPending(null); setStep(1); }}
                  onContinue={handleStep2Continue}
                  showToast={showToast}
                  pendingContent={step1Data?.fileContent || step1Data?.pasteContent || ''}
                  redeployMode={!!redeployPending}
                  redeployAnalysis={redeployPending?.analysis}
                />
              </div>
            </>
          )}
          {phase === 'analyzing' && <ProcessingScreen />}
          {phase === 'deploying' && <ProcessingScreen2 title={procTitle} sub={procSub} />}
          {phase === 'submitted' && (
            <SubmittedScreen email={submittedEmail} onRestart={restart} t={t} />
          )}
          {phase === 'done' && result && (
            <Panel5
              selectedTool={selectedTool}
              deployedFormUrl={result.deployedFormUrl}
              xlsform={result.xlsform}
              title={result.title}
              onRestart={restart}
              showToast={showToast}
              t={t}
            />
          )}
        </div>
      </main>
      <Features />
      <Footer />
      <Toast message={message} />
      <AuthModal
        open={auth.ready && !auth.user}
        onLogin={auth.login}
        onSignup={auth.signup}
        onGoogleSignIn={auth.signInWithGoogle}
        authError={auth.error}
        clearAuthError={() => auth.setError(null)}
      />
      <RechargeModal
        open={rechargeOpen}
        onClose={() => setRechargeOpen(false)}
        email={auth.user?.email || 'client@lebo.bj'}
        accessToken={auth.accessToken}
        showToast={showToast}
        onCredited={async () => {
          await auth.loadProfile();
          if (pendingAnalysis) await retryPendingAnalysis();
        }}
      />
      <HistoriqueModal open={historiqueOpen} onClose={() => setHistoriqueOpen(false)} user={auth.user} accessToken={auth.accessToken} />
      <DeploymentsModal
        open={deploiementsOpen}
        onClose={() => setDeploiementsOpen(false)}
        user={auth.user}
        accessToken={auth.accessToken}
        onRedeploy={handleRedeployFromHistory}
      />
    </>
  );
}
