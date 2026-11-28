import js from "@eslint/js";
import {defineConfig} from "eslint/config"; // eslint-disable-line
import globals from "globals";
import tseslint from "typescript-eslint";
import stylistic from "@stylistic/eslint-plugin";
import importPlugin from "eslint-plugin-import";
import personal from "@rprtr258/eslint-rules";

export default defineConfig([
  {
    files: ["**/*.{ts}"],
    plugins: {js},
    extends: ["js/recommended"],
    languageOptions: {globals: globals.browser},
  },
  tseslint.configs.recommendedTypeChecked,
  {
    files: ["**/*.ts", "*.ts"],
    languageOptions: {
      parserOptions: {
        parser: tseslint.parser,
        project: ["./tsconfig.json"],
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  {
    plugins: {
      "@stylistic": stylistic,
      import: importPlugin,
      "@rprtr258": personal,
    },
    rules: {
      "@rprtr258/comment-hygiene": "error",
      "@rprtr258/no-boolean-literal-compare": "error",
      "@rprtr258/no-import-cycles": "error",
      "@rprtr258/no-restating-comments": "error",
      "@rprtr258/no-unused-class-members": "error",
      "@stylistic/list-style": ["error", {
        empty: "ignore",
        singleLine: {"spacing": "never"},
        multiLine: {"minItems": 0},
        // the rule's defaultOptions force "always" spacing inside "{}";
        // this repo's house style is compact braces, so re-pin it here.
        overrides: {"{}": {singleLine: {"spacing": "never"}}},
      }],
      "@stylistic/comma-dangle": ["error", "always-multiline"],
      "@stylistic/semi": ["error", "always"],
      "@stylistic/member-delimiter-style": ["error", {
        multiline: {delimiter: "comma", requireLast: true},
        singleline: {delimiter: "comma", requireLast: false},
      }],
      "import/extensions": ["error", "always"],
      "import/no-cycle": "error",
      "@typescript-eslint/no-unused-vars": ["error", {
        argsIgnorePattern: "^_",
      }],
      "@typescript-eslint/strict-boolean-expressions": ["error", {
        allowNumber: false,
        allowString: false,
      }],
      "no-restricted-syntax": ["error", {
        selector: "CallExpression[callee.property.name='forEach']",
        message: "forEach is prohibited. Use for..of or functional methods with value return.",
      }, {
        selector: "TSInterfaceDeclaration",
        message: "interface is prohibited; use a type alias.",
      }, {
        selector: "TSDeclareFunction",
        message: "Function overloads are prohibited; use a single signature.",
      }, {
        selector: "TSEmptyBodyFunctionExpression",
        message: "Method overloads are prohibited; use a single signature.",
      }],
    },
  },
]);
