import type { DrawingArea } from '../data/drawingLinks';

interface OverlayAreaProps {
  area: DrawingArea;
  onClick: () => void;
  isSelected: boolean;
}

function OverlayArea({ area, onClick, isSelected }: OverlayAreaProps) {
  const style: React.CSSProperties = {
    left: `${area.bounds.x}%`,
    top: `${area.bounds.y}%`,
    width: `${area.bounds.width}%`,
    height: `${area.bounds.height}%`,
  };

  return (
    <div
      className={`overlay-area ${isSelected ? 'selected' : ''}`}
      style={style}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      <div className="overlay-label">{area.label}</div>
    </div>
  );
}

export default OverlayArea;
