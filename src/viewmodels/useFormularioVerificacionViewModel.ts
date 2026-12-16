import { useState } from "react";
import { Alert } from "react-native";
import * as ImagePicker from "expo-image-picker";
import NetInfo from "@react-native-community/netinfo";
import { verificadorApi } from "../api/verificadorApi";
import { guardarVisitaOffline, guardarEvidenciaLocal } from "../db/visitasDb";

export const useFormularioVerificacionViewModel = (
  idNegocio: number,
  idVisita: number,
  idRuta: number,
  navigation: any
) => {
  const [fotos, setFotos] = useState<any[]>([]);
  const [observaciones, setObservaciones] = useState("");
  const [motivoRechazo, setMotivoRechazo] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const [formulario, setFormulario] = useState({
    localExiste: true,
    direccionCoincide: true,
    documentosOk: true,
    duenoPresente: true,
    condicionesOk: true,
  });

  const tomarFoto = async () => {
    const result = await ImagePicker.launchCameraAsync({ quality: 0.5 });
    if (!result.canceled) {
      setFotos([...fotos, result.assets[0]]);
    }
  };

  const finalizar = async (aprobado: boolean) => {
    if (!aprobado && !motivoRechazo) {
      Alert.alert("Error", "Debe indicar el motivo del rechazo.");
      return;
    }

    setIsLoading(true);

    // 🔥 Verificamos si hay conexión a internet
    const netInfo = await NetInfo.fetch();
    const hayInternet = netInfo.isConnected ?? false;

    try {
      const datosFormularioJson = JSON.stringify(formulario);

      if (hayInternet) {
        // ============================================================
        // ✅ MODO ONLINE: Subir todo al backend
        // ============================================================
        const urlsEvidencias: string[] = [];
        for (const foto of fotos) {
          const res = await verificadorApi.subirEvidencia(foto, idVisita, idNegocio);
          urlsEvidencias.push(res.url);
        }

        await verificadorApi.finalizarVisita({
          idVisita,
          idNegocio,
          aprobado,
          observaciones,
          motivoRechazo: aprobado ? undefined : motivoRechazo,
          datosFormularioJson,
          urlsEvidencias,
        });

        // Guardamos en SQLite como sincronizado (para consultas offline)
        guardarVisitaOffline(idVisita, observaciones, datosFormularioJson);

        Alert.alert("Éxito", "Verificación guardada correctamente.");
        navigation.navigate("DetalleRuta", { idRuta });

      } else {
        // ============================================================
        // 📴 MODO OFFLINE: Guardar todo en SQLite
        // ============================================================
        for (const foto of fotos) {
          guardarEvidenciaLocal(idVisita, idNegocio, foto.uri);
        }
        guardarVisitaOffline(idVisita, observaciones, datosFormularioJson);

        Alert.alert(
          "Guardado Offline",
          "Sin conexión. La verificación se guardó localmente y se subirá automáticamente cuando recuperes señal.",
          [{ text: "OK", onPress: () => navigation.navigate("DetalleRuta", { idRuta }) }]
        );
      }

    } catch (err: any) {
      console.log("Error al finalizar:", err);
      Alert.alert(
        "Error",
        err.response?.data?.mensaje || "No se pudo guardar la verificación."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return {
    fotos,
    tomarFoto,
    observaciones,
    setObservaciones,
    motivoRechazo,
    setMotivoRechazo,
    formulario,
    setFormulario,
    isLoading,
    finalizar,
  };
};