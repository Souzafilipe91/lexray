import { defineConfig } from "vitest/config";
import path from "path";

const templateRoot = path.resolve(import.meta.dirname);

export default defineConfig({
  root: templateRoot,
  resolve: {
    alias: {
      "@": path.resolve(templateRoot, "client", "src"),
      "@shared": path.resolve(templateRoot, "shared"),
      "@assets": path.resolve(templateRoot, "attached_assets"),
    },
  },
  test: {
    environment: "node",
    // The SDK is mocked in tests; the client only checks that a key exists
    env: { ANTHROPIC_API_KEY: "test-key" },
    include: ["server/**/*.test.ts", "server/**/*.spec.ts"],
  },
});
