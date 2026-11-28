// Anti-regression contract: every registered effect's option schema stays
// coherent, so hosts can render forms and persist values without special
// cases. Run with `bun test`.
import {describe, expect, test} from "bun:test";
import {EFFECTS} from "./registry.ts";

const hexColor = /^#[0-9a-f]{6}$/;

describe("registry", () => {
  test("effect labels are unique", () => {
    const labels = Object.values(EFFECTS).map((def) => def.label);
    expect(new Set(labels).size).toBe(labels.length);
  });

  test("every effect has a group and a create function", () => {
    for (const def of Object.values(EFFECTS)) {
      expect(typeof def.group).toBe("string");
      expect(typeof def.create).toBe("function");
    }
  });

  test("option specs are internally consistent", () => {
    for (const def of Object.values(EFFECTS)) {
      for (const spec of def.options) {
        if (spec.kind === "number") {
          expect(spec.default).toBeGreaterThanOrEqual(spec.min ?? -Infinity);
          expect(spec.default).toBeLessThanOrEqual(spec.max ?? Infinity);
          if (spec.integer === true)
            expect(Number.isInteger(spec.default)).toBe(true);
        }
        if (spec.kind === "color" && spec.default !== null)
          expect(spec.default).toMatch(hexColor);
        if (spec.kind === "select" && Array.isArray(spec.entries)) {
          // Entries may be flat or grouped; either way the default must name
          // a real value. Function entries depend on live values, so only
          // static ones are checked here.
          const values = spec.entries.flatMap((entry) => "value" in entry
            ? [entry.value]
            : entry.entries.map((grouped) => grouped.value));
          expect(values).toContain(spec.default);
        }
        if (spec.kind === "action")
          expect(spec.label.length).toBeGreaterThan(0);
      }
    }
  });
});
