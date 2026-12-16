
import React, { useEffect, useRef, useState } from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Animated,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';

import { useLoginViewModel } from '../../viewmodels/useLoginViewModel';
import { LoadingScreen } from '../../components/shared/LoadingScreen';

const COLORS = {
  background: '#171C28',
  surface: '#222A39',
  surfaceLight: '#293448',
  primary: '#3478F6',
  primaryDark: '#245CC5',
  text: '#FFFFFF',
  secondary: '#AAB3C5',
  muted: '#778399',
  border: '#343F52',
  danger: '#FF6577',
  dangerBg: '#40252E',
};

export const LoginView = ({ navigation }: any) => {
  const {
    correo,
    setCorreo,
    password,
    setPassword,
    isLoading,
    error,
    iniciarSesion,
  } = useLoginViewModel(navigation);

  const [mostrarPassword, setMostrarPassword] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const logoScale = useRef(new Animated.Value(0.8)).current;

  // =================================
  // ANIMACIÓN DE ENTRADA
  // =================================

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 650,
        useNativeDriver: true,
      }),

      Animated.spring(slideAnim, {
        toValue: 0,
        speed: 11,
        bounciness: 3,
        useNativeDriver: true,
      }),

      Animated.spring(logoScale, {
        toValue: 1,
        speed: 10,
        bounciness: 5,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  // =================================
  // CARGANDO
  // =================================

  if (isLoading) {
    return (
      <LoadingScreen mensaje="Validando credenciales..." />
    );
  }

  // =================================
  // VISTA PRINCIPAL
  // =================================

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar barStyle="light-content" />

      <View style={styles.backgroundCircle} />
      <View style={styles.backgroundCircleSmall} />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >

        <Animated.View
          style={[
            styles.content,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >

          {/* LOGOTIPO */}

          <Animated.View
            style={[
              styles.logoContainer,
              {
                transform: [{ scale: logoScale }],
              },
            ]}
          >
            <View style={styles.logoInner}>
              <Text style={styles.logoLetter}>P</Text>
            </View>

            <View style={styles.logoIndicator} />
          </Animated.View>

          {/* ENCABEZADO */}

          <View style={styles.header}>
            <Text style={styles.brandName}>
              PROMTO
              <Text style={styles.brandAccent}> ADMIN</Text>
            </Text>

            <Text style={styles.title}>
              Bienvenido
            </Text>

            <Text style={styles.subtitle}>
              Accede a tu plataforma de administración.
            </Text>
          </View>

          {/* TARJETA DE LOGIN */}

          <View style={styles.loginCard}>

            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>
                Iniciar sesión
              </Text>

              <Text style={styles.cardSubtitle}>
                Introduce tus credenciales corporativas.
              </Text>
            </View>

            {/* ERROR */}

            {error ? (
              <View style={styles.errorContainer}>
                <View style={styles.errorIconContainer}>
                  <Text style={styles.errorIcon}>!</Text>
                </View>

                <Text style={styles.errorText}>
                  {error}
                </Text>
              </View>
            ) : null}

            {/* CORREO */}

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>
                CORREO CORPORATIVO
              </Text>

              <View style={styles.inputContainer}>
                <View style={styles.inputIconContainer}>
                  <Text style={styles.inputIcon}>@</Text>
                </View>

                <TextInput
                  style={styles.input}
                  placeholder="usuario@empresa.com"
                  placeholderTextColor={COLORS.muted}
                  value={correo}
                  onChangeText={setCorreo}
                  autoCapitalize="none"
                  autoCorrect={false}
                  keyboardType="email-address"
                  textContentType="emailAddress"
                  returnKeyType="next"
                />
              </View>
            </View>

            {/* CONTRASEÑA */}

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>
                CONTRASEÑA
              </Text>

              <View style={styles.inputContainer}>
                <View style={styles.inputIconContainer}>
                  <Text style={styles.inputIcon}>*</Text>
                </View>

                <TextInput
                  style={styles.input}
                  placeholder="Introduce tu contraseña"
                  placeholderTextColor={COLORS.muted}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!mostrarPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                  textContentType="password"
                  returnKeyType="go"
                  onSubmitEditing={iniciarSesion}
                />

                <TouchableOpacity
                  style={styles.passwordToggle}
                  onPress={() =>
                    setMostrarPassword(!mostrarPassword)
                  }
                  activeOpacity={0.7}
                >
                  <Text style={styles.passwordToggleText}>
                    {mostrarPassword ? 'Ocultar' : 'Ver'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* BOTÓN */}

            <TouchableOpacity
              style={styles.loginButton}
              onPress={iniciarSesion}
              activeOpacity={0.8}
            >
              <Text style={styles.loginButtonText}>
                Ingresar al sistema
              </Text>

              <Text style={styles.loginButtonArrow}>
                →
              </Text>
            </TouchableOpacity>

            {/* SEGURIDAD */}

            <View style={styles.securityContainer}>
              <View style={styles.securityIndicator} />

              <Text style={styles.securityText}>
                Acceso exclusivo para trabajadores autorizados.
              </Text>
            </View>

          </View>

          {/* FOOTER */}

          <View style={styles.footer}>
            <Text style={styles.footerTitle}>
              PROMTO ADMINISTRACIÓN
            </Text>

            <Text style={styles.footerSubtitle}>
              Plataforma de gestión empresarial
            </Text>
          </View>

        </Animated.View>

      </ScrollView>
    </KeyboardAvoidingView>
  );
};

// =====================================
// ESTILOS
// =====================================

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 22,
    paddingVertical: 35,
  },

  content: {
    width: '100%',
    maxWidth: 460,
    alignSelf: 'center',
  },

  // FONDO

  backgroundCircle: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: '#1E2B43',
    opacity: 0.35,
    top: -150,
    right: -130,
  },

  backgroundCircleSmall: {
    position: 'absolute',
    width: 230,
    height: 230,
    borderRadius: 115,
    backgroundColor: '#1E3765',
    opacity: 0.18,
    bottom: -110,
    left: -100,
  },

  // LOGOTIPO

  logoContainer: {
    width: 85,
    height: 85,
    backgroundColor: COLORS.surface,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#40577D',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 22,
    elevation: 8,
  },

  logoInner: {
    width: 62,
    height: 62,
    borderRadius: 18,
    backgroundColor: '#1E3765',
    justifyContent: 'center',
    alignItems: 'center',
  },

  logoLetter: {
    color: COLORS.primary,
    fontSize: 43,
    fontWeight: '900',
  },

  logoIndicator: {
    position: 'absolute',
    width: 12,
    height: 12,
    borderRadius: 8,
    backgroundColor: '#35C98A',
    right: 3,
    bottom: 3,
    borderWidth: 2,
    borderColor: COLORS.surface,
  },

  // ENCABEZADO

  header: {
    alignItems: 'center',
    marginBottom: 27,
  },

  brandName: {
    color: COLORS.text,
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: 2,
  },

  brandAccent: {
    color: COLORS.primary,
  },

  title: {
    color: COLORS.text,
    fontSize: 27,
    fontWeight: '900',
    marginTop: 21,
  },

  subtitle: {
    color: COLORS.secondary,
    fontSize: 12,
    marginTop: 8,
    textAlign: 'center',
  },

  // TARJETA

  loginCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 19,
    padding: 21,
    borderWidth: 1,
    borderColor: COLORS.border,
    elevation: 5,
  },

  cardHeader: {
    marginBottom: 25,
  },

  cardTitle: {
    color: COLORS.text,
    fontSize: 19,
    fontWeight: '800',
  },

  cardSubtitle: {
    color: COLORS.secondary,
    fontSize: 11,
    marginTop: 7,
    lineHeight: 17,
  },

  // ERRORES

  errorContainer: {
    backgroundColor: COLORS.dangerBg,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#773B49',
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 19,
  },

  errorIconContainer: {
    width: 23,
    height: 23,
    borderRadius: 12,
    backgroundColor: '#693340',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 9,
  },

  errorIcon: {
    color: COLORS.danger,
    fontSize: 15,
    fontWeight: '900',
  },

  errorText: {
    flex: 1,
    color: COLORS.danger,
    fontSize: 12,
    lineHeight: 18,
  },

  // INPUTS

  inputGroup: {
    marginBottom: 19,
  },

  inputLabel: {
    color: COLORS.secondary,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1,
    marginBottom: 9,
  },

  inputContainer: {
    height: 55,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 11,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 11,
  },

  inputIconContainer: {
    width: 32,
    height: 32,
    backgroundColor: COLORS.surfaceLight,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 9,
  },

  inputIcon: {
    color: COLORS.primary,
    fontSize: 17,
    fontWeight: '900',
  },

  input: {
    flex: 1,
    color: COLORS.text,
    fontSize: 13,
    height: '100%',
    paddingVertical: 0,
  },

  passwordToggle: {
    paddingHorizontal: 7,
    paddingVertical: 10,
  },

  passwordToggleText: {
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: '800',
  },

  // BOTÓN

  loginButton: {
    height: 55,
    backgroundColor: COLORS.primary,
    borderRadius: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 9,
    elevation: 4,
  },

  loginButtonText: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '900',
  },

  loginButtonArrow: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: 'bold',
    marginLeft: 12,
  },

  // SEGURIDAD

  securityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 21,
  },

  securityIndicator: {
    width: 7,
    height: 7,
    borderRadius: 5,
    backgroundColor: '#35C98A',
    marginRight: 8,
  },

  securityText: {
    color: COLORS.muted,
    fontSize: 10,
    textAlign: 'center',
    flexShrink: 1,
  },

  // FOOTER

  footer: {
    alignItems: 'center',
    marginTop: 28,
  },

  footerTitle: {
    color: COLORS.secondary,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.5,
  },

  footerSubtitle: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 6,
  },

});
