// src/viewmodels/useMisRutasViewModel.ts
import { useState, useEffect } from "react";
import { verificadorApi } from "../api/verificadorApi";
import { RutaResumen } from "../interfaces/verificador";
import { obtenerRutasLocal, guardarRutasLocal } from "../db/rutasDb";
import { guardarVisitasLocal, obtenerVisitasPorRuta } from "../db/visitasDb";

const getFechaHoyString = () => new Date().toISOString().split("T")[0];

export const useMisRutasViewModel = () => {
  const [rutas, setRutas] = useState<RutaResumen[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fechaSeleccionada, setFechaSeleccionada] =
    useState(getFechaHoyString());

  const cargarRutas = async (fecha: string) => {
    setIsLoading(true);
    setError(null);

    // 1. Primero cargar de SQLite (offline)
    const rutasLocales = obtenerRutasLocal();
    console.log("📦 Rutas en SQLite ANTES de refrescar:", rutasLocales.length);
    if (rutasLocales.length > 0) setRutas(rutasLocales);

    // 2. Intentar refrescar del backend
    try {
      const data = await verificadorApi.getMisRutas(fecha);
      if (Array.isArray(data)) {
        setRutas(data);
        guardarRutasLocal(data);
        console.log("✅ Rutas guardadas en SQLite:", data.length);

        // 🔥 DESCARGA MASIVA: Guardar las visitas de TODAS las rutas
        for (const ruta of data) {
          try {
            const visitas = await verificadorApi.getDetalleRuta(ruta.idRuta);
            if (Array.isArray(visitas)) {
              guardarVisitasLocal(visitas);
              console.log(
                `✅ Visitas de ruta ${ruta.idRuta} guardadas (${visitas.length})`,
              );
            }
          } catch (err) {
            console.log(
              `⚠️ No se pudieron descargar visitas de ruta ${ruta.idRuta}`,
            );
          }
        }

        // 🔍 VERIFICACIÓN FINAL: Leer de SQLite lo que acabamos de guardar
        const rutasVerificacion = obtenerRutasLocal();
        console.log(
          "🔍 VERIFICACIÓN - Rutas en SQLite:",
          rutasVerificacion.length,
        );
        rutasVerificacion.forEach((r) => {
          const visitasGuardadas = obtenerVisitasPorRuta(r.idRuta);
          console.log(
            `   📌 Ruta ${r.idRuta} (${r.nombreRuta}): ${visitasGuardadas.length} visitas en SQLite`,
          );
        });
      }
    } catch (err: any) {
      console.log("Sin conexión, usando SQLite:", err.message);
      if (rutasLocales.length === 0) {
        setError("No hay conexión y no hay rutas guardadas localmente.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    cargarRutas(fechaSeleccionada);
  }, [fechaSeleccionada]);

  const cambiarFecha = (dias: number) => {
    const nueva = new Date(fechaSeleccionada);
    nueva.setDate(nueva.getDate() + dias);
    setFechaSeleccionada(nueva.toISOString().split("T")[0]);
  };

  return {
    rutas,
    isLoading,
    error,
    fechaSeleccionada,
    cambiarFecha,
    recargarRutas: () => cargarRutas(fechaSeleccionada),
  };
};
