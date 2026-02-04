import { useState } from 'react';
import { TransformWrapper, TransformComponent } from 'react-zoom-pan-pinch';
import { drawingAreas, mainDrawing } from './data/drawingLinks';
import type { DrawingArea, RelatedDrawing } from './data/drawingLinks';
import OverlayArea from './components/OverlayArea';
import RelatedDrawingPopup from './components/RelatedDrawingPopup';
import DetailViewer from './components/DetailViewer';
import './App.css';

type ViewMode = 'main' | 'detail';

function App() {
  const [viewMode, setViewMode] = useState<ViewMode>('main');
  const [selectedArea, setSelectedArea] = useState<DrawingArea | null>(null);
  const [selectedDrawing, setSelectedDrawing] = useState<RelatedDrawing | null>(null);
  const [showPopup, setShowPopup] = useState(false);

  const handleAreaClick = (area: DrawingArea) => {
    setSelectedArea(area);
    setShowPopup(true);
  };

  const handleDrawingSelect = (drawing: RelatedDrawing) => {
    setSelectedDrawing(drawing);
    setShowPopup(false);
    setViewMode('detail');
  };

  const handleBackToMain = () => {
    setViewMode('main');
    setSelectedDrawing(null);
    setSelectedArea(null);
  };

  const handleClosePopup = () => {
    setShowPopup(false);
    setSelectedArea(null);
  };

  if (viewMode === 'detail' && selectedDrawing) {
    return (
      <DetailViewer
        drawing={selectedDrawing}
        onBack={handleBackToMain}
      />
    );
  }

  return (
    <div className="app-container">
      {/* Header */}
      <header className="app-header">
        <div className="header-content">
          <div className="header-title">
            <h1>図面AI検索システム</h1>
            <span className="header-subtitle">三野浄水場 薬品沈でん池更新工事</span>
          </div>
        </div>
      </header>

      {/* Main Viewer */}
      <main className="main-viewer">
        <TransformWrapper
          initialScale={1}
          minScale={0.5}
          maxScale={4}
          centerOnInit
          limitToBounds={false}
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

              {/* Drawing Display Area */}
              <TransformComponent wrapperClass="transform-wrapper" contentClass="transform-content">
                <div className="drawing-container">
                  <img
                    src={mainDrawing.imagePath}
                    alt={mainDrawing.title}
                    className="main-drawing"
                    draggable={false}
                  />

                  {/* AI Recognition Area Overlays */}
                  {drawingAreas.map((area) => (
                    <OverlayArea
                      key={area.id}
                      area={area}
                      onClick={() => handleAreaClick(area)}
                      isSelected={selectedArea?.id === area.id}
                    />
                  ))}
                </div>
              </TransformComponent>
            </>
          )}
        </TransformWrapper>

        {/* Hint Bar */}
        <div className="hint-bar">
          <span>マウスホイールでズーム</span>
          <span>ドラッグで移動</span>
          <span>青枠をクリックで詳細図面を表示</span>
        </div>
      </main>

      {/* Related Drawing Popup */}
      {showPopup && selectedArea && (
        <RelatedDrawingPopup
          area={selectedArea}
          onSelect={handleDrawingSelect}
          onClose={handleClosePopup}
        />
      )}
    </div>
  );
}

export default App;
