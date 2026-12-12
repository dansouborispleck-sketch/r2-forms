import { TOOLS } from '../lib/tools';
import Icon from './Icon';
import { useLang } from '../lib/LangContext';

export default function ToolGrid({ selectedTool, onSelect }) {
  const { t } = useLang();
  return (
    <div className="tool-grid" role="radiogroup" aria-label={t('Outil de collecte cible', 'Target collection tool')}>
      {TOOLS.map((tool) => {
        const selected = selectedTool === tool.id;
        return (
          <button
            type="button"
            role="radio"
            aria-checked={selected}
            key={tool.id}
            className={'tool-card' + (selected ? ' selected' : '')}
            onClick={() => onSelect(tool.id)}
          >
            <span className="tool-icon" style={{ background: tool.color }}><tool.Icon /></span>
            <span className="tool-text">
              <span className="tool-name">{tool.name}</span>
              <span className="tool-desc">{t(...tool.desc)}</span>
            </span>
            <span className="tool-check" aria-hidden="true"><Icon name="check" size={12} strokeWidth={3} /></span>
          </button>
        );
      })}
    </div>
  );
}
