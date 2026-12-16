import { useState, useEffect } from "react";
import { verificadorApi } from "../api/verificadorApi";
import { NegocioFicha } from "../interfaces/verificador";
import { obtenerNegocioLocal, guardarNegocioLocal } from "../db/negociosDb";

export const useFichaNegocioViewModel = (
  idNegocio: number,
  idVisita: number,
) => {
  const [negocio, setNegocio] = useState<NegocioFicha | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const cargarFicha = async () => {
    setIsLoading(true);
    setError(null);

    // 1. Cargar de SQLite primero
    const local = obtenerNegocioLocal(idNegocio);
    if (local) {
      setNegocio(local);
      console.log(`📦 Ficha cargada de SQLite: ${local.nombre}`);
    }

    // 2. Intentar refrescar del backend
    try {
      const data = await verificadorApi.getFichaNegocio(idNegocio, idVisita);
      setNegocio(data);
      guardarNegocioLocal(data);
      console.log(`✅ Ficha refrescada del backend: ${data.nombre}`);
    } catch (err: any) {
      console.log("Sin conexión, usando ficha local:", err.message);
      if (!local) {
        setError("Sin conexión y sin ficha guardada localmente.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    cargarFicha();
  }, [idNegocio, idVisita]);

  return { negocio, isLoading, error };
};
