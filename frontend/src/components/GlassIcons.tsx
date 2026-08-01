import React from 'react';
import './GlassIcons.css';

export interface GlassIconsItem {
  icon: React.ReactElement;
  color: string;
  label: string;
  customClass?: string;
  onClick?: () => void;
  isActive?: boolean;
}

export interface GlassIconsProps {
  items: GlassIconsItem[];
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  showLabels?: boolean;
}

const gradientMapping: Record<string, string> = {
  blue: 'linear-gradient(hsl(223, 90%, 50%), hsl(208, 90%, 50%))',
  purple: 'linear-gradient(hsl(283, 90%, 50%), hsl(268, 90%, 50%))',
  red: 'linear-gradient(hsl(3, 90%, 50%), hsl(348, 90%, 50%))',
  indigo: 'linear-gradient(hsl(253, 90%, 50%), hsl(238, 90%, 50%))',
  orange: 'linear-gradient(hsl(43, 90%, 50%), hsl(28, 90%, 50%))',
  green: 'linear-gradient(hsl(123, 90%, 40%), hsl(108, 90%, 40%))',
  emerald: 'linear-gradient(hsl(160, 90%, 40%), hsl(145, 90%, 40%))',
  amber: 'linear-gradient(hsl(38, 90%, 50%), hsl(25, 90%, 50%))'
};

export const GlassIcons: React.FC<GlassIconsProps> = ({
  items,
  className = '',
  size = 'md',
  showLabels = true,
}) => {
  const getBackgroundStyle = (color: string) => {
    if (gradientMapping[color]) {
      return { background: gradientMapping[color] };
    }
    return { background: color };
  };

  const sizeClass = size === 'lg' ? 'icon-btn--lg' : size === 'sm' ? 'icon-btn--sm' : '';

  return (
    <div className={`icon-btns ${className}`}>
      {items.map((item, index) => (
        <button
          key={index}
          className={`icon-btn ${sizeClass} ${item.isActive ? 'icon-btn--active' : ''} ${item.customClass || ''}`}
          aria-label={item.label}
          type="button"
          onClick={item.onClick}
        >
          <span className="icon-btn__back" style={getBackgroundStyle(item.color)} />
          <span className="icon-btn__front">
            <span className="icon-btn__icon" aria-hidden="true">
              {item.icon}
            </span>
          </span>
          {showLabels && <span className="icon-btn__label">{item.label}</span>}
        </button>
      ))}
    </div>
  );
};

export interface GlassIconProps {
  icon: React.ReactElement;
  color: string;
  className?: string;
  isActive?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const GlassIcon: React.FC<GlassIconProps> = ({
  icon,
  color,
  className = '',
  isActive = false,
  size = 'sm',
}) => {
  const getBackgroundStyle = (c: string) => {
    if (gradientMapping[c]) {
      return { background: gradientMapping[c] };
    }
    return { background: c };
  };

  const sizeClass = size === 'lg' ? 'icon-btn--lg' : size === 'sm' ? 'icon-btn--sm' : '';

  return (
    <span className={`icon-btn ${sizeClass} ${isActive ? 'icon-btn--active' : ''} ${className}`}>
      <span className="icon-btn__back" style={getBackgroundStyle(color)} />
      <span className="icon-btn__front">
        <span className="icon-btn__icon" aria-hidden="true">
          {icon}
        </span>
      </span>
    </span>
  );
};

export default GlassIcons;
