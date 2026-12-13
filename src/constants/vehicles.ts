import type { ComponentProps } from 'react';
import type MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import type { VehicleType } from '@/types/traffic';

type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

export type VehicleOption = {
  key: VehicleType;
  label: string;
  shortLabel: string;
  icon: IconName;
};

export const VEHICLE_OPTIONS: VehicleOption[] = [
  { key: 'car', label: 'Xe ô tô', shortLabel: 'Ô tô', icon: 'car' },
  { key: 'motorbike', label: 'Xe máy', shortLabel: 'Xe máy', icon: 'motorbike' },
  { key: 'electricbike', label: 'Xe máy điện', shortLabel: 'Xe máy điện', icon: 'moped' },
];

export function vehicleLabel(type: VehicleType): string {
  return VEHICLE_OPTIONS.find((option) => option.key === type)?.label ?? 'Xe ô tô';
}
