import React, { useRef, useState } from 'react';
import { PlacedSticker, bringToFront, moveSticker, removeSticker, starLook, starOptions, usePlacedStickers } from './stickerStore';
import './StarStickers.css';

const urlFor = (starId: string) => starOptions.find(option => option.id === starId)?.url;

function StarSticker({ sticker }: { sticker: PlacedSticker }) {
  const dragOffset = useRef<{ x: number; y: number } | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const look = starLook[sticker.starId] ?? {};
  const [isDragging, setIsDragging] = useState(false);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    // the sticker is measured from the top left of the window it sits in
    const windowRect = ref.current?.offsetParent?.getBoundingClientRect();
    dragOffset.current = { x: event.clientX - (windowRect?.left ?? 0) - sticker.x, y: event.clientY - (windowRect?.top ?? 0) - sticker.y };
    bringToFront(sticker.uid);
    setIsDragging(true);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!dragOffset.current) {
      return;
    }
    const rect = ref.current?.getBoundingClientRect();
    const width = rect?.width ?? 90;
    const height = rect?.height ?? 90;
    // keep it on screen
    const windowRect = ref.current?.offsetParent?.getBoundingClientRect();
    const left = windowRect?.left ?? 0;
    const top = windowRect?.top ?? 0;
    const x = Math.min(Math.max(-left, event.clientX - left - dragOffset.current.x), Math.max(-left, window.innerWidth - left - width));
    const y = Math.min(Math.max(-top, event.clientY - top - dragOffset.current.y), Math.max(-top, window.innerHeight - top - height));
    moveSticker(sticker.uid, x, y);
  };

  const handlePointerUp = () => {
    dragOffset.current = null;
    setIsDragging(false);
  };

  return (
    <div
      ref={ref}
      className={`star-sticker ${look.wobble ? 'star-sticker-wobble' : ''} ${isDragging ? 'star-sticker-dragging' : ''}`}
      style={{ left: sticker.x, top: sticker.y, ['--sticker-scale' as string]: look.scale ?? 1, ['--tilt' as string]: `${look.rotate ?? 0}deg` }}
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
    </div>
  );
}

// The stickers added from the Stickers section. They sit inside the wardrobe window, so they move with it.
export default function StarStickers() {
  const stickers = usePlacedStickers();
  return (
    <>
      {stickers.map(sticker => <StarSticker key={sticker.uid} sticker={sticker} />)}
    </>
  );
}
