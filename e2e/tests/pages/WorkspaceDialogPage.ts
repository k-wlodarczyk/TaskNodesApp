import type { Locator, Page } from "@playwright/test";

export class WorkspaceDialogPage {
  readonly page: Page;
  readonly dialog: Locator;
  readonly nameInput: Locator;
  readonly createBtn: Locator;

  constructor(page: Page) {
    this.page = page;
    this.dialog = page.getByRole("dialog", { name: "New workspace" });
    this.nameInput = this.dialog.getByLabel("Name (required)");
    this.createBtn = this.dialog.getByRole("button", {
      name: "Create workspace",
    });
  }

  async create(name: string) {
    await this.nameInput.fill(name);
    await this.createBtn.click();
  }
}
