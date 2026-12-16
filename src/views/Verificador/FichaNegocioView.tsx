
import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Animated,
  Linking,
} from 'react-native';

import { useFichaNegocioViewModel } from '../../viewmodels/useFichaNegocioViewModel';

const COLORS = {
  background: '#171C28',
  surface: '#222A39',
  surfaceLight: '#293448',
  primary: '#3478F6',
  primaryDark: '#245CC5',
  text: '#FFFFFF',
  textSecondary: '#AAB3C5',
  muted: '#778399',
  border: '#343F52',
  success: '#35C98A',
  successBg: '#173D32',
  danger: '#FF6577',
  dangerBg: '#40252E',
};

export const FichaNegocioView = ({ route, navigation }: any) => {
  const { idNegocio, idVisita, estadoVisita } = route.params;

  const { negocio, isLoading, error } =
    useFichaNegocioViewModel(idNegocio, idVisita);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(25)).current;

  useEffect(() => {
    if (!isLoading && negocio) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 550,
          useNativeDriver: true,
        }),
        Animated.spring(slideAnim, {
          toValue: 0,
          speed: 12,
          bounciness: 4,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [isLoading, negocio, fadeAnim, slideAnim]);

  const yaVerificado = estadoVisita === 'Completada';

  // ============================
  // PANTALLA DE CARGA
  // ============================

  if (isLoading) {
    return (
      <View style={styles.center}>
        <View style={styles.loadingCard}>
          <ActivityIndicator size="large" color={COLORS.primary} />

          <Text style={styles.loadingTitle}>
            Cargando información
          </Text>

          <Text style={styles.loadingSubtitle}>
            Estamos consultando los datos del negocio...
          </Text>
        </View>
      </View>
    );
  }

  // ============================
  // PANTALLA DE ERROR
  // ============================

  if (error || !negocio) {
    return (
      <View style={styles.center}>
        <View style={styles.errorCard}>
          <View style={styles.errorIcon}>
            <Text style={styles.errorIconText}>!</Text>
          </View>

          <Text style={styles.errorTitle}>
            No se pudo cargar
          </Text>

          <Text style={styles.errorText}>
            {error || 'No se encontró la información del negocio.'}
          </Text>

          <TouchableOpacity
            style={styles.backButton}
            activeOpacity={0.8}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backButtonText}>
              Volver
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const documentos = negocio.urlsDocumentosKyc || [];

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <Animated.View
          style={{
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          }}
        >

          {/* ============================
              ENCABEZADO
          ============================ */}

          <View style={styles.header}>
            <View style={styles.headerTop}>
              <View style={styles.headerIcon}>
                <Text style={styles.headerIconText}>
                  {negocio.nombre?.charAt(0)?.toUpperCase() || 'N'}
                </Text>
              </View>

              <View style={styles.headerInfo}>
                <Text style={styles.headerLabel}>
                  FICHA DEL NEGOCIO
                </Text>

                <Text style={styles.title}>
                  {negocio.nombre}
                </Text>

                <Text style={styles.category}>
                  {negocio.categoria || 'Sin categoría'}
                </Text>
              </View>
            </View>

            <View
              style={[
                styles.statusBadge,
                yaVerificado
                  ? styles.statusCompleted
                  : styles.statusPending,
              ]}
            >
              <View
                style={[
                  styles.statusDot,
                  {
                    backgroundColor: yaVerificado
                      ? COLORS.success
                      : '#F5B942',
                  },
                ]}
              />

              <Text
                style={[
                  styles.statusText,
                  {
                    color: yaVerificado
                      ? COLORS.success
                      : '#F5B942',
                  },
                ]}
              >
                {yaVerificado ? 'Visita completada' : 'Pendiente de verificación'}
              </Text>
            </View>
          </View>

          {/* ============================
              INFORMACIÓN GENERAL
          ============================ */}

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Información general
            </Text>

            <Text style={styles.sectionDescription}>
              Datos registrados del establecimiento.
            </Text>

            <View style={styles.infoCard}>
              <InfoRow
                icon="⌖"
                label="Dirección"
                value={negocio.direccion || 'No registrada'}
              />

              <View style={styles.separator} />

              <InfoRow
                icon="☎"
                label="Teléfono"
                value={negocio.telefono || 'No registrado'}
              />

              <View style={styles.separator} />

              <InfoRow
                icon="▦"
                label="Categoría"
                value={negocio.categoria || 'No especificada'}
              />
            </View>
          </View>

          {/* ============================
              DOCUMENTOS KYC
          ============================ */}

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View>
                <Text style={styles.sectionTitle}>
                  Documentación KYC
                </Text>

                <Text style={styles.sectionDescription}>
                  Documentos asociados al negocio.
                </Text>
              </View>

              <View style={styles.documentCount}>
                <Text style={styles.documentCountText}>
                  {documentos.length}
                </Text>
              </View>
            </View>

            <View style={styles.infoCard}>
              {documentos.length === 0 ? (
                <View style={styles.emptyDocuments}>
                  <Text style={styles.emptyIcon}>▤</Text>

                  <Text style={styles.emptyTitle}>
                    Sin documentos
                  </Text>

                  <Text style={styles.emptyDescription}>
                    Este negocio todavía no tiene documentos KYC cargados.
                  </Text>
                </View>
              ) : (
                documentos.map((url: string, index: number) => (
                  <TouchableOpacity
                    key={`${url}-${index}`}
                    style={styles.documentItem}
                    activeOpacity={0.7}
                    onPress={() => Linking.openURL(url).catch(() => {})}
                  >
                    <View style={styles.documentIcon}>
                      <Text style={styles.documentIconText}>
                        PDF
                      </Text>
                    </View>

                    <View style={styles.documentInfo}>
                      <Text style={styles.documentTitle}>
                        Documento {index + 1}
                      </Text>

                      <Text
                        style={styles.documentUrl}
                        numberOfLines={1}
                      >
                        {url}
                      </Text>
                    </View>

                    <Text style={styles.documentArrow}>
                      ↗
                    </Text>
                  </TouchableOpacity>
                ))
              )}
            </View>
          </View>

          {/* ============================
              ACCIONES
          ============================ */}

          <View style={styles.actionSection}>
            {yaVerificado ? (
              <View style={styles.completedCard}>
                <View style={styles.completedIcon}>
                  <Text style={styles.completedIconText}>
                    ✓
                  </Text>
                </View>

                <View style={styles.completedInfo}>
                  <Text style={styles.completedTitle}>
                    Visita completada
                  </Text>

                  <Text style={styles.completedDescription}>
                    Este negocio ya fue verificado correctamente.
                  </Text>
                </View>
              </View>
            ) : (
              <>
                <Text style={styles.sectionTitle}>
                  Verificación del negocio
                </Text>

                <Text style={styles.sectionDescription}>
                  Inicia el proceso para registrar y validar la información del establecimiento.
                </Text>

                <TouchableOpacity
                  style={styles.verifyButton}
                  activeOpacity={0.8}
                  onPress={() =>
                    navigation.navigate('FormularioVerificacion', {
                      idNegocio,
                      idVisita,
                    })
                  }
                >
                  <Text style={styles.verifyButtonText}>
                    Comenzar verificación
                  </Text>

                  <Text style={styles.verifyArrow}>
                    →
                  </Text>
                </TouchableOpacity>
              </>
            )}
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              Sistema de Administración · Ficha de negocio
            </Text>
          </View>

        </Animated.View>
      </ScrollView>
    </View>
  );
};

