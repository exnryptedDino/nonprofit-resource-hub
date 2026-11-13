import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
      "server-only": path.resolve(__dirname, "tests/stubs/server-only.ts"),
      // Vitest resolves the Node Prisma client; the app uses the WASM entry
      // for the Worker/Webpack build.
      "@prisma/client/wasm": path.resolve(
        __dirname,
        "node_modules/@prisma/client/default.js",
      ),
    },
  },
  test: {
    environment: "node",
    globalSetup: ["./tests/global-setup.ts"],
    setupFiles: ["./tests/setup.ts"],
    env: {
      DATABASE_URL: "file:./test-cms.db",
      BETTER_AUTH_SECRET: "test-only-secret-not-used-for-authentication",
      MEDIA_STORAGE_DIR: "./storage/test-uploads",
    },
    fileParallelism: false,
    include: ["tests/**/*.test.ts"],
  },
});
