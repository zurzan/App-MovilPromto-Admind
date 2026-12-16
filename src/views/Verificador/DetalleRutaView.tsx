
import React, { useEffect, useRef } from 'react';

import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  StyleSheet,
  Linking,
  Alert,
  Animated,
} from 'react-native';

import { useDetalleRutaViewModel } from '../../viewmodels/useDetalleRutaViewModel';

const COLORS = {
  background: '#171C28',
  surface: '#222A39',
  surfaceLight: '#293448',
  primary: '#3478F6',
  text: '#FFFFFF',
  secondary: '#AAB3C5',
  muted: '#778399',
  border: '#343F52',
  success: '#35C98A',
  successBg: '#173D32',
  warning: '#F5B942',
  warningBg: '#41351E',
  danger: '#FF6577',
  dangerBg: '#40252E',
};

export const DetalleRutaView = ({ route, navigation }: any) => {
  const { idRuta } = route.params;

  const {
    negocios,
    isLoading,
    error,
    recargarNegocios,
  } = useDetalleRutaViewModel(idRuta);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    if (!isLoading && !error && negocios.length > 0) {
      fadeAnim.setValue(0);
      slideAnim.setValue(20);

      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 450,
          useNativeDriver: true,
        }),

        Animated.spring(slideAnim, {
          toValue: 0,
          speed: 12,
          bounciness: 3,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [isLoading, error, negocios]);

  // ==================================
  // COLORES DE ESTADOS
  // ==================================

  const getEstadoColor = (estado: string) => {
    switch (estado) {
      case 'Completada':
        return COLORS.success;

      case 'EnProceso':
        return COLORS.warning;

      default:
        return COLORS.muted;
    }
  };

  const getEstadoFondo = (estado: string) => {
    switch (estado) {
      case 'Completada':
        return COLORS.successBg;

      case 'EnProceso':
        return COLORS.warningBg;

      default:
        return COLORS.surfaceLight;
    }
  };

  const formatearEstado = (estado: string) => {
    if (estado === 'EnProceso') {
      return 'En proceso';
    }

    if (estado === 'Completada') {
      return 'Completada';
    }

    return estado || 'Programada';
  };

  // ==================================
  // ABRIR GOOGLE MAPS
  // ==================================

  const abrirMapa = (direccion: string) => {
    if (!direccion || direccion.trim() === '') {
      Alert.alert(
        'Dirección no disponible',
        'Este negocio no tiene una dirección registrada.'
      );

      return;
    }

    const direccionCodificada = encodeURIComponent(direccion);

    const url =
      `https://www.google.com/maps/search/?api=1&query=${direccionCodificada}`;

    Linking.openURL(url).catch(() => {
      Alert.alert(
        'Error',
        'No se pudo abrir Google Maps. Comprueba tu conexión.'
      );
    });
  };

  // ==================================
  // TARJETA DE NEGOCIO
  // ==================================

  const renderNegocio = ({ item, index }: any) => {
    const estadoColor = getEstadoColor(item.estadoVisita);
    const estadoFondo = getEstadoFondo(item.estadoVisita);

    return (
      <View style={styles.card}>

        {/* CABECERA */}

        <View style={styles.cardHeader}>

          <View style={styles.businessIcon}>
            <Text style={styles.businessIconText}>
              {index + 1}
            </Text>
          </View>

          <View style={styles.businessInfo}>
            <Text style={styles.businessLabel}>
              ESTABLECIMIENTO {index + 1}
            </Text>

            <Text
              style={styles.cardTitle}
              numberOfLines={2}
            >
              {item.nombreNegocio}
            </Text>
          </View>

        </View>

        {/* ESTADO */}

        <View style={styles.statusContainer}>
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: estadoFondo },
            ]}
          >
            <View
              style={[
                styles.statusDot,
                { backgroundColor: estadoColor },
              ]}
            />

            <Text
              style={[
                styles.statusText,
                { color: estadoColor },
              ]}
            >
              {formatearEstado(item.estadoVisita)}
            </Text>
          </View>
        </View>

        {/* DIRECCIÓN */}

        <View style={styles.addressContainer}>
          <View style={styles.addressIconContainer}>
            <Text style={styles.addressIcon}>⌖</Text>
          </View>

          <View style={styles.addressInfo}>
            <Text style={styles.addressLabel}>
              DIRECCIÓN DEL NEGOCIO
            </Text>

            <Text style={styles.addressText}>
              {item.direccion || 'Sin dirección registrada'}
            </Text>
          </View>
        </View>

        <View style={styles.divider} />

        {/* BOTONES */}

        <View style={styles.buttonsRow}>

          <TouchableOpacity
            style={styles.mapButton}
            activeOpacity={0.8}
            onPress={() => abrirMapa(item.direccion)}
          >
            <Text style={styles.mapButtonIcon}>
              ↗
            </Text>

            <Text style={styles.mapButtonText}>
              Ver mapa
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.detailButton}
            activeOpacity={0.8}
            onPress={() =>
              navigation.navigate('FichaNegocio', {
                idNegocio: item.idNegocio,
                idVisita: item.idVisita,
                estadoVisita: item.estadoVisita,
              })
            }
          >
            <Text style={styles.detailButtonText}>
              Ver ficha
            </Text>

            <Text style={styles.detailButtonArrow}>
              →
            </Text>
          </TouchableOpacity>

        </View>

      </View>
    );
  };

  // ==================================
  // PANTALLA DE CARGA INICIAL
  // ==================================

  if (isLoading && negocios.length === 0) {
    return (
      <View style={styles.center}>
        <View style={styles.loadingCard}>
          <ActivityIndicator
            size="large"
            color={COLORS.primary}
          />

          <Text style={styles.loadingTitle}>
            Cargando negocios
          </Text>

          <Text style={styles.loadingSubtitle}>
            Consultando los establecimientos de esta ruta...
          </Text>
        </View>
      </View>
    );
  }

  // ==================================
  // ERROR
  // ==================================

  if (error) {
    return (
      <View style={styles.center}>
        <View style={styles.errorIcon}>
          <Text style={styles.errorIconText}>!</Text>
        </View>

        <Text style={styles.messageTitle}>
          No se pudo cargar la ruta
        </Text>

        <Text style={styles.messageDescription}>
          {error}
        </Text>

        <TouchableOpacity
          style={styles.retryButton}
          activeOpacity={0.8}
          onPress={recargarNegocios}
        >
          <Text style={styles.retryText}>
            Reintentar
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  // ==================================
  // SIN NEGOCIOS
  // ==================================

  if (negocios.length === 0) {
    return (
      <View style={styles.center}>
        <View style={styles.emptyIconContainer}>
          <Text style={styles.emptyIcon}>▤</Text>
        </View>

        <Text style={styles.messageTitle}>
          Ruta sin establecimientos
        </Text>

        <Text style={styles.messageDescription}>
          Actualmente no hay negocios asignados a esta ruta.
        </Text>

        <TouchableOpacity
          style={styles.retryButton}
          onPress={recargarNegocios}
          activeOpacity={0.8}
        >
          <Text style={styles.retryText}>
            Actualizar
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  // ==================================
  // VISTA PRINCIPAL
  // ==================================

  return (
    <View style={styles.container}>

      {/* ENCABEZADO */}

      <View style={styles.header}>
        <View style={styles.headerIcon}>
          <Text style={styles.headerIconText}>R</Text>
        </View>

        <View style={styles.headerInfo}>
          <Text style={styles.headerLabel}>
            GESTIÓN DE RECORRIDOS
          </Text>

          <Text style={styles.headerTitle}>
            Detalle de ruta
          </Text>

          <Text style={styles.headerSubtitle}>
            Consulta y administra tus establecimientos asignados.
          </Text>
        </View>
      </View>

      {/* RESUMEN */}

      <View style={styles.summaryCard}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryValue}>
            {negocios.length}
          </Text>

          <Text style={styles.summaryLabel}>
            Negocios
          </Text>
        </View>

        <View style={styles.summaryDivider} />

        <View style={styles.summaryItem}>
          <Text style={[styles.summaryValue, { color: COLORS.success }]}>
            {negocios.filter(
              (n: any) => n.estadoVisita === 'Completada'
            ).length}
          </Text>

          <Text style={styles.summaryLabel}>
            Completados
          </Text>
        </View>

        <View style={styles.summaryDivider} />

        <View style={styles.summaryItem}>
          <Text style={[styles.summaryValue, { color: COLORS.warning }]}>
            {negocios.filter(
              (n: any) => n.estadoVisita !== 'Completada'
            ).length}
          </Text>

          <Text style={styles.summaryLabel}>
            Por atender
          </Text>
        </View>
      </View>

      {/* LISTADO */}

      <View style={styles.listHeader}>
        <View>
          <Text style={styles.sectionTitle}>
            Establecimientos
          </Text>

          <Text style={styles.sectionDescription}>
            Selecciona un negocio para consultar su ficha.
          </Text>
        </View>

        <TouchableOpacity
          style={styles.refreshButton}
          onPress={recargarNegocios}
          activeOpacity={0.7}
        >
          <Text style={styles.refreshText}>↻</Text>
        </TouchableOpacity>
      </View>

      <Animated.View
        style={[
          styles.listContainer,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          },
        ]}
      >
        <FlatList
          data={negocios}
          keyExtractor={(item) => item.idVisita.toString()}
          renderItem={renderNegocio}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          onRefresh={recargarNegocios}
          refreshing={isLoading}
        />
      </Animated.View>

    </View>
  );
};

// =====================================
// ESTILOS
// =====================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingHorizontal: 17,
    paddingTop: 17,
  },

  listContainer: {
    flex: 1,
  },

  listContent: {
    paddingBottom: 25,
  },

  // HEADER

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 15,
    padding: 16,
    marginBottom: 17,
  },

  headerIcon: {
    width: 49,
    height: 49,
    borderRadius: 13,
    backgroundColor: '#1E3765',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 13,
  },

  headerIconText: {
    color: COLORS.primary,
    fontSize: 23,
    fontWeight: '900',
  },

  headerInfo: {
    flex: 1,
  },

  headerLabel: {
    color: COLORS.muted,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.2,
    marginBottom: 5,
  },

  headerTitle: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: '800',
  },

  headerSubtitle: {
    color: COLORS.secondary,
    fontSize: 11,
    marginTop: 5,
    lineHeight: 16,
  },

  // RESUMEN

  summaryCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 25,
  },

  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },

  summaryValue: {
    color: COLORS.text,
    fontSize: 22,
    fontWeight: '900',
  },

  summaryLabel: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 5,
  },

  summaryDivider: {
    width: 1,
    height: 35,
    backgroundColor: COLORS.border,
  },

  // LIST HEADER

  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },

  sectionTitle: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: '800',
  },

  sectionDescription: {
    color: COLORS.secondary,
    fontSize: 11,
    marginTop: 5,
  },

  refreshButton: {
    width: 40,
    height: 40,
    borderRadius: 11,
    backgroundColor: COLORS.surfaceLight,
    alignItems: 'center',
    justifyContent: 'center',
  },

  refreshText: {
    color: COLORS.primary,
    fontSize: 25,
    fontWeight: 'bold',
  },

  // TARJETAS

  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    marginBottom: 13,
    elevation: 2,
  },

  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  businessIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },

  businessIconText: {
    color: COLORS.primary,
    fontSize: 17,
    fontWeight: '900',
  },

  businessInfo: {
    flex: 1,
  },

  businessLabel: {
    color: COLORS.muted,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 5,
  },

  cardTitle: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '800',
    lineHeight: 21,
  },

  // ESTADO

  statusContainer: {
    marginTop: 15,
    alignItems: 'flex-start',
  },

  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 7,
    paddingHorizontal: 10,
    borderRadius: 7,
  },

  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 5,
    marginRight: 7,
  },

  statusText: {
    fontSize: 11,
    fontWeight: '800',
  },

  // DIRECCIÓN

  addressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 17,
    marginBottom: 15,
  },

  addressIconContainer: {
    width: 37,
    height: 37,
    borderRadius: 10,
    backgroundColor: COLORS.surfaceLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 11,
  },

  addressIcon: {
    color: COLORS.primary,
    fontSize: 23,
  },

  addressInfo: {
    flex: 1,
  },

  addressLabel: {
    color: COLORS.muted,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.7,
    marginBottom: 5,
  },

  addressText: {
    color: COLORS.secondary,
    fontSize: 12,
    lineHeight: 18,
  },

  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginBottom: 14,
  },

  // BOTONES

  buttonsRow: {
    flexDirection: 'row',
  },

  mapButton: {
    flex: 1,
    minHeight: 43,
    backgroundColor: COLORS.surfaceLight,
    borderWidth: 1,
    borderColor: '#45536A',
    borderRadius: 9,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 6,
  },

  mapButtonIcon: {
    color: COLORS.secondary,
    fontSize: 17,
    fontWeight: 'bold',
    marginRight: 7,
  },

  mapButtonText: {
    color: COLORS.secondary,
    fontSize: 12,
    fontWeight: '700',
  },

  detailButton: {
    flex: 1,
    minHeight: 43,
    backgroundColor: COLORS.primary,
    borderRadius: 9,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 6,
  },

  detailButtonText: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: '800',
  },

  detailButtonArrow: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: 'bold',
    marginLeft: 8,
  },

  // CARGA Y ESTADOS

  center: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 25,
  },

  loadingCard: {
    backgroundColor: COLORS.surface,
    width: '100%',
    padding: 28,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },

  loadingTitle: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '800',
    marginTop: 18,
  },

  loadingSubtitle: {
    color: COLORS.secondary,
    fontSize: 12,
    marginTop: 7,
    textAlign: 'center',
    lineHeight: 18,
  },

  errorIcon: {
    width: 55,
    height: 55,
    borderRadius: 16,
    backgroundColor: COLORS.dangerBg,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 17,
  },

  errorIconText: {
    color: COLORS.danger,
    fontSize: 27,
    fontWeight: 'bold',
  },

  emptyIconContainer: {
    width: 65,
    height: 65,
    borderRadius: 19,
    backgroundColor: COLORS.surfaceLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 18,
  },

  emptyIcon: {
    color: COLORS.primary,
    fontSize: 30,
  },

  messageTitle: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: '800',
    textAlign: 'center',
  },

  messageDescription: {
    color: COLORS.secondary,
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 9,
  },

  retryButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 10,
    paddingHorizontal: 27,
    paddingVertical: 13,
    marginTop: 20,
  },

  retryText: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '800',
  },
});
