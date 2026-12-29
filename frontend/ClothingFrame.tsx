import React from 'react';
import { Frame } from '@react95/core';
import { Lock, ArrowLeft, ArrowRight } from "@react95/icons";
import './ClothingFrame.css';

interface ClothingFrameProps {
  frameClassName: string; // e.g. 'tops-frame', which controls the frame size
  rowClassName?: string; // optional extra class, used to place the row in the outfit grid
  imageSrc?: string; // when missing, an empty dashed slot with the alt text is shown
  alt: string;
  isLocked: boolean;
  onToggleLock: () => void;
  prevDisabled: boolean;
  nextDisabled: boolean;
  onPrev: () => void;
  onNext: () => void;
}

export default function ClothingFrame(props: ClothingFrameProps) {
  return (
    <div className={`clothing-element-frame ${props.rowClassName ?? ''}`}>
      <div className={props.frameClassName}>
        <Frame w="100%" h="100%" bgColor="$material" boxShadow="$out" padding="$4" className='clothing-card'>
          {props.imageSrc ? (
            <img
              className='clothing-image'
              src={props.imageSrc}
              alt={props.alt}
              onDoubleClick={props.onToggleLock}
            />
          ) : (
            <div className='empty-clothing-slot'>{props.alt}</div>
          )}
          {props.isLocked && <Lock variant="16x16_4" />}
          {/* clickable zones over the left and right sides of the image, showing just an arrow icon */}
          <button type="button" className='arrow-zone arrow-zone-left' disabled={props.prevDisabled} onClick={props.onPrev} aria-label={`Previous ${props.alt}`}><ArrowLeft variant="32x32_4" className='arrow-icon' /></button>
          <button type="button" className='arrow-zone arrow-zone-right' disabled={props.nextDisabled} onClick={props.onNext} aria-label={`Next ${props.alt}`}><ArrowRight variant="32x32_4" className='arrow-icon' /></button>
        </Frame>
      </div>
    </div>
  );
}
