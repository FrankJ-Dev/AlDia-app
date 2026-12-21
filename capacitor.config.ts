import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.aldia.productividad',
  appName: 'AlDía',
  webDir: 'www',
  android: { appendUserAgent: 'AlDia/0.1.0 (com.aldia.productividad)' },
};

export default config;
