import React, { useEffect, useRef, useState } from 'react';
import { BASE_WIDTH, PlacedSticker, bringToFront, moveSticker, removeSticker, resizeSticker, starLook, starOptions, usePlacedStickers } from './stickerStore';
import './StarStickers.css';

const MIN_WIDTH = 30;

const urlFor = (starId: string) => starOptions.find(option => option.id === starId)?.url;

interface LayerSize {
  width: number;
  height: number;
}

function StarSticker({ sticker, layerRef, layer, selected, onSelect }: { sticker: PlacedSticker; layerRef: React.RefObject<HTMLDivElement>; layer: LayerSize; selected: boolean; onSelect: () => void }) {
  const dragOffset = useRef<{ x: number; y: number } | null>(null);
  const resizeStart = useRef<{ clientX: number; width: number } | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const look = starLook[sticker.starId] ?? {};
  const [isDragging, setIsDragging] = useState(false);

  // everything is a fraction of the window, so the sticker scales with it
  const width = Math.max(MIN_WIDTH, (sticker.w ?? BASE_WIDTH * (look.scale ?? 1)) * layer.width);
  const left = sticker.x * layer.width;
  const top = sticker.y * layer.width; // vertical position also uses the width, so it does not move when the window gets longer

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    const layerRect = layerRef.current?.getBoundingClientRect();
    dragOffset.current = { x: event.clientX - (layerRect?.left ?? 0) - left, y: event.clientY - (layerRect?.top ?? 0) - top };
    bringToFront(sticker.uid);
    onSelect();
    setIsDragging(true);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!dragOffset.current || layer.width === 0) {
      return;
    }
    const height = ref.current?.getBoundingClientRect().height ?? width;
    const layerRect = layerRef.current?.getBoundingClientRect();
    const layerLeft = layerRect?.left ?? 0;
    const layerTop = layerRect?.top ?? 0;
    // keep it on screen
    const x = Math.min(Math.max(-layerLeft, event.clientX - layerLeft - dragOffset.current.x), Math.max(-layerLeft, window.innerWidth - layerLeft - width));
    const y = Math.min(Math.max(-layerTop, event.clientY - layerTop - dragOffset.current.y), Math.max(-layerTop, window.innerHeight - layerTop - height));
    moveSticker(sticker.uid, x / layer.width, y / layer.width);
  };

  const handlePointerUp = () => {
    dragOffset.current = null;
    setIsDragging(false);
  };

  // the little square in the bottom corner: drag it to make the sticker bigger or smaller
  const handleResizeDown = (event: React.PointerEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    resizeStart.current = { clientX: event.clientX, width };
    bringToFront(sticker.uid);
    onSelect();
  };

  const handleResizeMove = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (!resizeStart.current || layer.width === 0) {
      return;
    }
    const newWidth = Math.min(layer.width, Math.max(MIN_WIDTH, resizeStart.current.width + (event.clientX - resizeStart.current.clientX)));
    resizeSticker(sticker.uid, newWidth / layer.width);
  };

  const handleResizeUp = () => {
    resizeStart.current = null;
  };

  return (
    <div
      ref={ref}
      className={`star-sticker ${look.wobble ? 'star-sticker-wobble' : ''} ${isDragging ? 'star-sticker-dragging' : ''} ${selected ? 'star-sticker-selected' : ''}`}
      style={{ left, top, width, [('--tilt' as string)]: `${look.rotate ?? 0}deg` }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      <img src={urlFor(sticker.starId)} alt="Star sticker" draggable={false} />
      <button
        className="star-sticker-remove"
        title="Remove sticker"
        aria-label="Remove sticker"
        onPointerDown={event => event.stopPropagation()}
        onClick={() => removeSticker(sticker.uid)}
      >
        <svg width="8" height="8" viewBox="0 0 8 8" aria-hidden="true">
          <path d="M0.5 0.5 L7.5 7.5 M7.5 0.5 L0.5 7.5" stroke="#000" strokeWidth="1.6" fill="none" />
        </svg>
      </button>
      <button
        className="star-sticker-resize"
        title="Drag to resize"
        aria-label="Resize sticker"
        onPointerDown={handleResizeDown}
        onPointerMove={handleResizeMove}
        onPointerUp={handleResizeUp}
        onPointerCancel={handleResizeUp}
      >
        <svg width="8" height="8" viewBox="0 0 8 8" aria-hidden="true">
          <path d="M7 1 L1 7 M7 4 L4 7" stroke="#000" strokeWidth="1.2" fill="none" />
        </svg>
      </button>
    </div>
  );
}

// The stickers added from the Stickers section. A transparent layer covers the wardrobe window, so the
// stickers move with it and scale with its size.
export default function StarStickers() {
  const stickers = usePlacedStickers();
  const layerRef = useRef<HTMLDivElement>(null);
  const [layer, setLayer] = useState<LayerSize>({ width: 0, height: 0 });
  // the sticker that was last touched; on a touch screen only that one shows its x and resize handle
  const [selectedUid, setSelectedUid] = useState<string | null>(null);

  // tapping anywhere that is not a sticker un-selects it
  useEffect(() => {
    const handleOutside = (event: PointerEvent) => {
      if (!(event.target as Element | null)?.closest?.('.star-sticker')) {
        setSelectedUid(null);
      }
    };
    document.addEventListener('pointerdown', handleOutside);
    return () => document.removeEventListener('pointerdown', handleOutside);
  }, []);

  useEffect(() => {
    const element = layerRef.current;
    if (!element) {
      return;
    }
    const measure = () => setLayer({ width: element.offsetWidth, height: element.offsetHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={layerRef} className="star-sticker-layer">
      {layer.width > 0 && stickers.map(sticker => (
        <StarSticker key={sticker.uid} sticker={sticker} layerRef={layerRef} layer={layer} selected={selectedUid === sticker.uid} onSelect={() => setSelectedUid(sticker.uid)} />
      ))}
    </div>
  );
}
