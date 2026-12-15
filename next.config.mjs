import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

try {
  initOpenNextCloudflareForDev();
} catch {
  // AI Studio veya Cloudflare dışı ortamlarda sessizce geç
}

const ESKI_SAYFALAR = [
  "/dashboard",
  "/birlik-adasi",
  "/okyanus",
  "/login",
  "/register",
  "/logout",
  "/pilot",
  "/unit",
  "/sosyal-meydan",
  "/fetih-adasi",
  "/birlik-camii",
  "/liman",
  "/kutuphane",
  "/seyir-alani",
  "/darulhadis",
  "/oyun-cadiri",
  "/rihle",
  "/seyyah",
  "/ibrahim-b-ethem",
  "/student-history",
  "/yarisma-admin",
];

const TEMIZLEYICI_SWLER = [
  "/sw.js",
  "/service-worker.js",
  "/OneSignalSDKWorker.js",
  "/OneSignalSDKUpdaterWorker.js",
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  allowedDevOrigins: ["**.run.app", "**.google.com", "**.googleusercontent.com"],
  outputFileTracingIncludes: {
    "/*": ["./migrations/**/*"],
  },
  async redirects() {
    return [
      ...ESKI_SAYFALAR.map((source) => ({ source, destination: "/", permanent: false })),
      { source: "/gizlilik-politikasi", destination: "/gizlilik", permanent: false },
    ];
  },
  async headers() {
    return TEMIZLEYICI_SWLER.map((source) => ({
      source,
      headers: [
        { key: "Cache-Control", value: "no-store, no-cache, must-revalidate" },
        { key: "Service-Worker-Allowed", value: "/" },
      ],
    }));
  },
};

export default nextConfig;
