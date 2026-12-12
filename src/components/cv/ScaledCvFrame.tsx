import React, { useEffect, useRef, useState } from 'react';
import { CvRenderer, type CvRendererProps } from './CvRenderer';

export const A4_WIDTH = 794;
export const A4_HEIGHT = 1123;

interface ScaledCvFrameProps extends CvRendererProps {
  /** Base design width of the rendered CV surface (default A4 794px) */
  baseWidth?: number;
  /** Base design height of the rendered CV surface (default A4 1123px) */
  baseHeight?: number;
  /** Aspect ratio class or fixed height override */
  className?: string;
  /** Optional page index (0-based) for multi-page preview */
  pageIndex?: number;
  /** Callback reporting total measured pages */
  onPagesChange?: (pages: number) => void;
  /** Optional explicit scale multiplier */
  explicitWidth?: number;
}

export const ScaledCvFrame: React.FC<ScaledCvFrameProps> = ({
  baseWidth = A4_WIDTH,
  baseHeight = A4_HEIGHT,
  className = '',
  pageIndex = 0,
  onPagesChange,
  explicitWidth,
  ...rendererProps
}) => {
  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const [measuredWidth, setMeasuredWidth] = useState<number>(explicitWidth || 320);

  useEffect(() => {
    if (explicitWidth) {
      setMeasuredWidth(explicitWidth);
      return;
    }
    const el = outerRef.current;
    if (!el) return;
    const update = () => {
      if (el.clientWidth > 0) setMeasuredWidth(el.clientWidth);
    };
    update();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(update);
      ro.observe(el);
      return () => ro.disconnect();
    }
  }, [explicitWidth]);

  useEffect(() => {
    if (!onPagesChange || !innerRef.current) return;
    const h = innerRef.current.scrollHeight;
    const pages = Math.max(1, Math.ceil((h - 12) / baseHeight));
    onPagesChange(pages);
  }, [
    onPagesChange,
    baseHeight,
    rendererProps.data,
    rendererProps.templateId,
    rendererProps.displayStyle,
    rendererProps.colorTheme,
    rendererProps.fontPairing,
    rendererProps.density,
    rendererProps.showMonogram,
  ]);

  const scale = measuredWidth / baseWidth;
  const scaledHeight = Math.round(baseHeight * scale);

  return (
    <div
      ref={outerRef}
      className={`relative w-full overflow-hidden bg-white select-none ${className}`}
      style={{
        width: explicitWidth ? `${explicitWidth}px` : '100%',
        height: `${scaledHeight}px`,
      }}
    >
      <div
        ref={innerRef}
        style={{
          width: `${baseWidth}px`,
          minHeight: `${baseHeight}px`,
          transform: `translateY(${-pageIndex * baseHeight * scale}px) scale(${scale})`,
          transformOrigin: 'top left',
        }}
      >
        <CvRenderer {...rendererProps} />
      </div>
    </div>
  );
};
