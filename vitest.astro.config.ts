/// <reference types="vitest/config" />
import { getViteConfig } from "astro/config";

export default getViteConfig({
    test: {
        name: "astro",
        env: { TZ: "Europe/Oslo" },
        globals: true,
        environment: "node",
        include: ["test/unittest/**/*.astro.test.ts"],
    },
});
