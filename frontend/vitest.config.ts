import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    css: true,
    globals: true,
    exclude: ["e2e/**", "node_modules/**", "dist/**"],
    coverage: {
      include: ["src/**/*.{ts,tsx}"],
      exclude: [
        "src/main.tsx", // Browser bootstrap is exercised by Playwright, not jsdom.
        "src/**/*.d.ts", // Type declarations have no runtime behaviour.
        "src/test/**", // Test-server and setup infrastructure are not application code.
      ],
    },
  },
});
