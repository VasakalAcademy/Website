import { describe, it, afterEach } from "node:test";
import assert from "node:assert/strict";
import { isWinterSeason, isChristmasWishSeason } from "../src/data/christmasSchedule.js";
import { isDiwaliSeason, DIWALI_MAIN_DATES } from "../src/data/diwaliSchedule.js";

const originalWindow = globalThis.window;
const originalLocalStorage = globalThis.localStorage;

const mockBrowser = (search = "", storage = {}) => {
  globalThis.window = { location: { search } };
  globalThis.localStorage = {
    getItem: (key) => (key in storage ? storage[key] : null)
  };
};

afterEach(() => {
  if (originalWindow === undefined) {
    delete globalThis.window;
  } else {
    globalThis.window = originalWindow;
  }
  if (originalLocalStorage === undefined) {
    delete globalThis.localStorage;
  } else {
    globalThis.localStorage = originalLocalStorage;
  }
});

describe("Winter snowfall schedule", () => {
  it("is active during December and January and inactive outside winter", () => {
    assert.equal(isWinterSeason(new Date("2026-11-30T12:00:00+05:30")), false);
    assert.equal(isWinterSeason(new Date("2026-12-01T00:05:00+05:30")), true);
    assert.equal(isWinterSeason(new Date("2026-12-21T15:00:00+05:30")), true);
    assert.equal(isWinterSeason(new Date("2027-01-31T23:55:00+05:30")), true);
    assert.equal(isWinterSeason(new Date("2027-02-01T00:05:00+05:30")), false);
  });

  it("supports ?snow=true, ?winter=true, and explicit ?snow=false / ?winter=false overrides", () => {
    mockBrowser("?snow=true");
    assert.equal(isWinterSeason(new Date("2026-06-15T12:00:00+05:30")), true);

    mockBrowser("?winter=true");
    assert.equal(isWinterSeason(new Date("2026-07-01T12:00:00+05:30")), true);

    mockBrowser("?snow=false");
    assert.equal(isWinterSeason(new Date("2026-12-24T12:00:00+05:30")), false);

    mockBrowser("?winter=false");
    assert.equal(isWinterSeason(new Date("2026-12-24T12:00:00+05:30")), false);
  });

  it("handles blocked localStorage (SecurityError) and invalid dates without crashing", () => {
    globalThis.window = { location: { search: "" } };
    globalThis.localStorage = {
      getItem: () => {
        throw new Error("SecurityError: access denied");
      }
    };
    assert.equal(isWinterSeason(new Date("2026-12-24T12:00:00+05:30")), true);
    assert.equal(isChristmasWishSeason(new Date("2026-12-24T12:00:00+05:30")), true);
    assert.equal(typeof isWinterSeason(new Date("invalid")), "boolean");
    assert.equal(typeof isChristmasWishSeason(new Date("invalid")), "boolean");
  });
});

describe("Christmas wish schedule (Dec 23 – Dec 25)", () => {
  it("is strictly active from December 23 through December 25 inclusive", () => {
    assert.equal(isChristmasWishSeason(new Date("2026-12-21T12:00:00+05:30")), false);
    assert.equal(isChristmasWishSeason(new Date("2026-12-22T23:59:00+05:30")), false);
    assert.equal(isChristmasWishSeason(new Date("2026-12-23T00:00:00+05:30")), true);
    assert.equal(isChristmasWishSeason(new Date("2026-12-24T12:00:00+05:30")), true);
    assert.equal(isChristmasWishSeason(new Date("2026-12-25T23:59:00+05:30")), true);
    assert.equal(isChristmasWishSeason(new Date("2026-12-26T00:00:00+05:30")), false);
  });

  it("supports ?christmas=true preview and ?christmas=false disable overrides", () => {
    mockBrowser("?christmas=true");
    assert.equal(isChristmasWishSeason(new Date("2026-05-10T12:00:00+05:30")), true);
    assert.equal(isWinterSeason(new Date("2026-05-10T12:00:00+05:30")), true);

    mockBrowser("?christmas=false");
    assert.equal(isChristmasWishSeason(new Date("2026-12-24T12:00:00+05:30")), false);
  });
});

describe("Diwali schedule", () => {
  it("is active on Diwali day and the day before Diwali in 2026", () => {
    assert.deepEqual(DIWALI_MAIN_DATES[2026], ["2026-11-08"]);
    assert.equal(isDiwaliSeason(new Date("2026-11-06T23:59:00+05:30")), false);
    assert.equal(isDiwaliSeason(new Date("2026-11-07T00:05:00+05:30")), true);
    assert.equal(isDiwaliSeason(new Date("2026-11-08T12:00:00+05:30")), true);
    assert.equal(isDiwaliSeason(new Date("2026-11-09T00:05:00+05:30")), false);
  });

  it("supports ?diwali=true preview override", () => {
    mockBrowser("?diwali=true");
    assert.equal(isDiwaliSeason(new Date("2026-03-10T12:00:00+05:30")), true);
  });
});
