
import React, { useEffect, useRef } from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Switch,
  Alert,
  Animated,
} from 'react-native';

import { useFormularioVerificacionViewModel } from '../../viewmodels/useFormularioVerificacionViewModel';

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
  success: '#35C98A',
  successBg: '#173D32',
  danger: '#FF6577',
  dangerBg: '#40252E',
};

export const FormularioVerificacionView = ({ route, navigation }: any) => {
  const { idNegocio, idVisita, idRuta } = route.params;

  const {
    fotos,
    tomarFoto,
    observaciones,
    setObservaciones,
    motivoRechazo,
    setMotivoRechazo,
    formulario,
    setFormulario,
    isLoading,
    finalizar,
  } = useFormularioVerificacionViewModel(
    idNegocio,
    idVisita,
    idRuta,
    navigation
  );

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(25)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        speed: 12,
        bounciness: 3,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const toggleSwitch = (campo: keyof typeof formulario) => {
    setFormulario({
      ...formulario,
      [campo]: !formulario[campo],
    });
  };

  const rechazarVerificacion = () => {
    if (!motivoRechazo.trim()) {
      Alert.alert(
        'Motivo requerido',
        'Debes escribir el motivo del rechazo antes de continuar.'
      );
      return;
    }

    finalizar(false);
  };

  const aprobarVerificacion = () => {
    finalizar(true);
  };

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.scrollContent}
      >
        <Animated.View
          style={{
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          }}
        >

          {/* ENCABEZADO */}

          <View style={styles.header}>
            <View style={styles.headerIcon}>
              <Text style={styles.headerIconText}>✓</Text>
            </View>

            <View style={styles.headerInfo}>
              <Text style={styles.headerLabel}>
                CONTROL ADMINISTRATIVO
              </Text>

              <Text style={styles.headerTitle}>
                Verificación del negocio
              </Text>

              <Text style={styles.headerSubtitle}>
                Completa la inspección y registra las evidencias.
              </Text>
            </View>
          </View>

          {/* CHECKLIST */}

          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>
                Checklist de verificación
              </Text>

              <Text style={styles.sectionDescription}>
                Confirma cada uno de los criterios de inspección.
              </Text>
            </View>
          </View>

          <View style={styles.checkCard}>

            <CheckRow
              number="01"
              label="¿El local existe físicamente?"
              description="Comprueba que el establecimiento esté presente."
              value={formulario.localExiste}
              onChange={() => toggleSwitch('localExiste')}
            />

            <View style={styles.divider} />

            <CheckRow
              number="02"
              label="¿La dirección coincide con la app?"
              description="Verifica la ubicación registrada."
              value={formulario.direccionCoincide}
              onChange={() => toggleSwitch('direccionCoincide')}
            />

            <View style={styles.divider} />

            <CheckRow
              number="03"
              label="¿Los documentos KYC son válidos?"
              description="Revisa la documentación presentada."
              value={formulario.documentosOk}
              onChange={() => toggleSwitch('documentosOk')}
            />

            <View style={styles.divider} />

            <CheckRow
              number="04"
              label="¿El dueño o encargado está presente?"
              description="Confirma la presencia del responsable."
              value={formulario.duenoPresente}
              onChange={() => toggleSwitch('duenoPresente')}
            />

            <View style={styles.divider} />

            <CheckRow
              number="05"
              label="¿Cumple condiciones mínimas de higiene y seguridad?"
              description="Evalúa las condiciones del establecimiento."
              value={formulario.condicionesOk}
              onChange={() => toggleSwitch('condicionesOk')}
            />

          </View>

          {/* EVIDENCIAS */}

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View>
                <Text style={styles.sectionTitle}>
                  Evidencias fotográficas
                </Text>

                <Text style={styles.sectionDescription}>
                  Registra imágenes como respaldo de la inspección.
                </Text>
              </View>

              <View style={styles.photoCounter}>
                <Text style={styles.photoCounterText}>
                  {fotos.length}
                </Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.photoButton}
              activeOpacity={0.8}
              onPress={tomarFoto}
              disabled={isLoading}
            >
              <View style={styles.photoIconContainer}>
                <Text style={styles.photoIcon}>+</Text>
              </View>

              <View style={styles.photoButtonInfo}>
                <Text style={styles.photoButtonTitle}>
                  Tomar fotografía
                </Text>

                <Text style={styles.photoButtonSubtitle}>
                  Capturar evidencia del establecimiento
                </Text>
              </View>

              <Text style={styles.photoArrow}>›</Text>
            </TouchableOpacity>

            <View style={styles.photoStatus}>
              <View
                style={[
                  styles.photoStatusDot,
                  {
                    backgroundColor:
                      fotos.length > 0
                        ? COLORS.success
                        : COLORS.muted,
                  },
                ]}
              />

              <Text style={styles.photoStatusText}>
                {fotos.length > 0
                  ? `${fotos.length} fotografía(s) registrada(s)`
                  : 'Todavía no se han registrado fotografías'}
              </Text>
            </View>
          </View>

          {/* OBSERVACIONES */}

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Observaciones
            </Text>

            <Text style={styles.sectionDescription}>
              Registra detalles relevantes de la visita.
            </Text>

            <TextInput
              style={[styles.input, styles.multilineInput]}
              placeholder="Escribe comentarios generales aquí..."
              placeholderTextColor={COLORS.muted}
              value={observaciones}
              onChangeText={setObservaciones}
              multiline
              textAlignVertical="top"
              editable={!isLoading}
            />
          </View>

          {/* MOTIVO DE RECHAZO */}

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Motivo de rechazo
            </Text>

            <Text style={styles.sectionDescription}>
              Campo obligatorio cuando se rechaza la verificación.
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Ej. Local cerrado, dirección incorrecta..."
              placeholderTextColor={COLORS.muted}
              value={motivoRechazo}
              onChangeText={setMotivoRechazo}
              editable={!isLoading}
            />

            <View style={styles.warningNote}>
              <Text style={styles.warningText}>
                Importante: si rechazas el negocio, debes especificar el motivo.
              </Text>
            </View>
          </View>

          {/* ACCIONES */}

          <View style={styles.actionSection}>
            <Text style={styles.sectionTitle}>
              Resultado de la inspección
            </Text>

            <Text style={styles.sectionDescription}>
              Selecciona el resultado correspondiente a esta visita.
            </Text>

            <View style={styles.actions}>

              <TouchableOpacity
                style={[
                  styles.btnReject,
                  isLoading && styles.disabledButton,
                ]}
                onPress={rechazarVerificacion}
                disabled={isLoading}
                activeOpacity={0.8}
              >
                {isLoading ? (
                  <ActivityIndicator color={COLORS.danger} />
                ) : (
                  <>
                    <Text style={styles.rejectIcon}>×</Text>

                    <Text style={styles.rejectText}>
                      Rechazar
                    </Text>
                  </>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.btnApprove,
                  isLoading && styles.disabledButton,
                ]}
                onPress={aprobarVerificacion}
                disabled={isLoading}
                activeOpacity={0.8}
              >
                {isLoading ? (
                  <ActivityIndicator color={COLORS.text} />
                ) : (
                  <>
                    <Text style={styles.approveIcon}>✓</Text>

                    <Text style={styles.approveText}>
                      Aprobar
                    </Text>
                  </>
                )}
              </TouchableOpacity>

            </View>

            {isLoading && (
              <View style={styles.processingContainer}>
                <ActivityIndicator
                  size="small"
                  color={COLORS.primary}
                />

                <Text style={styles.processingText}>
                  Procesando verificación...
                </Text>
              </View>
            )}
          </View>

          {/* FOOTER */}

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              Sistema de Administración · Verificación KYC
            </Text>
          </View>

        </Animated.View>
      </ScrollView>
    </View>
  );
};

