import { useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import apiClient from "../api/config";

export const useLoginViewModel = (navigation: any) => {
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const iniciarSesion = async () => {
    if (!correo || !password) {
      setError("Por favor, llena todos los campos.");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await apiClient.post("/admin/auth/login", {
        correo,
        password,
      });

      const { token, cargo } = response.data;

      console.log("✅ LOGIN EXITOSO. Token recibido:", token);

      // 🔥 Limpiamos el token viejo y guardamos el nuevo
      await AsyncStorage.removeItem("@promto_token");
      await AsyncStorage.setItem("@promto_token", token);
      await AsyncStorage.setItem("@promto_cargo", cargo);

      if (cargo === "Verificador") {
        navigation.replace("MisRutas");
      } else {
        setError("Cargo no implementado aún.");
      }
    } catch (err: any) {
      console.log("🔴 ERROR DE LOGIN:", err.response?.data || err.message);
      setError(err.response?.data || "Error de conexión con el servidor.");
    } finally {
      setIsLoading(false);
    }
  };

  return {
    correo,
    setCorreo,
    password,
    setPassword,
    isLoading,
    error,
    iniciarSesion,
  };
};
