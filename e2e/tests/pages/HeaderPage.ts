import type { Locator, Page } from "@playwright/test";

export class HeaderPage {
  readonly page: Page;
  readonly header: Locator;
  readonly signOutBtn: Locator;

  constructor(page: Page) {
    this.page = page;
    this.header = page.getByRole("banner");
    this.signOutBtn = this.header.getByRole("button", { name: "Sign out" });
  }
}