// src/components/shared/LoadingScreen.tsx
import React from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';

interface Props {
  mensaje?: string;
}

export const LoadingScreen = ({ mensaje = 'Cargando...' }: Props) => {
  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="#007bff" />
      <Text style={styles.text}>{mensaje}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#121212', // Mismo fondo oscuro del Login
  },
  text: {
    color: '#aaa',
    marginTop: 15,
    fontSize: 16,
    fontWeight: '500',
  },
});