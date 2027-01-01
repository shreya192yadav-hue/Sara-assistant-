import type { CapacitorConfig } from '@capacitor/cli';
const config: CapacitorConfig = {
  appId: 'com.sara.aicompanion',
  appName: 'Sara',
  webDir: 'dist',
  bundledWebRuntime: false,
  android: { allowMixedContent: false },
  ios: { contentInset: 'automatic' }
};
export default config;
