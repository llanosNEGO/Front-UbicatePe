import React from 'react';
import {
  View,
  TextInput,
  TextInputProps,
  StyleProp,
  ViewStyle,
} from 'react-native';
import tw from '../../theme/tailwind';

interface InputProps extends TextInputProps {
  icon?: React.ReactNode;
  rightAction?: React.ReactNode;
  containerStyle?: StyleProp<ViewStyle>;
  containerClassName?: string;
}

export const Input: React.FC<InputProps> = ({
  icon,
  rightAction,
  containerStyle,
  containerClassName = '',
  placeholderTextColor = '#566579',
  style,
  ...props
}) => {
  return (
    <View
      style={[
        tw`bg-white rounded-full min-h-[48px] px-4 flex-row items-center gap-2.5 ${containerClassName}`,
        containerStyle,
      ]}
    >
      {icon ? <View>{icon}</View> : null}
      <TextInput
        style={[
          tw`flex-1 min-w-0 text-[14px] text-[#0E1B2C] p-0`,
          style,
        ]}
        placeholderTextColor={placeholderTextColor}
        {...props}
      />
      {rightAction ? <View>{rightAction}</View> : null}
    </View>
  );
};
