import { TransformWrapper, TransformComponent } from 'react-zoom-pan-pinch';
import { drawingTypeLabels } from '../data/drawingLinks';
import type { RelatedDrawing } from '../data/drawingLinks';

interface DetailViewerProps {
  drawing: RelatedDrawing;
  onBack: () => void;
}

function DetailViewer({ drawing, onBack }: DetailViewerProps) {
  return (
    <div className="detail-viewer">
      {/* Header */}
      <header className="detail-header">
        <button className="back-button" onClick={onBack}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
          戻る
        </button>
        <div className="detail-title">
          <h2>{drawing.title}</h2>
          <span>{drawingTypeLabels[drawing.type]} - {drawing.pageNumber}ページ</span>
        </div>
      </header>

      {/* Drawing Content */}
      <main className="detail-content">
        <TransformWrapper
          initialScale={1}
          minScale={0.5}
          maxScale={4}
          centerOnInit
          wheel={{ step: 0.1 }}
        >
          {({ zoomIn, zoomOut, resetTransform }) => (
            <>
              {/* Zoom Controls */}
              <div className="zoom-controls">
                <button onClick={() => zoomIn()} className="zoom-btn" title="拡大">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="11" cy="11" r="8" />
                    <path d="M21 21l-4.35-4.35M11 8v6M8 11h6" />
                  </svg>
                </button>
                <button onClick={() => zoomOut()} className="zoom-btn" title="縮小">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="11" cy="11" r="8" />
                    <path d="M21 21l-4.35-4.35M8 11h6" />
                  </svg>
                </button>
                <button onClick={() => resetTransform()} className="zoom-btn" title="リセット">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                    <path d="M3 3v5h5" />
                  </svg>
                </button>
              </div>

              {/* Drawing Image */}
              <TransformComponent wrapperClass="transform-wrapper" contentClass="transform-content">
                <div className="drawing-container">
                  <img
                    src={drawing.imagePath}
                    alt={drawing.title}
                    className="main-drawing"
                    draggable={false}
                  />
                </div>
              </TransformComponent>
            </>
          )}
        </TransformWrapper>
      </main>
    </div>
  );
}

export default DetailViewer;
