import { defineConfig, triggers } from "cf/config";

export default defineConfig({
  worker: {
    name: "postcardpop",
    compatibilityDate: "2026-12-04",
    workersDev: false,
    previewUrls: false,
    triggers: [
      triggers.fetch({
        pattern: "postcardpop.briansunter.com/*",
        zone: "briansunter.com",
      }),
    ],
    assets: { notFoundHandling: "single-page-application" },
    observability: {
      enabled: true,
      headSamplingRate: 1,
      logs: { enabled: true, headSamplingRate: 0.1, invocationLogs: true },
      traces: { enabled: true, headSamplingRate: 0.05 },
    },
  },
});
