import path from "path";
import { configDefaults, defineConfig } from "vitest/config";

export default defineConfig({
    test: {
        projects: [
            {
                extends: true,
                test: {
                    name: "unit",
                    env: { TZ: "Europe/Oslo" },
                    globals: true,
                    environment: "jsdom",
                    setupFiles: "./setupTests.ts",
                    include: ["test/unittest/**/*.test.{ts,tsx}"],
                    exclude: [...configDefaults.exclude, "test/unittest/**/*.astro.test.ts"],
                },
            },
            "./vitest.astro.config.ts",
        ],
    },
    resolve: {
        alias: {
            "@src": path.resolve(__dirname, "./src"),
        },
    },
});
