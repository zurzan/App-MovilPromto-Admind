import { db } from "./database";
import { VisitaResumen } from "../interfaces/verificador";

export const guardarVisitasLocal = (visitas: VisitaResumen[]) => {
  db.withTransactionSync(() => {
    visitas.forEach((v) => {
      db.runSync(
        `INSERT OR REPLACE INTO visitas 
         (idVisita, idNegocio, idRuta, nombreNegocio, direccion, latitud, longitud, estadoVisita, estadoSync)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Sincronizado')`,
        [
          v.idVisita,
          v.idNegocio,
          v.idRuta,
          v.nombreNegocio,
          v.direccion,
          v.latitud,
          v.longitud,
          v.estadoVisita,
        ],
      );
    });
  });
};

export const obtenerVisitasPorRuta = (idRuta: number): VisitaResumen[] => {
  const rows = db.getAllSync<any>("SELECT * FROM visitas WHERE idRuta = ?", [
    idRuta,
  ]);
  return rows.map((v) => ({
    idVisita: v.idVisita,
    idNegocio: v.idNegocio,
    idRuta: v.idRuta,
    nombreNegocio: v.nombreNegocio,
    direccion: v.direccion,
    latitud: v.latitud,
    longitud: v.longitud,
    estadoVisita: v.estadoVisita,
  }));
};

export const guardarVisitaOffline = (
  idVisita: number,
  observaciones: string,
  datosFormularioJson: string,
) => {
  db.runSync(
    `UPDATE visitas 
     SET estadoVisita = 'Completada', observaciones = ?, datosFormularioJson = ?, estadoSync = 'Pendiente'
     WHERE idVisita = ?`,
    [observaciones, datosFormularioJson, idVisita],
  );
};

export const obtenerVisitasPendientes = () => {
  return db.getAllSync<any>(
    "SELECT * FROM visitas WHERE estadoSync = 'Pendiente'",
  );
};

export const guardarEvidenciaLocal = (
  idVisita: number,
  idNegocio: number,
  urlLocal: string,
) => {
  db.runSync(
    `INSERT INTO evidencias (idVisita, idNegocio, urlLocal, estadoSync)
     VALUES (?, ?, ?, 'Pendiente')`,
    [idVisita, idNegocio, urlLocal],
  );
};
