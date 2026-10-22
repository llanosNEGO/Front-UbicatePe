import React from 'react';
import {
  View,
  TouchableOpacity,
  StyleProp,
  ViewStyle,
} from 'react-native';
import tw from '../../theme/tailwind';

export type CardVariant = 'white' | 'dark' | 'tealSoft';

interface CardProps {
  children: React.ReactNode;
  variant?: CardVariant;
  style?: StyleProp<ViewStyle>;
  className?: string;
  onPress?: () => void;
}

export const Card: React.FC<CardProps> = ({
  children,
  variant = 'white',
  style,
  className = '',
  onPress,
}) => {
  const bgStyles: Record<CardVariant, string> = {
    white: 'bg-white',
    dark: 'bg-[#0E1B2C]',
    tealSoft: 'bg-[#D5F5F0]',
  };

  const cardStyle = [
    tw`rounded-[24px] p-4 ${bgStyles[variant]} ${className}`,
    style,
  ];

  if (onPress) {
    return (
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={onPress}
        style={cardStyle}
      >
        {children}
      </TouchableOpacity>
    );
  }

  return <View style={cardStyle}>{children}</View>;
};
