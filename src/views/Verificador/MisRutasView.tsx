
import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from 'react-native';

import { useMisRutasViewModel } from '../../viewmodels/useMisRutasViewModel';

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

export const MisRutasView = ({ navigation }: any) => {
  const {
    rutas,
    isLoading,
    error,
    fechaSeleccionada,
    cambiarFecha,
    recargarRutas,
  } = useMisRutasViewModel();

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    if (!isLoading) {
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
  }, [isLoading, fechaSeleccionada]);

  const formatearFecha = (fechaStr: string) => {
    const fecha = new Date(fechaStr + 'T00:00:00');

    return fecha.toLocaleDateString('es-ES', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    });
  };

  const getEstadoColor = (estado: string) => {
    const normalizado = estado?.toLowerCase();

    if (normalizado === 'completada' || normalizado === 'completado') {
      return COLORS.success;
    }

    if (
      normalizado === 'enproceso' ||
      normalizado === 'en proceso'
    ) {
      return COLORS.warning;
    }

    return COLORS.muted;
  };

  const renderRuta = ({ item }: any) => {
    const total = Number(item.totalNegocios) || 0;
    const completados = Number(item.negociosCompletados) || 0;
    const pendientes = Number(item.negociosPendientes) || 0;

    const progreso =
      total > 0
        ? Math.min(100, Math.max(0, (completados / total) * 100))
        : 0;

    return (
      <TouchableOpacity
        style={styles.card}
        activeOpacity={0.8}
        onPress={() =>
          navigation.navigate('DetalleRuta', {
            idRuta: item.idRuta,
          })
        }
      >
        <View style={styles.cardHeader}>
          <View style={styles.routeIcon}>
            <Text style={styles.routeIconText}>R</Text>
          </View>

          <View style={styles.cardTitleContainer}>
            <Text style={styles.cardLabel}>RUTA ASIGNADA</Text>

            <Text style={styles.cardTitle} numberOfLines={1}>
              {item.nombreRuta}
            </Text>
          </View>

          <View
            style={[
              styles.badge,
              { backgroundColor: getEstadoColor(item.estado) + '22' },
            ]}
          >
            <Text
              style={[
                styles.badgeText,
                { color: getEstadoColor(item.estado) },
              ]}
            >
              {item.estado}
            </Text>
          </View>
        </View>

        <View style={styles.progressHeader}>
          <Text style={styles.progressLabel}>
            Progreso de la ruta
          </Text>

          <Text style={styles.progressPercentage}>
            {Math.round(progreso)}%
          </Text>
        </View>

        <View style={styles.progressBackground}>
          <View
            style={[
              styles.progressFill,
              { width: `${progreso}%` },
            ]}
          />
        </View>

        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <View style={styles.statDotSuccess} />

            <Text style={styles.statLabel}>Completados</Text>

            <Text style={styles.statValue}>{completados}</Text>
          </View>

          <View style={styles.statItem}>
            <View style={styles.statDotWarning} />

            <Text style={styles.statLabel}>Pendientes</Text>

            <Text style={styles.statValue}>{pendientes}</Text>
          </View>

          <View style={styles.statItem}>
            <View style={styles.statDotPrimary} />

            <Text style={styles.statLabel}>Total</Text>

            <Text style={styles.statValue}>{total}</Text>
          </View>
        </View>

        <View style={styles.cardFooter}>
          <Text style={styles.footerHint}>
            Consultar negocios de la ruta
          </Text>

          <Text style={styles.arrow}>→</Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>

      {/* SELECTOR DE FECHA */}

      <View style={styles.dateSelector}>
        <TouchableOpacity
          style={styles.arrowButton}
          activeOpacity={0.7}
          onPress={() => cambiarFecha(-1)}
        >
          <Text style={styles.arrowText}>‹</Text>
        </TouchableOpacity>

        <View style={styles.dateInfo}>
          <Text style={styles.dateLabel}>
            FECHA DE RUTAS
          </Text>

          <Text style={styles.dateText}>
            {formatearFecha(fechaSeleccionada)}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.arrowButton}
          activeOpacity={0.7}
          onPress={() => cambiarFecha(1)}
        >
          <Text style={styles.arrowText}>›</Text>
        </TouchableOpacity>
      </View>

      {/* ENCABEZADO */}

      <View style={styles.listHeader}>
        <View>
          <Text style={styles.sectionTitle}>
            Mis rutas
          </Text>

          <Text style={styles.sectionDescription}>
            Consulta tus recorridos asignados.
          </Text>
        </View>

        <TouchableOpacity
          style={styles.refreshButton}
          onPress={recargarRutas}
          activeOpacity={0.7}
        >
          <Text style={styles.refreshText}>↻</Text>
        </TouchableOpacity>
      </View>

      {/* CARGA */}

      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.primary} />

          <Text style={styles.loadingTitle}>
            Buscando rutas
          </Text>

          <Text style={styles.loadingSubtitle}>
            Consultando tus recorridos asignados...
          </Text>
        </View>
      ) : error ? (
        /* ERROR */

        <View style={styles.center}>
          <View style={styles.messageIconError}>
            <Text style={styles.messageIconText}>!</Text>
          </View>

          <Text style={styles.messageTitle}>
            No se pudieron cargar las rutas
          </Text>

          <Text style={styles.messageDescription}>
            {error}
          </Text>

          <TouchableOpacity
            style={styles.retryButton}
            onPress={recargarRutas}
            activeOpacity={0.8}
          >
            <Text style={styles.retryText}>
              Reintentar
            </Text>
          </TouchableOpacity>
        </View>
      ) : rutas.length === 0 ? (
        /* SIN RUTAS */

        <View style={styles.center}>
          <View style={styles.emptyIconContainer}>
            <Text style={styles.emptyIcon}>▤</Text>
          </View>

          <Text style={styles.messageTitle}>
            Sin rutas asignadas
          </Text>

          <Text style={styles.messageDescription}>
            No tienes rutas registradas para este día.
            Puedes cambiar la fecha o consultar con tu gestor.
          </Text>
        </View>
      ) : (
        /* LISTA */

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
            data={rutas}
            keyExtractor={(item) => item.idRuta.toString()}
            renderItem={renderRuta}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
            onRefresh={recargarRutas}
            refreshing={isLoading}
          />
        </Animated.View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: 18,
  },

  dateSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surface,
    padding: 14,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 25,
  },

  arrowButton: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceLight,
    justifyContent: 'center',
    alignItems: 'center',
  },

  arrowText: {
    color: COLORS.primary,
    fontSize: 30,
    fontWeight: '500',
    lineHeight: 34,
  },

  dateInfo: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 8,
  },

  dateLabel: {
    color: COLORS.muted,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.3,
    marginBottom: 5,
  },

  dateText: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '700',
    textTransform: 'capitalize',
    textAlign: 'center',
  },

  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },

  sectionTitle: {
    color: COLORS.text,
    fontSize: 21,
    fontWeight: '800',
  },

  sectionDescription: {
    color: COLORS.secondary,
    fontSize: 12,
    marginTop: 5,
  },

  refreshButton: {
    width: 40,
    height: 40,
    backgroundColor: COLORS.surfaceLight,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },

  refreshText: {
    color: COLORS.primary,
    fontSize: 25,
    fontWeight: 'bold',
  },

  listContainer: {
    flex: 1,
  },

  listContent: {
    paddingBottom: 25,
  },

  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 17,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    elevation: 2,
  },

  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },

  routeIcon: {
    width: 45,
    height: 45,
    borderRadius: 12,
    backgroundColor: '#1E3765',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },

  routeIconText: {
    color: COLORS.primary,
    fontSize: 22,
    fontWeight: '900',
  },

  cardTitleContainer: {
    flex: 1,
  },

  cardLabel: {
    color: COLORS.muted,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginBottom: 5,
  },

  cardTitle: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '800',
  },

  badge: {
    paddingHorizontal: 9,
    paddingVertical: 7,
    borderRadius: 7,
    marginLeft: 8,
  },

  badgeText: {
    fontSize: 10,
    fontWeight: '800',
  },

  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 9,
  },

  progressLabel: {
    color: COLORS.secondary,
    fontSize: 12,
    fontWeight: '600',
  },

  progressPercentage: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: '800',
  },

  progressBackground: {
    height: 7,
    backgroundColor: COLORS.surfaceLight,
    borderRadius: 10,
    overflow: 'hidden',
  },

  progressFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 10,
  },

  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
    marginBottom: 16,
  },

  statItem: {
    flex: 1,
    alignItems: 'center',
  },

  statDotSuccess: {
    width: 7,
    height: 7,
    borderRadius: 5,
    backgroundColor: COLORS.success,
    marginBottom: 7,
  },

  statDotWarning: {
    width: 7,
    height: 7,
    borderRadius: 5,
    backgroundColor: COLORS.warning,
    marginBottom: 7,
  },

  statDotPrimary: {
    width: 7,
    height: 7,
    borderRadius: 5,
    backgroundColor: COLORS.primary,
    marginBottom: 7,
  },

  statLabel: {
    color: COLORS.muted,
    fontSize: 10,
    marginBottom: 5,
  },

  statValue: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: '800',
  },

  cardFooter: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 13,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  footerHint: {
    color: COLORS.secondary,
    fontSize: 11,
  },

  arrow: {
    color: COLORS.primary,
    fontSize: 20,
    fontWeight: 'bold',
  },

  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 25,
  },

  loadingTitle: {
    color: COLORS.text,
    fontWeight: '700',
    fontSize: 16,
    marginTop: 17,
  },

  loadingSubtitle: {
    color: COLORS.secondary,
    fontSize: 12,
    marginTop: 6,
    textAlign: 'center',
  },

  messageIconError: {
    width: 55,
    height: 55,
    borderRadius: 17,
    backgroundColor: COLORS.dangerBg,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 17,
  },

  messageIconText: {
    color: COLORS.danger,
    fontSize: 27,
    fontWeight: 'bold',
  },

  emptyIconContainer: {
    width: 65,
    height: 65,
    backgroundColor: COLORS.surfaceLight,
    borderRadius: 20,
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
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 9,
  },

  retryButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 30,
    paddingVertical: 13,
    borderRadius: 10,
    marginTop: 20,
  },

  retryText: {
    color: COLORS.text,
    fontWeight: '800',
    fontSize: 13,
  },
});
