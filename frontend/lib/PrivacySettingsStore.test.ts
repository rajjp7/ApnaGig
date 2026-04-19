import { describe, it, expect, beforeEach, afterEach } from "vitest";

import {
  filterPredicates,
  __resetPrivacySettingsStoreForTests,
  updateSetting,
  type Predicate,
} from "./PrivacySettingsStore";

describe("filterPredicates", () => {
  beforeEach(() => {
    __resetPrivacySettingsStoreForTests();
  });

  afterEach(() => {
    __resetPrivacySettingsStoreForTests();
  });

  it("moves income predicates to restricted when income_visible is false", () => {
    updateSetting("income_visible", false);

    const predicates: Predicate[] = [
      { credential_type: "income", operator: "gte", value: 1000 },
      { credential_type: "platform_rating", operator: "gte", value: 4 },
    ];

    const { allowed, restricted } = filterPredicates(predicates);

    expect(restricted).toHaveLength(1);
    expect(restricted[0].credential_type).toBe("income");
    expect(allowed).toHaveLength(1);
    expect(allowed[0].credential_type).toBe("platform_rating");
  });

  it("lets income predicates pass through when income_visible is true", () => {
    updateSetting("income_visible", true);

    const predicates: Predicate[] = [{ credential_type: "income", operator: "gte", value: 500 }];

    const { allowed, restricted } = filterPredicates(predicates);

    expect(restricted).toHaveLength(0);
    expect(allowed).toEqual(predicates);
  });

  it("does not restrict mapped non-income types when their toggles are off (phase 1 pass-through)", () => {
    updateSetting("ratings_visible", false);

    const predicates: Predicate[] = [
      { credential_type: "platform_rating", operator: "gte", value: 4 },
    ];

    const { allowed, restricted } = filterPredicates(predicates);

    expect(restricted).toHaveLength(0);
    expect(allowed).toEqual(predicates);
  });
});