// =====================================
// COMPONENTE CHECKLIST REUTILIZABLE
// =====================================

const CheckRow = ({
  number,
  label,
  description,
  value,
  onChange,
}: {
  number: string;
  label: string;
  description: string;
  value: boolean;
  onChange: () => void;
}) => (
  <View style={styles.checkRow}>
    <View
      style={[
        styles.checkNumber,
        value && styles.checkNumberActive,
      ]}
    >
      <Text
        style={[
          styles.checkNumberText,
          value && styles.checkNumberTextActive,
        ]}
      >
        {number}
      </Text>
    </View>

    <View style={styles.checkInfo}>
      <Text style={styles.checkLabel}>
        {label}
      </Text>

      <Text style={styles.checkDescription}>
        {description}
      </Text>

      <Text
        style={[
          styles.checkState,
          { color: value ? COLORS.success : COLORS.muted },
        ]}
      >
        {value ? 'Verificado' : 'Sin confirmar'}
      </Text>
    </View>

    <Switch
      value={value}
      onValueChange={onChange}
      trackColor={{
        false: '#414B5C',
        true: COLORS.primary,
      }}
      thumbColor={value ? '#FFFFFF' : '#B0B8C6'}
      ios_backgroundColor="#414B5C"
    />
  </View>
);

// =====================================
// ESTILOS
// =====================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  scrollContent: {
    padding: 19,
    paddingBottom: 45,
  },

  header: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 28,
  },

  headerIcon: {
    width: 52,
    height: 52,
    backgroundColor: '#1E3765',
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },

  headerIconText: {
    color: COLORS.primary,
    fontSize: 27,
    fontWeight: 'bold',
  },

  headerInfo: {
    flex: 1,
  },

  headerLabel: {
    color: COLORS.muted,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.3,
    marginBottom: 5,
  },

  headerTitle: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: '800',
  },

  headerSubtitle: {
    color: COLORS.secondary,
    fontSize: 11,
    marginTop: 5,
    lineHeight: 17,
  },

  section: {
    marginTop: 26,
  },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 13,
  },

  sectionTitle: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '800',
  },

  sectionDescription: {
    color: COLORS.secondary,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 5,
    marginBottom: 13,
  },

  checkCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
  },

  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
  },

  checkNumber: {
    width: 33,
    height: 33,
    borderRadius: 9,
    backgroundColor: COLORS.surfaceLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 11,
  },

  checkNumberActive: {
    backgroundColor: COLORS.successBg,
  },

  checkNumberText: {
    color: COLORS.muted,
    fontSize: 11,
    fontWeight: '800',
  },

  checkNumberTextActive: {
    color: COLORS.success,
  },

  checkInfo: {
    flex: 1,
    paddingRight: 7,
  },

  checkLabel: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 19,
  },

  checkDescription: {
    color: COLORS.muted,
    fontSize: 10,
    lineHeight: 15,
    marginTop: 4,
  },

  checkState: {
    fontSize: 10,
    fontWeight: '700',
    marginTop: 6,
  },

  divider: {
    height: 1,
    backgroundColor: COLORS.border,
  },

  photoCounter: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: COLORS.surfaceLight,
    alignItems: 'center',
    justifyContent: 'center',
  },

  photoCounterText: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: '800',
  },

  photoButton: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
  },

  photoIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#1E3765',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 13,
  },

  photoIcon: {
    color: COLORS.primary,
    fontSize: 29,
    fontWeight: '400',
  },

  photoButtonInfo: {
    flex: 1,
  },

  photoButtonTitle: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '800',
  },

  photoButtonSubtitle: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 5,
  },

  photoArrow: {
    color: COLORS.primary,
    fontSize: 25,
  },

  photoStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
  },

  photoStatusDot: {
    width: 7,
    height: 7,
    borderRadius: 5,
    marginRight: 8,
  },

  photoStatusText: {
    color: COLORS.secondary,
    fontSize: 11,
  },

  input: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    color: COLORS.text,
    paddingHorizontal: 15,
    paddingVertical: 14,
    fontSize: 13,
    minHeight: 50,
  },

  multilineInput: {
    height: 125,
    paddingTop: 15,
  },

  warningNote: {
    backgroundColor: '#41351E',
    borderRadius: 9,
    padding: 12,
    marginTop: 10,
  },

  warningText: {
    color: '#F5CB78',
    fontSize: 11,
    lineHeight: 17,
  },

  actionSection: {
    marginTop: 30,
  },

  actions: {
    flexDirection: 'row',
    marginTop: 10,
  },

  btnReject: {
    flex: 1,
    minHeight: 53,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: '#A94150',
    backgroundColor: COLORS.dangerBg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 7,
  },

  btnApprove: {
    flex: 1,
    minHeight: 53,
    borderRadius: 11,
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 7,
  },

  rejectIcon: {
    color: COLORS.danger,
    fontSize: 22,
    fontWeight: 'bold',
    marginRight: 7,
  },

  rejectText: {
    color: COLORS.danger,
    fontSize: 13,
    fontWeight: '800',
  },

  approveIcon: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: 'bold',
    marginRight: 7,
  },

  approveText: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '800',
  },

  disabledButton: {
    opacity: 0.6,
  },

  processingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 17,
  },

  processingText: {
    color: COLORS.secondary,
    fontSize: 12,
    marginLeft: 9,
  },

  footer: {
    alignItems: 'center',
    marginTop: 35,
  },

  footerText: {
    color: COLORS.muted,
    fontSize: 10,
  },
});
