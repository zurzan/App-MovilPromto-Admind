import apiClient from "./config";
import {
  RutaResumen,
  VisitaResumen,
  NegocioFicha,
  FinalizarVerificacionRequest,
} from "../interfaces/verificador";

export const verificadorApi = {
  // 🔥 AHORA RECIBE LA FECHA EN FORMATO ISO (Ej: 2026-12-10T17:04:20.314Z)
  getMisRutas: async (fecha?: string): Promise<RutaResumen[]> => {
    // Si fecha es "2026-12-10", lo convertimos a un objeto Date real de JS
    const fechaObj = fecha ? new Date(fecha + "T12:00:00Z") : new Date();
    const body = { fecha: fechaObj.toISOString() };

    // Petición real a la nube
    const response = await apiClient.post("/admin/verificador/mis-rutas", body);
    return response.data;
  },

  getDetalleRuta: async (idRuta: number): Promise<VisitaResumen[]> => {
    const response = await apiClient.post("/admin/verificador/detalle-ruta", {
      idRuta,
    });
    return response.data;
  },

  getFichaNegocio: async (
    idNegocio: number,
    idVisita: number,
  ): Promise<NegocioFicha> => {
    const response = await apiClient.post("/admin/verificador/ficha-negocio", {
      idNegocio,
      idVisita,
    });
    return response.data;
  },

  subirEvidencia: async (foto: any, idVisita: number, idNegocio: number) => {
    const formData = new FormData();
    formData.append("foto", {
      uri: foto.uri,
      type: foto.type || "image/jpeg",
      name: foto.fileName || "evidencia.jpg",
    } as any);
    formData.append("idVisita", idVisita.toString());
    formData.append("idNegocio", idNegocio.toString());

    const response = await apiClient.post(
      "/admin/verificador/subir-evidencia",
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
      },
    );
    return response.data;
  },

  finalizarVisita: async (data: FinalizarVerificacionRequest) => {
    const response = await apiClient.post(
      "/admin/verificador/finalizar-visita",
      data,
    );
    return response.data;
  },
};
