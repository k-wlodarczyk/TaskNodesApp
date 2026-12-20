import type { Locator, Page } from "@playwright/test";

export class LoginPage {
  readonly page: Page;
  readonly signInBtn: Locator;

  constructor(page: Page) {
    this.page = page;
    this.signInBtn = page.getByRole("button", { name: "Sign in with Google" });
  }
}