import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vitest/config";

// Tests run in Node, so the app's Vite config (React plugin, dev server) is
// not needed. Only the `@` alias has to match.
export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  test: {
    include: ["src/**/*.test.ts"],
    environment: "node",
  },
});
