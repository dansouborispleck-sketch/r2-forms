import Icon from './Icon';

// Les messages existants commencent souvent par un emoji (✅ ❌ ⚠️ 🔒 💳 🖼️…) : on le
// remplace par une icone du site et on en deduit le type (couleur de l'icone).
const KINDS = [
  { re: /^(✅|🎉)\s*/u, kind: 'success', icon: 'checkCircle' },
  { re: /^(❌)\s*/u, kind: 'error', icon: 'alert' },
  { re: /^(⚠️|⚠)\s*/u, kind: 'warn', icon: 'warning' },
  { re: /^(🔒)\s*/u, kind: 'info', icon: 'lock' },
  { re: /^(💳)\s*/u, kind: 'info', icon: 'wallet' },
  { re: /^(🖼️|🖼)\s*/u, kind: 'info', icon: 'file' },
];

export default function Toast({ message }) {
  if (!message) return null;
  let text = String(message);
  let kind = 'info';
  let icon = 'info';
  for (const k of KINDS) {
    if (k.re.test(text)) { text = text.replace(k.re, ''); kind = k.kind; icon = k.icon; break; }
  }
  return (
    <div className={'toast ' + kind} role={kind === 'error' ? 'alert' : 'status'} aria-live="polite">
      <span className="toast-icon"><Icon name={icon} size={18} /></span>
      <span>{text}</span>
    </div>
  );
}
