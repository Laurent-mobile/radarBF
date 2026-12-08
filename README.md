# RadarAlert BF 📷

Application mobile de signalement de caméras routières au Burkina Faso.

## Fonctionnalités
- Carte interactive avec marqueurs de caméras
- Signalement communautaire de nouvelles caméras
- Alertes vocales de proximité
- Abonnement premium via SasPay (Orange Money / Moov Money)
- Authentification Supabase

## Stack technique
- React Native 0.73 + Expo SDK 50
- Supabase (Auth, Database, Edge Functions)
- react-native-maps (Google Maps)
- SasPay API (paiement mobile)

## Installation
\`\`\`bash
npm install
cd android && ./gradlew assembleRelease
\`\`\`

## Variables d'environnement
Créez un fichier `.env` à la racine :
\`\`\`
SUPABASE_URL=https://fbtxlatmnotmtxwegfno.supabase.co
SUPABASE_ANON_KEY=your_anon_key
SASPAY_API_KEY=sk_test_xxx
SASPAY_BASE_URL=https://sandbox.saspay.me/api/v1
\`\`\`
