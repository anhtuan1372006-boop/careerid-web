import React from 'react';
import { ASSETS } from '@/assets';

interface DecoProps {
  className?: string;
  style?: React.CSSProperties;
}

export const LeavesTopLeft: React.FC<DecoProps> = ({ className = '', style }) => (
  <img
    src={ASSETS.leavesTopLeft}
    alt=""
    aria-hidden="true"
    className={`pointer-events-none select-none ${className}`}
    style={style}
  />
);

export const RibbonSlogan: React.FC<DecoProps> = ({ className = '', style }) => (
  <img
    src={ASSETS.ribbonSlogan}
    alt=""
    aria-hidden="true"
    className={`pointer-events-none select-none ${className}`}
    style={style}
  />
);

export const CameraProp: React.FC<DecoProps & { variant?: 1 | 2 }> = ({
  className = '',
  style,
  variant = 1,
}) => (
  <img
    src={variant === 2 ? ASSETS.camera2 : ASSETS.camera}
    alt=""
    aria-hidden="true"
    className={`pointer-events-none select-none ${className}`}
    style={style}
  />
);

export const ToteBagProp: React.FC<DecoProps> = ({ className = '', style }) => (
  <img
    src={ASSETS.toteBag}
    alt=""
    aria-hidden="true"
    className={`pointer-events-none select-none ${className}`}
    style={style}
  />
);

export const MapFoldedProp: React.FC<DecoProps> = ({ className = '', style }) => (
  <img
    src={ASSETS.mapFolded}
    alt=""
    aria-hidden="true"
    className={`pointer-events-none select-none ${className}`}
    style={style}
  />
);

export const LeavesRightProp: React.FC<DecoProps> = ({ className = '', style }) => (
  <img
    src={ASSETS.leavesRight}
    alt=""
    aria-hidden="true"
    className={`pointer-events-none select-none ${className}`}
    style={style}
  />
);

export const PolaroidPostcardProp: React.FC<DecoProps> = ({ className = '', style }) => (
  <img
    src={ASSETS.polaroidPostcard}
    alt=""
    aria-hidden="true"
    className={`pointer-events-none select-none ${className}`}
    style={style}
  />
);

export const PostcardMapPinProp: React.FC<DecoProps> = ({ className = '', style }) => (
  <img
    src={ASSETS.postcardMapPin}
    alt=""
    aria-hidden="true"
    className={`pointer-events-none select-none ${className}`}
    style={style}
  />
);

export const BottomMapStripProp: React.FC<DecoProps> = ({ className = '', style }) => (
  <img
    src={ASSETS.bottomMapStrip}
    alt=""
    aria-hidden="true"
    className={`pointer-events-none select-none ${className}`}
    style={style}
  />
);

export const PenProp: React.FC<DecoProps> = ({ className = '', style }) => (
  <img
    src={ASSETS.pen}
    alt=""
    aria-hidden="true"
    className={`pointer-events-none select-none ${className}`}
    style={style}
  />
);

export const BooksRightProp: React.FC<DecoProps> = ({ className = '', style }) => (
  <img
    src={ASSETS.booksRight}
    alt=""
    aria-hidden="true"
    className={`pointer-events-none select-none ${className}`}
    style={style}
  />
);

export const CameraBottomLeftProp: React.FC<DecoProps> = ({ className = '', style }) => (
  <img
    src={ASSETS.cameraBottomLeft}
    alt=""
    aria-hidden="true"
    className={`pointer-events-none select-none ${className}`}
    style={style}
  />
);
