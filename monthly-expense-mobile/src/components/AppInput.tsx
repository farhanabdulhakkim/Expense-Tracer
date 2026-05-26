import React, { memo } from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useColors, RADIUS } from '../constants/theme';

interface AppInputProps {
  label?: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  secureTextEntry?: boolean;
  keyboardType?: 'default' | 'numeric' | 'email-address' | 'phone-pad';
  icon?: keyof typeof Ionicons.glyphMap;
  error?: string;
  multiline?: boolean;
  numberOfLines?: number;
}

function AppInput({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry = false,
  keyboardType = 'default',
  icon,
  error,
  multiline = false,
  numberOfLines
}: AppInputProps) {
  const colors = useColors();

  return (
    <View style={styles.container}>
      {label && <Text style={[styles.label, { color: colors.text }]} allowFontScaling={false}>{label}</Text>}
      <View
        style={[
          styles.inputWrapper,
          { backgroundColor: colors.card, borderColor: error ? colors.danger : colors.border },
          multiline && { height: 100, alignItems: 'flex-start', paddingTop: 12 }
        ]}
      >
        {icon && (
          <Ionicons
            name={icon}
            size={20}
            color={colors.textSecondary}
            style={[styles.icon, multiline && { marginTop: 4 }]}
          />
        )}
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textSecondary}
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          multiline={multiline}
          numberOfLines={numberOfLines}
          style={[
            styles.input,
            { color: colors.text },
            multiline && { textAlignVertical: 'top' }
          ]}
          accessibilityLabel={label || placeholder}
        />
      </View>
      {error && <Text style={[styles.errorText, { color: colors.danger }]} allowFontScaling={false}>{error}</Text>}
    </View>
  );
}

export default memo(AppInput);

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
    width: '100%',
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 8,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADIUS.button,
    borderWidth: 1,
    paddingHorizontal: 16,
    height: 54,
  },
  icon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    height: '100%',
  },
  errorText: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 6,
    marginLeft: 4,
  },
});

