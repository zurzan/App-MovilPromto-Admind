import React, { useState, useCallback } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { verificadorApi } from "../api/verificadorApi";
import { VisitaResumen } from "../interfaces/verificador";
import { obtenerVisitasPorRuta, guardarVisitasLocal } from "../db/visitasDb";

export const useDetalleRutaViewModel = (idRuta: number) => {
  const [negocios, setNegocios] = useState<VisitaResumen[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const cargarNegocios = async () => {
    setIsLoading(true);
    setError(null);

    // 1. Cargar de SQLite
    const locales = obtenerVisitasPorRuta(idRuta);
    console.log(`📦 Visitas en SQLite para ruta ${idRuta}:`, locales.length);
    if (locales.length > 0) setNegocios(locales);

    // 2. Refrescar del backend (solo si hay internet)
    try {
      const data = await verificadorApi.getDetalleRuta(idRuta);
      if (Array.isArray(data)) {
        setNegocios(data);
        guardarVisitasLocal(data);
        console.log(
          `✅ Visitas de ruta ${idRuta} refrescadas del backend: ${data.length}`,
        );
      }
    } catch (err: any) {
      console.log(`⚠️ Sin conexión para ruta ${idRuta}, usando SQLite`);

      // 🔥 SOLUCIÓN: Solo mostrar error si NO hay datos locales
      if (locales.length === 0) {
        setError("Sin conexión y sin datos locales.");
      }
      // Si hay locales, no mostramos error, dejamos que se vean los datos de SQLite
    } finally {
      setIsLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      cargarNegocios();
    }, [idRuta]),
  );

  return { negocios, isLoading, error, recargarNegocios: cargarNegocios };
};
