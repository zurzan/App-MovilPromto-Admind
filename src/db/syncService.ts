import NetInfo from "@react-native-community/netinfo";
import { obtenerVisitasPendientes } from "./visitasDb";
import { verificadorApi } from "../api/verificadorApi";
import { db } from "./database";

export const iniciarSincronizacionAutomatica = () => {
  NetInfo.addEventListener((state) => {
    if (state.isConnected) {
      sincronizarPendientes();
    }
  });
};

const sincronizarPendientes = async () => {
  const pendientes = obtenerVisitasPendientes();
  for (const visita of pendientes) {
    try {
      // Subir evidencias pendientes de esa visita
      const evidencias = db.getAllSync<any>(
        "SELECT * FROM evidencias WHERE idVisita = ? AND estadoSync = 'Pendiente'",
        [visita.idVisita],
      );

      const urls: string[] = [];
      for (const ev of evidencias) {
        // Aquí subirías la foto real a R2 (o al endpoint)
        // Simulamos subiendo:
        const res = await verificadorApi.subirEvidencia(
          { uri: ev.urlLocal, type: "image/jpeg", fileName: "foto.jpg" },
          visita.idVisita,
          visita.idNegocio,
        );
        urls.push(res.url);

        db.runSync(
          "UPDATE evidencias SET estadoSync = 'Sincronizado', urlRemota = ? WHERE idEvidencia = ?",
          [res.url, ev.idEvidencia],
        );
      }

      // Finalizar visita en backend
      await verificadorApi.finalizarVisita({
        idVisita: visita.idVisita,
        idNegocio: visita.idNegocio,
        aprobado: true,
        observaciones: visita.observaciones,
        datosFormularioJson: visita.datosFormularioJson,
        urlsEvidencias: urls,
      });

      // Marcar como sincronizada
      db.runSync(
        "UPDATE visitas SET estadoSync = 'Sincronizado' WHERE idVisita = ?",
        [visita.idVisita],
      );
      console.log(`✅ Visita ${visita.idVisita} sincronizada`);
    } catch (e) {
      console.log(`⏳ Pendiente de reintento: ${visita.idVisita}`);
    }
  }
};
