import React from 'react';

/**
 * FlashEra Official Brand Logo
 * Renders the Futuristic Golden Flash Emblem (default: /images/flash-emblem.png),
 * full 4K horizontal wordmark (/images/flashera-logo-4k.png via variant="wordmark"),
 * or bare emblem across both Light and Dark themes.
 *
 * @param {number} size - Outer container size (or height in px for variant="wordmark", default 32)
 * @param {number} iconSize - Inner icon size in pixels (optional, auto-calculated)
 * @param {boolean} withText - Whether to render "FlashEra" text alongside the logo
 * @param {string} textClassName - Additional classes for the text label
 * @param {string} className - Additional classes for the logo container
 * @param {object} style - Additional styles for the logo container
 * @param {'badge' | 'bare' | 'wordmark'} variant - 'badge' | 'bare' | 'wordmark'
 * @param {boolean} framed - Wrap wordmark in a seamless dark pill container (for light/themed surfaces)
 * @param {string} src - Image path (default: '/images/flash-emblem-clean.png')
 */
export default function FlashEraLogo({
  size = 32,
  iconSize,
  withText = false,
  textClassName = '',
  className = '',
  style = {},
  variant = 'badge',
  framed = false,
  src = '/images/flash-emblem-clean.png',
}) {
  const isEmblemPng = src.includes('flash-emblem') || src.includes('Futuristic Golden Flash Emblem');
  const isFlashSvg = src.includes('flash.svg');
  const badgeScale = src.includes('flash-emblem-clean') ? 0.78 : isEmblemPng ? 0.84 : isFlashSvg ? 0.62 : 0.68;
  const badgeHeightScale = src.includes('flash-emblem-clean') ? 0.78 : isEmblemPng ? 0.84 : isFlashSvg ? 0.82 : 0.68;
  const calculatedIconWidth = iconSize || (variant === 'badge' ? Math.round(size * badgeScale) : size);
  const calculatedIconHeight = iconSize || (variant === 'badge' ? Math.round(size * badgeHeightScale) : size);
  const borderRadius = Math.max(6, Math.round(size * 0.25));

  if (variant === 'wordmark') {
    const wordmarkSrc = (src === '/images/flash-emblem-clean.png' || src === '/images/flash-emblem.png')
      ? '/images/flashera-logo-4k-clean.png'
      : src;
    const imgNode = (
      <img
        src={wordmarkSrc}
        alt="FlashEra Logo"
        className={`flashera-logo-wordmark shrink-0 select-none ${framed ? '' : className}`}
        style={{
          height: size,
          width: 'auto',
          maxWidth: 'none',
          objectFit: 'contain',
          display: 'block',
          ...(framed ? {} : style),
        }}
      />
    );

    if (framed) {
      return (
        <div
          className={`flashera-logo-wordmark-frame inline-flex items-center justify-center shrink-0 ${className}`}
          style={{
            background: '#121212',
            borderRadius: 14,
            padding: '10px 20px',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            boxShadow: '0 4px 16px rgba(0, 0, 0, 0.16)',
            ...style,
          }}
        >
          {imgNode}
        </div>
      );
    }

    return imgNode;
  }

  const logoNode = variant === 'badge' ? (
    <div
      className={`flashera-logo-badge shrink-0 flex items-center justify-center transition-all ${className}`}
      style={{
        width: size,
        height: size,
        borderRadius,
        background: '#121212',
        border: '1px solid rgba(255, 255, 255, 0.12)',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.2)',
        ...style,
      }}
    >
      <img
        src={src}
        alt="FlashEra Logo"
        style={{
          width: calculatedIconWidth,
          height: calculatedIconHeight,
          objectFit: 'contain',
          display: 'block',
        }}
      />
    </div>
  ) : (
    <img
      src={src}
      alt="FlashEra Logo"
      className={`flashera-logo shrink-0 ${className}`}
      style={{
        width: size,
        height: size,
        objectFit: 'contain',
        display: 'block',
        ...style,
      }}
    />
  );

  if (!withText) {
    return logoNode;
  }

  return (
    <div className="flex items-center gap-2.5">
      {logoNode}
      <span
        className={`font-semibold tracking-tight text-[var(--color-text-primary)] ${textClassName}`}
        style={{ fontSize: Math.max(14, Math.round(size * 0.5)) }}
      >
        FlashEra
      </span>
    </div>
  );
}
