import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ViewStyle } from 'react-native';

interface BtnTouchProps {
  titulo: string;
  action: () => void;
  color?: string;
}

export const BtnTouch = ({ titulo, action, color = 'blue' }: BtnTouchProps) => {
  const colorMap: { [key: string]: string } = {
    gray: '#6b7280',
    blue: '#2563eb',
    red: '#dc2626',
    green: '#10b981',
  };

  const buttonColor = colorMap[color] || colorMap['blue'];

  return (
    <TouchableOpacity
      style={[styles.button, { backgroundColor: buttonColor }]}
      onPress={action}
    >
      <Text style={styles.text}>{titulo}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 6,
    marginVertical: 8,
    alignItems: 'center',
  },
  text: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
});
