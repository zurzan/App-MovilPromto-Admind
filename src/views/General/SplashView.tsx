
import React, { useEffect, useRef } from 'react';

import {
  View,
  Text,
  StyleSheet,
  Animated,
  ActivityIndicator,
  StatusBar,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';

const COLORS = {
  background: '#171C28',
  surface: '#222A39',
  primary: '#3478F6',
  text: '#FFFFFF',
  secondary: '#AAB3C5',
  muted: '#778399',
  border: '#343F52',
};

export const SplashView = ({ navigation }: any) => {
  const logoScale = useRef(new Animated.Value(0.65)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const contentOpacity = useRef(new Animated.Value(0)).current;
  const loadingOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let mounted = true;

    // =================================
    // ANIMACIÓN DE ENTRADA
    // =================================

    Animated.sequence([
      Animated.parallel([
        Animated.spring(logoScale, {
          toValue: 1,
          speed: 10,
          bounciness: 5,
          useNativeDriver: true,
        }),

        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
      ]),

      Animated.parallel([
        Animated.timing(contentOpacity, {
          toValue: 1,
          duration: 450,
          useNativeDriver: true,
        }),

        Animated.timing(loadingOpacity, {
          toValue: 1,
          duration: 450,
          useNativeDriver: true,
        }),
      ]),
    ]).start();

    // =================================
    // LIMPIEZA DE SESIÓN
    // =================================

    const limpiarYRedirigir = async () => {
      try {
        await AsyncStorage.multiRemove([
          '@promto_token',
          '@promto_cargo',
          '@promto_nombre',
          '@promto_trabajador_id',
        ]);

      } catch (err) {
        console.error('Error limpiando sesión:', err);

      } finally {
        if (mounted) {
          navigation.replace('Login');
        }
      }
    };

    limpiarYRedirigir();

    return () => {
      mounted = false;
      logoScale.stopAnimation();
      logoOpacity.stopAnimation();
      contentOpacity.stopAnimation();
      loadingOpacity.stopAnimation();
    };
  }, [navigation]);

  return (
    <View style={styles.container}>

      <StatusBar barStyle="light-content" />

      {/* ELEMENTOS DECORATIVOS */}

      <View style={styles.backgroundCircle} />
      <View style={styles.backgroundCircleSmall} />

      {/* CONTENIDO CENTRAL */}

      <View style={styles.content}>

        <Animated.View
          style={[
            styles.logoContainer,
            {
              opacity: logoOpacity,
              transform: [{ scale: logoScale }],
            },
          ]}
        >
          <View style={styles.logoInner}>
            <Text style={styles.logoLetter}>P</Text>
          </View>

          <View style={styles.logoIndicator} />
        </Animated.View>

        <Animated.View
          style={{
            opacity: contentOpacity,
            alignItems: 'center',
          }}
        >
          <Text style={styles.brandName}>
            PROMTO
            <Text style={styles.brandAccent}> ADMIN</Text>
          </Text>

          <Text style={styles.subtitle}>
            PLATAFORMA DE GESTIÓN ADMINISTRATIVA
          </Text>

          <View style={styles.separator} />

          <Text style={styles.description}>
            Gestionando operaciones de forma inteligente.
          </Text>
        </Animated.View>

        {/* CARGA */}

        <Animated.View
          style={[
            styles.loadingContainer,
            { opacity: loadingOpacity },
          ]}
        >
          <ActivityIndicator
            size="small"
            color={COLORS.primary}
          />

          <Text style={styles.loadingText}>
            Preparando aplicación...
          </Text>
        </Animated.View>

      </View>

      {/* FOOTER */}

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          PROMTO ADMINISTRACIÓN
        </Text>

        <Text style={styles.versionText}>
          Sistema de gestión · Versión administrativa
        </Text>
      </View>

    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },

  backgroundCircle: {
    position: 'absolute',
    width: 330,
    height: 330,
    borderRadius: 165,
    backgroundColor: '#1E2B43',
    opacity: 0.35,
    top: -170,
    right: -130,
  },

  backgroundCircleSmall: {
    position: 'absolute',
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: '#1E3765',
    opacity: 0.2,
    bottom: -130,
    left: -110,
  },

  content: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 25,
  },

  logoContainer: {
    width: 112,
    height: 112,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: '#40577D',
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 28,
    elevation: 12,
  },

  logoInner: {
    width: 78,
    height: 78,
    borderRadius: 23,
    backgroundColor: '#1E3765',
    alignItems: 'center',
    justifyContent: 'center',
  },

  logoLetter: {
    color: COLORS.primary,
    fontSize: 54,
    fontWeight: '900',
  },

  logoIndicator: {
    position: 'absolute',
    width: 14,
    height: 14,
    borderRadius: 10,
    backgroundColor: '#35C98A',
    right: 5,
    bottom: 5,
    borderWidth: 3,
    borderColor: COLORS.surface,
  },

  brandName: {
    color: COLORS.text,
    fontSize: 29,
    fontWeight: '900',
    letterSpacing: 2,
  },

  brandAccent: {
    color: COLORS.primary,
  },

  subtitle: {
    color: COLORS.secondary,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.5,
    marginTop: 12,
    textAlign: 'center',
  },

  separator: {
    width: 45,
    height: 3,
    backgroundColor: COLORS.primary,
    borderRadius: 5,
    marginTop: 24,
    marginBottom: 17,
  },

  description: {
    color: COLORS.muted,
    fontSize: 12,
    textAlign: 'center',
  },

  loadingContainer: {
    alignItems: 'center',
    marginTop: 55,
  },

  loadingText: {
    color: COLORS.secondary,
    fontSize: 12,
    marginTop: 12,
  },

  footer: {
    position: 'absolute',
    bottom: 35,
    alignItems: 'center',
  },

  footerText: {
    color: COLORS.secondary,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.5,
  },

  versionText: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 7,
  },
});
