import React from 'react';
import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  StyleProp,
  ViewStyle,
  TextStyle,
  View,
} from 'react-native';
import tw from '../../theme/tailwind';

export type ButtonVariant = 'dk' | 'tq' | 'sf' | 'tn';

interface ButtonProps {
  children?: React.ReactNode;
  title?: string;
  variant?: ButtonVariant;
  onPress?: () => void;
  disabled?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
  iconRight?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  className?: string;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  title,
  variant = 'dk',
  onPress,
  disabled = false,
  loading = false,
  icon,
  iconRight,
  style,
  textStyle,
  className = '',
}) => {
  // Configuración de estilo por variante Tailwind
  const variantContainerStyles: Record<ButtonVariant, string> = {
    dk: 'bg-[#0E1B2C]',
    tq: 'bg-[#1FC8B2]',
    sf: 'bg-[#E6ECF2]',
    tn: 'bg-[#D5F5F0]',
  };

  const variantTextStyles: Record<ButtonVariant, string> = {
    dk: 'text-white',
    tq: 'text-[#0E1B2C]',
    sf: 'text-[#0E1B2C]',
    tn: 'text-[#0B6E62]',
  };

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      disabled={disabled || loading}
      style={[
        tw`min-h-[48px] rounded-full px-5 flex-row items-center justify-center gap-2 ${variantContainerStyles[variant]} ${disabled ? 'opacity-50' : ''} ${className}`,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === 'dk' ? '#FFFFFF' : '#0E1B2C'}
        />
      ) : (
        <>
          {icon ? <View>{icon}</View> : null}
          {title ? (
            <Text
              style={[
                tw`text-[15px] font-medium text-center ${variantTextStyles[variant]}`,
                textStyle,
              ]}
            >
              {title}
            </Text>
          ) : (
            children
          )}
          {iconRight ? <View>{iconRight}</View> : null}
        </>
      )}
    </TouchableOpacity>
  );
};
