import {defineConfig} from "eslint/config"; // eslint-disable-line
import tseslint from "typescript-eslint";
import stylistic from "@stylistic/eslint-plugin";
import importPlugin from "eslint-plugin-import";
import personal from "@rprtr258/eslint-rules";

export default defineConfig([
  {
    ignores: ["**/dist/", "**/node_modules/"],
  },
  {
    // snow-js sources: strict house style, type-checked against tsconfig.json.
    // noita/ uses a lighter ruleset below.
    files: ["**/*.ts", "*.ts"],
    ignores: ["noita/**"],
    languageOptions: {
      parserOptions: {
        parser: tseslint.parser,
        project: ["./tsconfig.json"],
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  ...tseslint.configs.recommendedTypeChecked.map((config) => ({
    ...config,
    ignores: ["noita/**"],
  })),
  {
    files: ["**/*.ts", "*.ts"],
    ignores: ["noita/**"],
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
      "@typescript-eslint/consistent-type-assertions": ["error", {
        assertionStyle: "never",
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
  {
    // noita: the ported sources are strictly typed, so an explicit `any` is a
    // lint error; this is the only rule noita enforces for now.
    files: ["noita/src/**/*.ts", "noita/scripts/**/*.ts"],
    plugins: {"@typescript-eslint": tseslint.plugin},
    languageOptions: {parser: tseslint.parser},
    rules: {"@typescript-eslint/no-explicit-any": "error"},
  },
]);
