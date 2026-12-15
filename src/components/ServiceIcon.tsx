'use client';

import React from 'react';
import {
  Droplets,
  Wrench,
  LayoutGrid,
  Layers,
  ShieldCheck,
  Hammer,
  Package,
  Building2,
} from 'lucide-react';

export const SERVICE_ICON_OPTIONS = [
  { value: 'droplets', label: 'Waterproofing / Drops' },
  { value: 'wrench', label: 'Engineering / Wrench' },
  { value: 'grid', label: 'Finishing / Tiles' },
  { value: 'layers', label: 'Flooring / Layers' },
  { value: 'shield', label: 'Sealing / Shield' },
  { value: 'hammer', label: 'Repair / Hammer' },
  { value: 'building', label: 'Structure / Building' },
  { value: 'package', label: 'Chemicals / Package' },
] as const;

export function ServiceIcon({
  name,
  size = 20,
}: {
  name?: string;
  size?: number;
}) {
  switch (name) {
    case 'droplets':
      return <Droplets size={size} />;
    case 'wrench':
      return <Wrench size={size} />;
    case 'grid':
      return <LayoutGrid size={size} />;
    case 'layers':
      return <Layers size={size} />;
    case 'shield':
      return <ShieldCheck size={size} />;
    case 'hammer':
      return <Hammer size={size} />;
    case 'building':
      return <Building2 size={size} />;
    default:
      return <Package size={size} />;
  }
}
