import type { CapacitorConfig } from "@capacitor/cli";

/**
 * Native Android shell for PH Golf Tour.
 * `webDir` is the Next.js static export produced by `npm run build:static`
 * (NEXT_EXPORT=1 next build → out/). The app is fully offline-capable:
 * every screen, the quote estimator and saved trip plans work from
 * localStorage with no backend.
 */
const config: CapacitorConfig = {
  appId: "com.phgolftour.app",
  appName: "PH Golf Tour",
  webDir: "out",
  server: {
    androidScheme: "https",
  },
  backgroundColor: "#123B2A",
  android: {
    backgroundColor: "#123B2A",
    allowMixedContent: false,
  },
};

export default config;
