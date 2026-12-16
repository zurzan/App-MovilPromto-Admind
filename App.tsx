import { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { SplashView } from './src/views/General/SplashView'; // 🔥 NUEVA
import { LoginView } from './src/views/General/LoginView';
import { MisRutasView } from './src/views/Verificador/MisRutasView';
import { DetalleRutaView } from './src/views/Verificador/DetalleRutaView';
import { FichaNegocioView } from './src/views/Verificador/FichaNegocioView';
import { FormularioVerificacionView } from './src/views/Verificador/FormularioVerificacionView';

import { initDatabase } from './src/db/database';
import { iniciarSincronizacionAutomatica } from './src/db/syncService';

const Stack = createNativeStackNavigator();

export default function App() {
  useEffect(() => {
    initDatabase();
    iniciarSincronizacionAutomatica();
  }, []);

  return (
    <NavigationContainer>
      <Stack.Navigator 
        initialRouteName="Splash"
        screenOptions={{
          headerStyle: { backgroundColor: '#121212' },
          headerTintColor: '#ffffff',
          headerTitleStyle: { fontWeight: 'bold' },
        }}
      >
        <Stack.Screen name="Splash" component={SplashView} options={{ headerShown: false }} />
        <Stack.Screen name="Login" component={LoginView} options={{ headerShown: false }} />
        <Stack.Screen name="MisRutas" component={MisRutasView} options={{ title: 'Mis Rutas' }} />
        <Stack.Screen name="DetalleRuta" component={DetalleRutaView} options={{ title: 'Negocios a Visitar' }} />
        <Stack.Screen name="FichaNegocio" component={FichaNegocioView} options={{ title: 'Ficha del Negocio' }} />
        <Stack.Screen name="FormularioVerificacion" component={FormularioVerificacionView} options={{ title: 'Verificación' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}