import { registerRootComponent } from "expo";
import App from "./App";

// registerRootComponent llama a AppRegistry.registerComponent('main', () => App);
// Asegura que el entorno esté configurado correctamente tanto en Expo Go como en un build nativo.
registerRootComponent(App);
