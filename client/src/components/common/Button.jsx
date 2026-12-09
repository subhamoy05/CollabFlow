import React, { useRef, useState, useEffect } from 'react';

const PRIMARY = 'workspace-action-primary';
const SECONDARY = 'workspace-action-secondary';

const VARIANTS = {
  primary: PRIMARY,
  brand: PRIMARY,
  gradient: PRIMARY,
  crimson: PRIMARY,
  secondary: SECONDARY,
  glass: SECONDARY,
  charcoal: SECONDARY,
  outline: SECONDARY,
  crimsonOutline: SECONDARY,
  ghost: 'workspace-action-ghost',
  danger: 'bg-rose-700 hover:bg-rose-800 text-white'
};

const SIZES = {
  xs: 'px-2.5 py-1 text-xs gap-1',
  sm: 'px-3 py-1.5 text-xs gap-1.5',
  md: 'px-4 py-2 text-sm gap-2',
  lg: 'px-5 py-2.5 text-base gap-2.5'
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  loading = false,
  disabled = false,
  icon: Icon,
  className = '',
  magnetic = false,
  onClick,
  ...props
}) {
  const btnRef = useRef(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [transition, setTransition] = useState('transform 0.2s ease-out');
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      setReducedMotion(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    }
  }, []);

  const handleMouseMove = (e) => {
    if (!magnetic || reducedMotion || !btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const dx = (e.clientX - centerX) * 0.28;
    const dy = (e.clientY - centerY) * 0.28;

    setTransition('transform 0.1s ease-out');
    setOffset({ x: dx, y: dy });
  };

  const handleMouseLeave = () => {
    if (!magnetic || reducedMotion) return;
    setTransition('transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)');
    setOffset({ x: 0, y: 0 });
  };

  const variantClass = VARIANTS[variant] || VARIANTS.primary;
  const sizeClass = SIZES[size] || SIZES.md;

  return (
    <button
      ref={btnRef}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={
        magnetic && !reducedMotion
          ? {
              transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
              transition
            }
          : undefined
      }
      className={`inline-flex items-center justify-center font-semibold rounded-lg transition-colors duration-150 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100 select-none ${variantClass} ${sizeClass} ${className}`}
      {...props}
    >
      {loading ? (
        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-current" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
        </svg>
      ) : Icon ? (
        <Icon className={`w-4 h-4 flex-shrink-0 transition-transform group-hover:scale-110 ${children ? 'mr-0.5' : ''}`} />
      ) : null}
      {children}
    </button>
  );
}
