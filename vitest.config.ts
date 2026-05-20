import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@idelrpg/core": path.resolve(__dirname, "packages/core/src"),
      "@idelrpg/scoring": path.resolve(__dirname, "packages/scoring/src"),
      "@idelrpg/storage": path.resolve(__dirname, "packages/storage/src"),
      "@idelrpg/validation": path.resolve(__dirname, "packages/validation/src"),
      "@idelrpg/mcp-server": path.resolve(__dirname, "packages/mcp-server/src")
    }
  },
  test: {
    include: ["packages/**/*.test.ts"]
  }
});
