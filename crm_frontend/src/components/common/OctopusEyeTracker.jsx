import React, { useEffect, useRef } from 'react';
import './OctopusLogo.css';

// 3D Mascot Assets
import octopus3DAvatarNoPupils from '../../assets/octopus_3d_avatar_no_pupils.png';
import octopus3DPupilLeft from '../../assets/octopus_3d_pupil_left.png';
import octopus3DPupilRight from '../../assets/octopus_3d_pupil_right.png';
import octopusLightBase from '../../assets/octopus_suites_light.png';

/**
 * OctopusEyeTracker - 3D Mascot & Brand Interactive Eye Tracking Component
 */
export default function OctopusEyeTracker({
  variant = 'icon-only',
  theme = 'light',
  size = 'md',
  maxWidth: customMaxWidth,
  className = '',
  onClick
}) {
  const containerRef = useRef(null);
  const leftPupilRef = useRef(null);
  const rightPupilRef = useRef(null);

  const animFrameRef = useRef(null);
  const targetLeftRef = useRef({ x: 0, y: 0 });
  const currentLeftRef = useRef({ x: 0, y: 0 });
  const targetRightRef = useRef({ x: 0, y: 0 });
  const currentRightRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    // Accessibility check
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    // Mobile / Touch check
    const isTouchOnly = window.matchMedia('(pointer: coarse) and (hover: none)').matches;
    if (isTouchOnly) return;

    const isIcon = variant === 'icon-only';
    const maxOffset = isIcon
      ? (size === 'sm' ? 2.6 : (size === 'md' ? 5.0 : (size === 'lg' ? 7.0 : 8.5)))
      : (size === 'sm' ? 2.0 : (size === 'md' ? 2.8 : (size === 'lg' ? 3.5 : 4.2)));

    const handlePointerMove = (e) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();

      let lEyeRatioX, lEyeRatioY, rEyeRatioX, rEyeRatioY;

      if (isIcon) {
        // 3D Mascot eye centers
        lEyeRatioX = 0.3280;
        lEyeRatioY = 0.4021;
        rEyeRatioX = 0.6600;
        rEyeRatioY = 0.4021;
      } else {
        const isDark = theme === 'dark';
        lEyeRatioX = 0.7175;
        lEyeRatioY = isDark ? 0.5000 : 0.4503;
        rEyeRatioX = 0.8010;
        rEyeRatioY = isDark ? 0.5179 : 0.4641;
      }

      const leftEyeScreenX = rect.left + rect.width * lEyeRatioX;
      const leftEyeScreenY = rect.top + rect.height * lEyeRatioY;

      const rightEyeScreenX = rect.left + rect.width * rEyeRatioX;
      const rightEyeScreenY = rect.top + rect.height * rEyeRatioY;

      // Left Eye Vector
      const dxL = e.clientX - leftEyeScreenX;
      const dyL = e.clientY - leftEyeScreenY;
      const distL = Math.hypot(dxL, dyL);
      if (distL > 0) {
        const factorL = Math.min(distL / 240, 1.0);
        targetLeftRef.current = {
          x: (dxL / distL) * maxOffset * factorL,
          y: (dyL / distL) * maxOffset * factorL
        };
      }

      // Right Eye Vector
      const dxR = e.clientX - rightEyeScreenX;
      const dyR = e.clientY - rightEyeScreenY;
      const distR = Math.hypot(dxR, dyR);
      if (distR > 0) {
        const factorR = Math.min(distR / 240, 1.0);
        targetRightRef.current = {
          x: (dxR / distR) * maxOffset * factorR,
          y: (dyR / distR) * maxOffset * factorR
        };
      }
    };

    const handleMouseLeave = () => {
      targetLeftRef.current = { x: 0, y: 0 };
      targetRightRef.current = { x: 0, y: 0 };
    };

    const lerp = (start, end, factor) => start + (end - start) * factor;

    const animate = () => {
      currentLeftRef.current.x = lerp(currentLeftRef.current.x, targetLeftRef.current.x, 0.16);
      currentLeftRef.current.y = lerp(currentLeftRef.current.y, targetLeftRef.current.y, 0.16);

      currentRightRef.current.x = lerp(currentRightRef.current.x, targetRightRef.current.x, 0.16);
      currentRightRef.current.y = lerp(currentRightRef.current.y, targetRightRef.current.y, 0.16);

      if (leftPupilRef.current) {
        leftPupilRef.current.style.transform = `translate3d(${currentLeftRef.current.x.toFixed(2)}px, ${currentLeftRef.current.y.toFixed(2)}px, 0)`;
      }

      if (rightPupilRef.current) {
        rightPupilRef.current.style.transform = `translate3d(${currentRightRef.current.x.toFixed(2)}px, ${currentRightRef.current.y.toFixed(2)}px, 0)`;
      }

      animFrameRef.current = requestAnimationFrame(animate);
    };

    window.addEventListener('mousemove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave, { passive: true });
    animFrameRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('mousemove', handlePointerMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, [variant, theme, size]);

  const isIcon = variant === 'icon-only';

  const baseSrc = isIcon
    ? octopus3DAvatarNoPupils
    : octopusLightBase;

  let resolvedMaxWidth = customMaxWidth || '160px';
  if (!customMaxWidth) {
    if (isIcon) {
      if (size === 'sm') resolvedMaxWidth = '38px';
      else if (size === 'md') resolvedMaxWidth = '64px';
      else if (size === 'lg') resolvedMaxWidth = '96px';
      else if (size === 'xl') resolvedMaxWidth = '140px';
    } else {
      if (size === 'sm') resolvedMaxWidth = '155px';
      else if (size === 'md') resolvedMaxWidth = '200px';
      else if (size === 'lg') resolvedMaxWidth = '260px';
      else if (size === 'xl') resolvedMaxWidth = '330px';
    }
  }

  const isDark = theme === 'dark';

  return (
    <div
      ref={containerRef}
      className={`octopus-tracker-wrapper size-${size} variant-${variant} theme-${theme} ${className}`}
      onClick={onClick}
      style={{
        cursor: onClick ? 'pointer' : 'default',
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: customMaxWidth || '100%',
        maxWidth: resolvedMaxWidth,
        flexShrink: 0,
        overflow: 'visible'
      }}
    >
      {/* 3D Mascot / Banner Base with White Eye Sockets */}
      <img
        src={baseSrc}
        alt="Octopus Suites"
        className="octopus-exact-brand-img"
        style={{
          width: '100%',
          height: 'auto',
          objectFit: 'contain',
          display: 'block',
          position: 'relative',
          zIndex: 1,
          userSelect: 'none',
          pointerEvents: 'none'
        }}
      />

      {/* Pupil Layer */}
      <div
        className="octopus-pupil-layer"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 2,
          pointerEvents: 'none'
        }}
      >
        {isIcon ? (
          <>
            {/* 3D Left Pupil Socket */}
            <div
              style={{
                position: 'absolute',
                left: '23.77%',
                top: '30.12%',
                width: '18.06%',
                height: '20.18%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'visible'
              }}
            >
              <img
                ref={leftPupilRef}
                src={octopus3DPupilLeft}
                alt=""
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  display: 'block',
                  willChange: 'transform'
                }}
              />
            </div>

            {/* 3D Right Pupil Socket */}
            <div
              style={{
                position: 'absolute',
                left: '56.97%',
                top: '30.12%',
                width: '18.06%',
                height: '20.18%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'visible'
              }}
            >
              <img
                ref={rightPupilRef}
                src={octopus3DPupilRight}
                alt=""
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  display: 'block',
                  willChange: 'transform'
                }}
              />
            </div>
          </>
        ) : (
          <>
            {/* Left Eye Boundary for Banner */}
            <div
              className="octopus-eye-boundary"
              style={{
                position: 'absolute',
                ...(isDark
                  ? { left: '70.33%', top: '40.00%', width: '2.85%', height: '20.00%' }
                  : { left: '70.33%', top: '30.39%', width: '2.85%', height: '29.28%' }),
                borderRadius: '50% / 55%',
                transform: 'rotate(-10deg)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <img
                ref={leftPupilRef}
                src={octopus3DPupilLeft}
                alt=""
                style={{
                  width: '65%',
                  height: 'auto',
                  objectFit: 'contain',
                  display: 'block',
                  willChange: 'transform'
                }}
              />
            </div>

            {/* Right Eye Boundary for Banner */}
            <div
              className="octopus-eye-boundary"
              style={{
                position: 'absolute',
                ...(isDark
                  ? { left: '77.54%', top: '41.07%', width: '5.12%', height: '21.43%' }
                  : { left: '77.54%', top: '30.94%', width: '5.12%', height: '30.94%' }),
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <img
                ref={rightPupilRef}
                src={octopus3DPupilRight}
                alt=""
                style={{
                  width: '52%',
                  height: 'auto',
                  objectFit: 'contain',
                  display: 'block',
                  willChange: 'transform'
                }}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
