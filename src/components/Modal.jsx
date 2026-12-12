import { useEffect, useRef } from 'react';
import Icon from './Icon';

// Fenetre commune : fond flou, fermeture par Echap / clic hors fenetre / bouton, focus
// place dans la fenetre a l'ouverture puis rendu a l'element d'origine a la fermeture.
// onClose absent = fenetre non fermable (ex. connexion obligatoire).
export default function Modal({ title, subtitle, onClose, size, footer, children, closeLabel = 'Fermer', bare = false }) {
  const ref = useRef(null);

  useEffect(() => {
    const previous = document.activeElement;
    const node = ref.current;
    // Focus sur la fenetre elle-meme (pas sur un champ) : evite d'ouvrir le clavier
    // d'un telephone d'office ; Tab mene ensuite au premier element.
    node?.focus({ preventScroll: true });
    const onKey = (e) => {
      if (e.key === 'Escape' && onClose) onClose();
      if (e.key === 'Tab' && node) {
        const items = [...node.querySelectorAll('button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])')].filter((el) => !el.disabled && el.offsetParent !== null);
        if (!items.length) return;
        const a = items[0];
        const z = items[items.length - 1];
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
        else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
      }
    };
    document.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      if (previous && previous.focus) previous.focus({ preventScroll: true });
    };
  }, [onClose]);

  return (
    <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget && onClose) onClose(); }}>
      <div ref={ref} className={'modal' + (size === 'lg' ? ' modal-lg' : '')} role="dialog" aria-modal="true" aria-label={typeof title === 'string' ? title : undefined} tabIndex={-1}>
        {bare ? children : (
          <>
            <div className="modal-head">
              <div>
                <div className="modal-title">{title}</div>
                {subtitle && <div className="modal-sub">{subtitle}</div>}
              </div>
              {onClose && (
                <button type="button" className="btn btn-ghost btn-sm" data-close onClick={onClose} aria-label={closeLabel} style={{ width: 34, padding: 0 }}>
                  <Icon name="close" size={18} />
                </button>
              )}
            </div>
            <div className="modal-body">{children}</div>
            {footer && <div className="modal-foot">{footer}</div>}
          </>
        )}
      </div>
    </div>
  );
}
