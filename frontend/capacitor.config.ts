import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.minulasenesh.neuroguardian',
  appName: 'NeuroGuardian',
  webDir: 'public',
  server: {
    url: 'https://neuro-guardian-ai.vercel.app',
    cleartext: true
  }
};

export default config;
