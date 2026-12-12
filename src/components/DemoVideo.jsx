import { useLang } from '../lib/LangContext';

// Video de demonstration, visible des que l'utilisateur est connecte. Elle demarre seule
// sans le son (les navigateurs bloquent la lecture automatique sonore) ; le client active
// le son avec les commandes du lecteur. preload="metadata" : seule l'image d'attente est
// chargee tant que la lecture n'a pas commence.
export default function DemoVideo() {
  const { t } = useLang();
  const base = import.meta.env.BASE_URL;
  return (
    <section className="demo-video" aria-label={t('Vidéo de démonstration', 'Demo video')}>
      <video
        src={base + 'demo-transqi.mp4'}
        poster={base + 'demo-transqi.jpg'}
        autoPlay
        muted
        playsInline
        controls
        preload="metadata"
        width="1280"
        height="760"
      >
        {t('Votre navigateur ne peut pas lire cette vidéo.', 'Your browser cannot play this video.')}
      </video>
      <p className="demo-video-note">{t('Activez le son pour écouter les explications', 'Turn on the sound to hear the explanations')}</p>
    </section>
  );
}
