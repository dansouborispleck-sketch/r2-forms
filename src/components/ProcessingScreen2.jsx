import { useEffect, useState } from 'react';

export default function ProcessingScreen2({ title, sub }) {
  const [pct, setPct] = useState(0);
  useEffect(() => {
    const iv = setInterval(() => setPct((p) => Math.min(p + 0.8, 90)), 60);
    return () => clearInterval(iv);
  }, []);
  return (
    <div className="state" role="status" aria-live="polite">
      <div className="state-icon"><span className="spinner" /></div>
      <div className="state-title">{String(title || '').replace(/\.{3}$|…$/, '')}</div>
      <p className="state-text">{sub}</p>
      <div className="progress-bar"><div className="progress-fill" style={{ width: pct + '%' }} /></div>
    </div>
  );
}
