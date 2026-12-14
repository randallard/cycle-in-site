import { describe, expect, it } from "vitest";
import { sitePaths } from "./paths.ts";

describe("sitePaths (ADR-0004)", () => {
  it("serves a project site under its repo's name", () => {
    expect(sitePaths({ url: null, base: null }, "randallard/cycle-in-site")).toEqual({
      base: "/cycle-in-site/",
      origin: "https://randallard.github.io/cycle-in-site/",
    });
  });
  it("serves a user site at the root", () => {
    expect(sitePaths({ url: null, base: null }, "Someone/someone.github.io")).toEqual({
      base: "/",
      origin: "https://someone.github.io/",
    });
  });
  it("takes a custom domain's address from config", () => {
    expect(sitePaths({ url: "https://blog.example.com", base: null }, "a/b")).toEqual({
      base: "/",
      origin: "https://blog.example.com/",
    });
  });
  it("lets config set the base, and works with no repo at all", () => {
    expect(sitePaths({ url: null, base: "/x/" }, undefined)).toEqual({ base: "/x/", origin: "http://localhost/x/" });
    expect(sitePaths({ url: null, base: null }, undefined)).toEqual({ base: "/", origin: "http://localhost/" });
  });
});
