import { defineConfig } from "@playwright/test";
import base from "./playwright.config";

/** Live learner walkthrough against the deployed site (real DNS, real Grok/Kimi pages). BASE_URL is required. */
export default defineConfig({
  ...base,
  testDir: "tests/live",
  retries: 0,
  timeout: 180_000,
  webServer: undefined,
  projects: base.projects!.filter((p) => p.name === "s25fe"),
});
