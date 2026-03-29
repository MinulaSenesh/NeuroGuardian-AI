import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.minulasenesh.neuroguardian',
  appName: 'NeuroGuardian',
  webDir: 'out',
  android: {
    allowMixedContent: true
  },
  server: {
    androidScheme: 'https',
    hostname: 'localhost'
  },
  plugins: {
    CapacitorHttp: {
      enabled: true
    }
  }
};

export default config;
