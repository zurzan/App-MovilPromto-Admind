import { db } from "./database";
import { RutaResumen } from "../interfaces/verificador";

export const guardarRutasLocal = (rutas: RutaResumen[]) => {
  db.withTransactionSync(() => {
    rutas.forEach((r) => {
      db.runSync(
        `INSERT OR REPLACE INTO rutas 
         (idRuta, nombreRuta, fechaAsignacion, estado, totalNegocios, negociosCompletados, negociosPendientes)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          r.idRuta,
          r.nombreRuta,
          r.fechaAsignacion,
          r.estado,
          r.totalNegocios,
          r.negociosCompletados,
          r.negociosPendientes,
        ],
      );
    });
  });
};

export const obtenerRutasLocal = (): RutaResumen[] => {
  const rows = db.getAllSync<any>(
    "SELECT * FROM rutas ORDER BY fechaAsignacion DESC",
  );
  return rows.map((r) => ({
    idRuta: r.idRuta,
    nombreRuta: r.nombreRuta,
    fechaAsignacion: r.fechaAsignacion,
    estado: r.estado,
    totalNegocios: r.totalNegocios,
    negociosCompletados: r.negociosCompletados,
    negociosPendientes: r.negociosPendientes,
  }));
};
