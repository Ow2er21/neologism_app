import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { colors } from '../styles/colors';

export default function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  loading = false,
  style,
  textStyle
}) {
  const getButtonStyle = () => {
    const styles = [buttonStyles.button];

    if (variant === 'secondary') {
      styles.push(buttonStyles.buttonSecondary);
    } else if (variant === 'danger') {
      styles.push(buttonStyles.buttonDanger);
    }

    if (size === 'small') {
      styles.push(buttonStyles.buttonSmall);
    }

    if (disabled) {
      styles.push(buttonStyles.buttonDisabled);
    }

    if (style) {
      styles.push(style);
    }

    return styles;
  };

  const getTextStyle = () => {
    const styles = [buttonStyles.buttonText];

    if (variant === 'secondary') {
      styles.push(buttonStyles.buttonSecondaryText);
    }

    if (size === 'small') {
      styles.push(buttonStyles.buttonTextSmall);
    }

    if (textStyle) {
      styles.push(textStyle);
    }

    return styles;
  };

  return (
    <TouchableOpacity
      style={getButtonStyle()}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'secondary' ? colors.primary : '#ffffff'} />
      ) : (
        <Text style={getTextStyle()}>{title}</Text>
      )}
    </TouchableOpacity>
  );
}

const buttonStyles = StyleSheet.create({
  button: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },

  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },

  buttonSecondary: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.primary,
  },

  buttonSecondaryText: {
    color: colors.primary,
  },

  buttonDanger: {
    backgroundColor: colors.error,
  },

  buttonSmall: {
    padding: 8,
    paddingHorizontal: 12,
  },

  buttonTextSmall: {
    fontSize: 14,
  },

  buttonDisabled: {
    opacity: 0.5,
  },
});
