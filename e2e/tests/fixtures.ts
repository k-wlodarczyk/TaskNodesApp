import { test as base } from "@playwright/test";
import { signIn } from "../support/auth";

export const test = base.extend({
  page: async ({ page }, use) => {
    await signIn(page);
    await use(page);
  },
});

export { expect } from "@playwright/test";