// ============================
// COMPONENTE DE INFORMACIÓN
// ============================

const InfoRow = ({
  icon,
  label,
  value,
}: {
  icon: string;
  label: string;
  value: string;
}) => (
  <View style={styles.infoRow}>
    <View style={styles.infoIcon}>
      <Text style={styles.infoIconText}>{icon}</Text>
    </View>

    <View style={styles.infoContent}>
      <Text style={styles.infoLabel}>{label}</Text>

      <Text style={styles.infoValue}>
        {value}
      </Text>
    </View>
  </View>
);

// ============================
// ESTILOS
// ============================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },

  center: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 25,
  },

  loadingCard: {
    width: '100%',
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    padding: 30,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  loadingTitle: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: '700',
    marginTop: 20,
  },

  loadingSubtitle: {
    color: COLORS.textSecondary,
    fontSize: 13,
    marginTop: 8,
    textAlign: 'center',
  },

  errorCard: {
    width: '100%',
    backgroundColor: COLORS.surface,
    padding: 25,
    borderRadius: 18,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  errorIcon: {
    width: 55,
    height: 55,
    borderRadius: 28,
    backgroundColor: COLORS.dangerBg,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },

  errorIconText: {
    color: COLORS.danger,
    fontSize: 28,
    fontWeight: 'bold',
  },

  errorTitle: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
  },

  errorText: {
    color: COLORS.textSecondary,
    textAlign: 'center',
    fontSize: 14,
    lineHeight: 21,
  },

  backButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 13,
    paddingHorizontal: 35,
    borderRadius: 10,
    marginTop: 22,
  },

  backButtonText: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '700',
  },

  // HEADER

  header: {
    backgroundColor: COLORS.surface,
    padding: 20,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 27,
  },

  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  headerIcon: {
    width: 58,
    height: 58,
    borderRadius: 15,
    backgroundColor: COLORS.primaryDark,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },

  headerIconText: {
    color: COLORS.text,
    fontSize: 26,
    fontWeight: 'bold',
  },

  headerInfo: {
    flex: 1,
  },

  headerLabel: {
    color: COLORS.muted,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.4,
    marginBottom: 5,
  },

  title: {
    color: COLORS.text,
    fontSize: 21,
    fontWeight: '800',
  },

  category: {
    color: COLORS.textSecondary,
    fontSize: 13,
    marginTop: 5,
  },

  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginTop: 20,
  },

  statusCompleted: {
    backgroundColor: COLORS.successBg,
  },

  statusPending: {
    backgroundColor: '#41351E',
  },

  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 5,
    marginRight: 8,
  },

  statusText: {
    fontSize: 12,
    fontWeight: '700',
  },

  // SECCIONES

  section: {
    marginBottom: 27,
  },

  sectionTitle: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: '800',
  },

  sectionDescription: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 5,
    marginBottom: 14,
    lineHeight: 19,
  },

  infoCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 15,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
  },

  infoIcon: {
    width: 40,
    height: 40,
    borderRadius: 11,
    backgroundColor: COLORS.surfaceLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 13,
  },

  infoIconText: {
    color: COLORS.primary,
    fontSize: 20,
    fontWeight: 'bold',
  },

  infoContent: {
    flex: 1,
  },

  infoLabel: {
    color: COLORS.muted,
    fontSize: 11,
    marginBottom: 5,
    fontWeight: '600',
  },

  infoValue: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '600',
  },

  separator: {
    height: 1,
    backgroundColor: COLORS.border,
  },

  // DOCUMENTOS

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  documentCount: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: COLORS.surfaceLight,
    justifyContent: 'center',
    alignItems: 'center',
  },

  documentCountText: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: 'bold',
  },

  emptyDocuments: {
    padding: 25,
    alignItems: 'center',
  },

  emptyIcon: {
    color: COLORS.muted,
    fontSize: 32,
    marginBottom: 12,
  },

  emptyTitle: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '700',
  },

  emptyDescription: {
    color: COLORS.muted,
    fontSize: 12,
    textAlign: 'center',
    marginTop: 7,
    lineHeight: 18,
  },

  documentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },

  documentIcon: {
    width: 42,
    height: 45,
    borderRadius: 9,
    backgroundColor: COLORS.surfaceLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },

  documentIconText: {
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: '900',
  },

  documentInfo: {
    flex: 1,
  },

  documentTitle: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '700',
  },

  documentUrl: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 5,
  },

  documentArrow: {
    color: COLORS.primary,
    fontSize: 20,
    marginLeft: 10,
  },

  // ACCIONES

  actionSection: {
    marginTop: 2,
  },

  verifyButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    minHeight: 55,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
    marginTop: 8,
    elevation: 3,
  },

  verifyButtonText: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '800',
  },

  verifyArrow: {
    color: COLORS.text,
    fontSize: 21,
    fontWeight: 'bold',
    marginLeft: 12,
  },

  completedCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.successBg,
    borderWidth: 1,
    borderColor: '#28694F',
    borderRadius: 13,
    padding: 17,
  },

  completedIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#245B45',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 13,
  },

  completedIconText: {
    color: COLORS.success,
    fontSize: 22,
    fontWeight: 'bold',
  },

  completedInfo: {
    flex: 1,
  },

  completedTitle: {
    color: COLORS.success,
    fontSize: 14,
    fontWeight: '800',
  },

  completedDescription: {
    color: '#B5D8C8',
    fontSize: 12,
    marginTop: 5,
    lineHeight: 17,
  },

  // FOOTER

  footer: {
    alignItems: 'center',
    marginTop: 30,
  },

  footerText: {
    color: COLORS.muted,
    fontSize: 10,
    letterSpacing: 0.3,
  },
});
