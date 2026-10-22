import React from 'react';
import {
  TouchableOpacity,
  View,
  Text,
  StyleProp,
  ViewStyle,
  TextStyle,
} from 'react-native';
import tw from '../../theme/tailwind';

export type ChipVariant = 'default' | 'tn' | 'dk';

interface ChipProps {
  label?: string;
  children?: React.ReactNode;
  variant?: ChipVariant;
  icon?: React.ReactNode;
  onPress?: () => void;
  selected?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  className?: string;
}

export const Chip: React.FC<ChipProps> = ({
  label,
  children,
  variant = 'default',
  icon,
  onPress,
  selected = false,
  style,
  textStyle,
  className = '',
}) => {
  const activeVariant: ChipVariant = selected ? 'dk' : variant;

  const bgStyles: Record<ChipVariant, string> = {
    default: 'bg-[#E6ECF2]',
    tn: 'bg-[#D5F5F0]',
    dk: 'bg-[#0E1B2C]',
  };

  const textStyles: Record<ChipVariant, string> = {
    default: 'text-[#0E1B2C]',
    tn: 'text-[#0B6E62]',
    dk: 'text-white',
  };

  const content = (
    <>
      {icon ? <View style={tw`mr-1.5`}>{icon}</View> : null}
      {label ? (
        <Text
          style={[
            tw`text-[13px] font-medium ${textStyles[activeVariant]}`,
            textStyle,
          ]}
        >
          {label}
        </Text>
      ) : (
        children
      )}
    </>
  );

  const containerStyle = [
    tw`min-h-[36px] rounded-full px-3.5 py-1.5 flex-row items-center self-start justify-center ${bgStyles[activeVariant]} ${className}`,
    style,
  ];

  if (onPress) {
    return (
      <TouchableOpacity
        activeOpacity={0.75}
        onPress={onPress}
        style={containerStyle}
      >
        {content}
      </TouchableOpacity>
    );
  }

  return <View style={containerStyle}>{content}</View>;
};
