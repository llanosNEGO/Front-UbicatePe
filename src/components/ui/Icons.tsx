import React from 'react';
import Svg, {
  Path,
  Circle,
  Rect,
  G,
  SvgProps,
} from 'react-native-svg';

export interface IconProps extends SvgProps {
  size?: number;
  color?: string;
}

export const CompassIcon: React.FC<IconProps> = ({ size = 24, color = 'currentColor', ...props }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...props}>
    <Circle cx={12} cy={12} r={9} />
    <Path d="M15.5 8.5l-2 5l-5 2l2 -5z" fill={color} fillOpacity={0.15} />
    <Path d="M15.5 8.5l-2 5l-5 2l2 -5z" />
  </Svg>
);

export const MailIcon: React.FC<IconProps> = ({ size = 20, color = 'currentColor', ...props }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...props}>
    <Rect x={3} y={5} width={18} height={14} rx={3} />
    <Path d="M3 7l9 6l9 -6" />
  </Svg>
);

export const LockIcon: React.FC<IconProps> = ({ size = 20, color = 'currentColor', ...props }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...props}>
    <Rect x={5} y={11} width={14} height={10} rx={2} />
    <Path d="M8 11v-4a4 4 0 0 1 8 0v4" />
  </Svg>
);

export const ArrowRightIcon: React.FC<IconProps> = ({ size = 18, color = 'currentColor', ...props }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...props}>
    <Path d="M5 12h14" />
    <Path d="M13 18l6 -6" />
    <Path d="M13 6l6 6" />
  </Svg>
);

export const ArrowLeftIcon: React.FC<IconProps> = ({ size = 20, color = 'currentColor', ...props }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...props}>
    <Path d="M19 12H5" />
    <Path d="M11 18l-6 -6" />
    <Path d="M11 6l-6 6" />
  </Svg>
);

export const ArrowUpIcon: React.FC<IconProps> = ({ size = 24, color = 'currentColor', ...props }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...props}>
    <Path d="M12 5v14" />
    <Path d="M18 11l-6 -6l-6 6" />
  </Svg>
);

export const TurnRightIcon: React.FC<IconProps> = ({ size = 28, color = 'currentColor', ...props }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" {...props}>
    <Path d="M6 19v-7a4 4 0 0 1 4 -4h8" />
    <Path d="M14 4l4 4l-4 4" />
  </Svg>
);

export const SignalIcon: React.FC<IconProps> = ({ size = 16, color = 'currentColor', ...props }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...props}>
    <Path d="M5 12.55a11 11 0 0 1 14.08 0" />
    <Path d="M8.5 16a6 6 0 0 1 7 0" />
    <Path d="M12 20h.01" />
  </Svg>
);

export const MapPinIcon: React.FC<IconProps> = ({ size = 20, color = 'currentColor', ...props }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...props}>
    <Circle cx={12} cy={11} r={3} />
    <Path d="M17.657 16.657l-4.243 4.243a2 2 0 0 1 -2.827 0l-4.244 -4.243a8 8 0 1 1 11.314 0" />
  </Svg>
);

export const BookmarkIcon: React.FC<IconProps> = ({ size = 20, color = 'currentColor', ...props }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...props}>
    <Path d="M9 4h6a2 2 0 0 1 2 2v14l-5 -3l-5 3v-14a2 2 0 0 1 2 -2" />
  </Svg>
);

export const SearchIcon: React.FC<IconProps> = ({ size = 20, color = 'currentColor', ...props }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...props}>
    <Circle cx={10} cy={10} r={7} />
    <Path d="M21 21l-6 -6" />
  </Svg>
);

export const NavigationIcon: React.FC<IconProps> = ({ size = 18, color = 'currentColor', ...props }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...props}>
    <Path d="M3 11l18 -8l-8 18l-2 -8l-8 -2" />
  </Svg>
);

export const MicIcon: React.FC<IconProps> = ({ size = 20, color = 'currentColor', ...props }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...props}>
    <Rect x={9} y={3} width={6} height={11} rx={3} />
    <Path d="M5 11a7 7 0 0 0 14 0" />
    <Path d="M12 18v3" />
  </Svg>
);

export const SendIcon: React.FC<IconProps> = ({ size = 20, color = 'currentColor', ...props }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...props}>
    <Path d="M10 14l11 -11" />
    <Path d="M21 3l-6.5 18a.55 .55 0 0 1 -1 0l-3.5 -7l-7 -3.5a.55 .55 0 0 1 0 -1l18 -6.5" />
  </Svg>
);

export const CheckIcon: React.FC<IconProps> = ({ size = 16, color = 'currentColor', ...props }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" {...props}>
    <Path d="M5 12l5 5l10 -10" />
  </Svg>
);

export const ChevronDownIcon: React.FC<IconProps> = ({ size = 20, color = 'currentColor', ...props }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...props}>
    <Path d="M6 9l6 6l6 -6" />
  </Svg>
);

export const HomeIcon: React.FC<IconProps> = ({ size = 20, color = 'currentColor', ...props }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...props}>
    <Path d="M5 12l-2 0l9 -9l9 9l-2 0" />
    <Path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-7" />
  </Svg>
);

export const MapIcon: React.FC<IconProps> = ({ size = 20, color = 'currentColor', ...props }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...props}>
    <Path d="M3 7l6 -3l6 3l6 -3v13l-6 3l-6 -3l-6 3v-13" />
    <Path d="M9 4v13" />
    <Path d="M15 7v13" />
  </Svg>
);

export const HistoryIcon: React.FC<IconProps> = ({ size = 20, color = 'currentColor', ...props }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...props}>
    <Circle cx={12} cy={12} r={9} />
    <Path d="M12 7v5l3 3" />
  </Svg>
);

export const UserIcon: React.FC<IconProps> = ({ size = 20, color = 'currentColor', ...props }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...props}>
    <Circle cx={12} cy={7} r={4} />
    <Path d="M6 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2" />
  </Svg>
);
