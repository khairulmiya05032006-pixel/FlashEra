import React, { useState, useEffect, useRef, useCallback } from 'react';

const GLYPHS = '$#@%&*!?/\\(){}[]0123456789<>~^+=_-|;:';

/**
 * AsciiGlitchRipple
 * Implements a tactile, cyberpunk ASCII Glitch Ripple effect.
 * Statically renders clean, legible text by default.
 * Triggers a ripple wave of random ASCII glyphs STRICTLY when the user hovers.
 */
export default function AsciiGlitchRipple({
  text = 'FlashEra',
  className = '',
  glitchSpeed = 24,
  accentColor = '#FF3E00',
  autoPlay = false,
  autoInterval = 10000,
}) {
  const [displayText, setDisplayText] = useState(text);
  const [isGlitching, setIsGlitching] = useState(false);
  const frameRef = useRef(null);
  const intervalRef = useRef(null);

  // Sync if text prop updates
  useEffect(() => {
    setDisplayText(text);
  }, [text]);

  const triggerGlitch = useCallback((fromIndex = null) => {
    if (isGlitching) return;
    setIsGlitching(true);

    const originalChars = text.split('');
    const len = originalChars.length;
    const center = fromIndex !== null ? fromIndex : Math.floor(len / 2);
    
    // Calculate distance-based delays for ripple wave
    const charStates = originalChars.map((char, i) => {
      const dist = Math.abs(i - center);
      return {
        char,
        dist,
        maxSteps: 4 + Math.floor(dist * 0.7),
        currentStep: 0,
      };
    });

    let currentIteration = 0;
    const maxIterations = 20;

    const animate = () => {
      currentIteration++;
      let allDone = true;

      const newChars = charStates.map((state, i) => {
        if (state.char === ' ') return ' ';

        // Wave propagation delay
        if (currentIteration < state.dist * 0.6) {
          return state.char;
        }

        if (state.currentStep < state.maxSteps) {
          allDone = false;
          state.currentStep++;
          // Random ASCII glyph during glitch phase
          return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        }

        return state.char;
      });

      setDisplayText(newChars.join(''));

      if (!allDone && currentIteration < maxIterations) {
        frameRef.current = setTimeout(animate, glitchSpeed);
      } else {
        setDisplayText(text);
        setIsGlitching(false);
      }
    };

    animate();
  }, [text, glitchSpeed, isGlitching]);

  // Optional auto-play only when explicitly requested (defaults to false)
  useEffect(() => {
    if (!autoPlay) return;
    intervalRef.current = setInterval(() => {
      triggerGlitch();
    }, autoInterval);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [autoPlay, autoInterval, triggerGlitch]);

  // Clean up
  useEffect(() => {
    return () => {
      if (frameRef.current) clearTimeout(frameRef.current);
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const handleMouseMove = (e) => {
    if (isGlitching) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const ratio = Math.max(0, Math.min(1, x / rect.width));
    const charIndex = Math.floor(ratio * text.length);
    triggerGlitch(charIndex);
  };

  return (
    <span
      className={`inline-block cursor-pointer select-none transition-all duration-200 ${className}`}
      onMouseEnter={() => triggerGlitch()}
      onMouseMove={handleMouseMove}
      onClick={() => triggerGlitch()}
      style={{
        textShadow: isGlitching 
          ? `0 0 25px ${accentColor}CC, 0 0 50px ${accentColor}66` 
          : 'none',
      }}
      title="Hover to trigger ripple effect"
    >
      {displayText.split('').map((char, index) => {
        const isGlitchChar = isGlitching && char !== ' ' && char !== text[index];
        return (
          <span
            key={index}
            className={`transition-colors duration-75 inline-block ${
              isGlitchChar ? 'font-mono' : ''
            }`}
            style={{
              color: isGlitchChar ? accentColor : 'inherit',
              transform: isGlitchChar ? 'scale(1.08) translateY(-1px)' : 'none',
            }}
          >
            {char}
          </span>
        );
      })}
    </span>
  );
}
