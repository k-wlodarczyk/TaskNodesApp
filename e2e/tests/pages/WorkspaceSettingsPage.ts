import type { Locator, Page } from "@playwright/test";

export class WorkspaceSettingsPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly backLink: Locator;
  readonly nameInput: Locator;
  readonly saveBtn: Locator;
  readonly status: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole("heading", { name: "Workspace settings" });
    this.backLink = page.getByRole("link", { name: "Back" });
    this.nameInput = page.getByLabel("Name (required)");
    this.saveBtn = page.getByRole("button", { name: "Save changes" });
    this.status = page.getByRole("status");
  }

  async rename(name: string) {
    await this.nameInput.fill(name);
    await this.saveBtn.click();
  }
}
