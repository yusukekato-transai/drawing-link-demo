import { useState } from 'react';
import { drawingTypeLabels } from '../data/drawingLinks';
import type { DrawingArea, RelatedDrawing } from '../data/drawingLinks';

interface RelatedDrawingPopupProps {
  area: DrawingArea;
  onSelect: (drawing: RelatedDrawing) => void;
  onClose: () => void;
}

function RelatedDrawingPopup({ area, onSelect, onClose }: RelatedDrawingPopupProps) {
  const [showOutOfRangeMessage, setShowOutOfRangeMessage] = useState(false);
  const [showASeriesMessage, setShowASeriesMessage] = useState(false);

  const handleDrawingClick = (drawing: RelatedDrawing) => {
    if (drawing.isASeries) {
      setShowASeriesMessage(true);
    } else if (drawing.isOutOfRange) {
      setShowOutOfRangeMessage(true);
    } else {
      onSelect(drawing);
    }
  };

  return (
    <div className="popup-overlay" onClick={onClose}>
      <div className="popup-content" onClick={(e) => e.stopPropagation()}>
        <div className="popup-header">
          <h3>{area.label} - 関連図面</h3>
          <button className="popup-close" onClick={onClose}>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="popup-body">
          {/* A系列メッセージ */}
          {showASeriesMessage && (
            <div className="out-of-range-message">
              <div className="out-of-range-icon">
                <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 8v4M12 16h.01" />
                </svg>
              </div>
              <p>この図面はA系列（建築図面）であり、今回のサンプルデータにはC系列（土木図面）のみ含まれています。実際にお使いいただく際はこちらの図面もご覧になれます。</p>
              <button
                className="out-of-range-close"
                onClick={() => setShowASeriesMessage(false)}
              >
                閉じる
              </button>
            </div>
          )}

          {/* 範囲外メッセージ */}
          {showOutOfRangeMessage && (
            <div className="out-of-range-message">
              <div className="out-of-range-icon">
                <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 8v4M12 16h.01" />
                </svg>
              </div>
              <p>いただいたサンプルデータはC-125までであり、このページはその範囲外です。実際にお使いいただく際はこちらの詳細図もご覧になれます。</p>
              <button
                className="out-of-range-close"
                onClick={() => setShowOutOfRangeMessage(false)}
              >
                閉じる
              </button>
            </div>
          )}

          <div className="drawing-list">
            {area.relatedDrawings.map((drawing) => (
              <div
                key={drawing.id}
                className={`drawing-item ${drawing.isOutOfRange || drawing.isASeries ? 'out-of-range' : ''}`}
                onClick={() => handleDrawingClick(drawing)}
              >
                <div className="drawing-item-icon">
                  <DrawingTypeIcon type={drawing.type} />
                </div>
                <div className="drawing-item-info">
                  <div className="drawing-item-title">
                    {drawing.title}
                    {drawing.isASeries && (
                      <span className="out-of-range-badge">A系列</span>
                    )}
                    {drawing.isOutOfRange && (
                      <span className="out-of-range-badge">範囲外</span>
                    )}
                  </div>
                  <div className="drawing-item-type">
                    {drawingTypeLabels[drawing.type]} - {drawing.pageNumber}ページ
                  </div>
                </div>
                <div className="drawing-item-arrow">
                  <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M9 18l6-6-6-6" />
                  </svg>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function DrawingTypeIcon({ type }: { type: string }) {
  switch (type) {
    case 'structure':
      return (
        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <path d="M3 9h18M9 21V9" />
        </svg>
      );
    case 'rebar':
      return (
        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M4 4v16h16" />
          <path d="M4 12h8M8 4v8" />
          <circle cx="16" cy="8" r="2" />
          <circle cx="12" cy="16" r="2" />
        </svg>
      );
    case 'section':
      return (
        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M4 4h16v16H4z" />
          <path d="M4 12h16" strokeDasharray="4 2" />
          <path d="M12 4v16" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" />
        </svg>
      );
  }
}

export default RelatedDrawingPopup;
