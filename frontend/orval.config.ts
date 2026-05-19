import { defineConfig } from "orval";

export default defineConfig({
  backend: {
    input: {
      target: "http://localhost:8080/v3/api-docs",
    },
    output: {
      target: "./src/api/generated.ts",
      schemas: "./src/api/model",
      client: "fetch",
      baseUrl: "",
      override: {
        mutator: {
          path: "./src/api/fetcher.ts",
          name: "customFetch",
        },
      },
    },
  },
});
