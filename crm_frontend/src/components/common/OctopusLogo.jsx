import React from 'react';
import './OctopusLogo.css';

// Master brand logos
import octopusLightLogo from '../../assets/octopus_suites_light.png';
import octopusIcon from '../../assets/octopus_3d_avatar_no_pupils.png';

/**
 * OctopusLogo - Clean, Authentic Octopus Suites Brand Logo
 */
export default function OctopusLogo({
  variant = 'full',
  theme = 'light',
  size = 'md',
  className = '',
  onClick
}) {
  const logoSrc = variant === 'icon-only'
    ? octopusIcon
    : octopusLightLogo;

  let maxWidth = '160px';
  if (variant === 'icon-only') {
    maxWidth = size === 'sm' ? '38px' : (size === 'md' ? '48px' : '68px');
  } else {
    if (size === 'sm') maxWidth = '155px';
    else if (size === 'md') maxWidth = '200px';
    else if (size === 'lg') maxWidth = '260px';
    else if (size === 'xl') maxWidth = '330px';
  }

  return (
    <div
      className={`octopus-logo-container size-${size} variant-${variant} theme-${theme} ${className}`}
      onClick={onClick}
      style={{
        cursor: onClick ? 'pointer' : 'default',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        maxWidth: maxWidth
      }}
    >
      <img
        src={logoSrc}
        alt="OCTOPUS SUITES"
        className="octopus-exact-brand-img"
        style={{
          width: '100%',
          height: 'auto',
          objectFit: 'contain',
          display: 'block',
          userSelect: 'none',
          pointerEvents: 'none'
        }}
      />
    </div>
  );
}

export { OctopusLogo };
