import * as SQLite from "expo-sqlite";

export const db = SQLite.openDatabaseSync("promto_admin.db");

export const initDatabase = () => {
  db.execSync("PRAGMA foreign_keys = ON;");

  db.execSync(`
    CREATE TABLE IF NOT EXISTS rutas (
      idRuta INTEGER PRIMARY KEY,
      nombreRuta TEXT,
      fechaAsignacion TEXT,
      estado TEXT,
      totalNegocios INTEGER,
      negociosCompletados INTEGER,
      negociosPendientes INTEGER
    );

    CREATE TABLE IF NOT EXISTS visitas (
      idVisita INTEGER PRIMARY KEY,
      idNegocio INTEGER,
      idRuta INTEGER NOT NULL,
      nombreNegocio TEXT,
      direccion TEXT,
      latitud REAL,
      longitud REAL,
      estadoVisita TEXT,
      observaciones TEXT,
      datosFormularioJson TEXT,
      estadoSync TEXT DEFAULT 'Sincronizado',
      FOREIGN KEY (idRuta) REFERENCES rutas(idRuta) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS evidencias (
      idEvidencia INTEGER PRIMARY KEY AUTOINCREMENT,
      idVisita INTEGER NOT NULL,
      idNegocio INTEGER,
      urlLocal TEXT,
      urlRemota TEXT,
      estadoSync TEXT DEFAULT 'Pendiente',
      FOREIGN KEY (idVisita) REFERENCES visitas(idVisita) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS negocios (
      idNegocio INTEGER PRIMARY KEY,
      nombre TEXT,
      direccion TEXT,
      telefono TEXT,
      categoria TEXT,
      fotoPortada1 TEXT,
      fotoPortada2 TEXT,
      fotoPortada3 TEXT,
      urlsDocumentosKyc TEXT
    );
  `);
};
