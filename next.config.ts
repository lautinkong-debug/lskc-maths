import { networkInterfaces } from "node:os";
import type { NextConfig } from "next";

// App Hosting supplies the linked web app's public config during its build.
// Keep the explicit NEXT_PUBLIC_FIREBASE_* values in .env.local for emulator use.
function hostingFirebaseEnv(): NonNullable<NextConfig["env"]> | undefined {
  const raw = process.env.FIREBASE_WEBAPP_CONFIG;
  if (!raw || process.env.NEXT_PUBLIC_USE_EMULATORS === "true") return;

  const config = JSON.parse(raw) as Record<string, unknown>;
  const fields = {
    NEXT_PUBLIC_FIREBASE_API_KEY: config.apiKey,
    NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: config.authDomain,
    NEXT_PUBLIC_FIREBASE_PROJECT_ID: config.projectId,
    NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET: config.storageBucket,
    NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: config.messagingSenderId,
    NEXT_PUBLIC_FIREBASE_APP_ID: config.appId,
  };
  for (const [name, value] of Object.entries(fields)) {
    if (typeof value !== "string" || !value) {
      throw new Error(`App Hosting web config is missing ${name}.`);
    }
  }
  return fields as Record<keyof typeof fields, string>;
}

const nextConfig: NextConfig = {
  env: hostingFirebaseEnv(),
  outputFileTracingIncludes: {
    "/apps/circle-properties/classroom": ["./out/circle-properties/Circle-Lab.html"],
  },
  // Keep the local classroom preview free of the floating developer menu.
  // Next.js still reports compile and runtime errors.
  devIndicators: false,
  // `npm run dev` only: let an iPad or another computer on the same Wi-Fi
  // open the preview through this computer's network address. Read when the
  // server starts, so a new Wi-Fi needs a restart. No effect on the live site.
  allowedDevOrigins: lanAddresses(),
};

function lanAddresses(): string[] {
  return Object.values(networkInterfaces())
    .flat()
    .filter((net) => net && net.family === "IPv4" && !net.internal)
    .map((net) => net!.address);
}

export default nextConfig;
