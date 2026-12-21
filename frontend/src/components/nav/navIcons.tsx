import type { ComponentType } from 'react';
import type { IconProps as PhosphorProps } from '@phosphor-icons/react/dist/lib/types';
import { CaretDown, Flask, List } from '@phosphor-icons/react/dist/ssr';

export { BookIcon, ChatIcon, CodeIcon, HomeIcon, RefreshIcon, TargetIcon, TrophyIcon, UserIcon } from '@/components/icons';

type Props = Omit<PhosphorProps, 'weight'> & { size?: number; weight?: PhosphorProps['weight'] };

function make(Glyph: ComponentType<PhosphorProps>) {
  const Icon = ({ size = 20, weight = 'regular', ...p }: Props) => (
    <Glyph weight={weight} size={size} aria-hidden="true" focusable="false" {...p} />
  );
  return Icon;
}

export const FlaskIcon = make(Flask);
export const CaretIcon = make(CaretDown);
export const MenuIcon = make(List);
