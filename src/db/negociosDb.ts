import { db } from "./database";
import { NegocioFicha } from "../interfaces/verificador";

export const guardarNegocioLocal = (negocio: NegocioFicha) => {
  db.runSync(
    `INSERT OR REPLACE INTO negocios 
     (idNegocio, nombre, direccion, telefono, categoria, fotoPortada1, fotoPortada2, fotoPortada3, urlsDocumentosKyc)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      negocio.idNegocio,
      negocio.nombre,
      negocio.direccion,
      negocio.telefono,
      negocio.categoria,
      negocio.fotoPortada1,
      negocio.fotoPortada2,
      negocio.fotoPortada3,
      JSON.stringify(negocio.urlsDocumentosKyc),
    ],
  );
};

export const obtenerNegocioLocal = (idNegocio: number): NegocioFicha | null => {
  const row = db.getFirstSync<any>(
    "SELECT * FROM negocios WHERE idNegocio = ?",
    [idNegocio],
  );
  if (!row) return null;

  return {
    idNegocio: row.idNegocio,
    nombre: row.nombre,
    direccion: row.direccion,
    telefono: row.telefono,
    categoria: row.categoria,
    fotoPortada1: row.fotoPortada1,
    fotoPortada2: row.fotoPortada2,
    fotoPortada3: row.fotoPortada3,
    urlsDocumentosKyc: JSON.parse(row.urlsDocumentosKyc || "[]"),
  };
};
