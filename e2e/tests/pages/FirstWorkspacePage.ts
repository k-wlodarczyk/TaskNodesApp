import type { Locator, Page } from "@playwright/test";

export class FirstWorkspacePage {
  readonly page: Page;
  readonly heading: Locator;
  readonly nameInput: Locator;
  readonly createBtn: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole("heading", {
      name: "Create your first workspace",
    });
    this.nameInput = page.getByLabel("Name (required)");
    this.createBtn = page.getByRole("button", { name: "Create workspace" });
  }

  async create(name: string) {
    await this.nameInput.fill(name);
    await this.createBtn.click();
  }
}
