import React from 'react';
import { PULSE_LOGO_BASE64 } from '@/lib/logo';
import { cn } from '@/lib/utils';

/**
 * PulseLogo - renders the official Pulse brand logo
 * @param {string} size - 'xs' | 'sm' | 'md' | 'lg' | 'xl'
 * @param {string} className - additional CSS classes
 */
export default function PulseLogo({ size = 'sm', className }) {
  const sizes = {
    xs: 'w-5 h-5 rounded-md',
    sm: 'w-7 h-7 rounded-lg',
    md: 'w-10 h-10 rounded-xl',
    lg: 'w-12 h-12 rounded-2xl',
    xl: 'w-16 h-16 rounded-2xl',
  };

  return (
    <img
      src={PULSE_LOGO_BASE64}
      alt="Pulse"
      className={cn(sizes[size], 'object-cover flex-shrink-0', className)}
    />
  );
}
