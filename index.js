import 'react-native-url-polyfill/auto';
import { registerRootComponent } from 'expo';

import App from './App';

// registerRootComponent appelle AppRegistry.registerComponent("main", () => App)
// C'est la méthode officielle Expo, elle gère le nom "main" automatiquement.
registerRootComponent(App);