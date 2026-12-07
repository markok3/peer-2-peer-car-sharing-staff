import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,

  // Features are used only through their public index.ts.
  // Inside a feature, import its own files with relative paths.
  {
    files: ["src/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/features/*/*", "!@/features/*/server"],
              message:
                "Import a feature through its public API (\"@/features/<name>\", or \"@/features/<name>/server\" for server-only parts), not its internals.",
            },
          ],
        },
      ],
    },
  },

  // View layer: components never call the HTTP client or a feature's api/ services directly.
  // They get data and actions from hooks (controller layer).
  {
    files: ["src/components/**/*.tsx", "src/features/*/components/**/*.tsx", "src/app/**/*.tsx"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/features/*/*", "!@/features/*/server"],
              message:
                "Import a feature through its public API (\"@/features/<name>\", or \"@/features/<name>/server\" for server-only parts), not its internals.",
            },
            {
              group: ["@/lib/api/*", "**/api/*", "axios"],
              message: "Components don't call APIs. Use a hook from the feature's hooks/ folder.",
            },
          ],
        },
      ],
    },
  },

  // shadcn/ui files are vendored from the registry; keep them close to upstream so updates stay easy.
  {
    files: ["src/components/ui/**/*.tsx", "src/hooks/use-mobile.ts"],
    rules: {
      "react-hooks/set-state-in-effect": "off",
      "react-hooks/purity": "off",
    },
  },

  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
]);

export default eslintConfig;
