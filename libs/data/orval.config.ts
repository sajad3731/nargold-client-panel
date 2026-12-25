import { defineConfig } from "orval";

/**
 * OpenAPI 3.1 describes multipart file fields with `contentMediaType`, which orval
 * types as `string`. Map them back to `format: binary` so they generate as `Blob`.
 */
const markBinaryContent = (node: unknown): void => {
  if (Array.isArray(node)) {
    node.forEach(markBinaryContent);
    return;
  }
  if (!node || typeof node !== "object") return;
  const schema = node as Record<string, unknown>;
  if (schema.type === "string" && schema.contentMediaType === "application/octet-stream") {
    schema.format = "binary";
    delete schema.contentMediaType;
  }
  Object.values(schema).forEach(markBinaryContent);
};

export default defineConfig({
  nargoldApi: {
    input: {
      target: "./api.yaml",
      override: {
        transformer: (spec) => {
          markBinaryContent(spec);
          return spec;
        },
      },
    },
    output: {
      mode: "single",
      target: "./src/generated/api.ts",
      schemas: "./src/generated/model",
      client: "react-query",
      httpClient: "fetch",
      baseUrl: "",
      override: {
        mutator: {
          path: "./src/custom-fetch.ts",
          name: "customFetch",
        },
        query: {
          useQuery: true,
          useMutation: true,
          useInfinite: false,
        },
        fetch: {
          forceSuccessResponse: true,
        },
      },
    },
  },
});
