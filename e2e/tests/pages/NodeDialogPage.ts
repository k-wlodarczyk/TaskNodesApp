import type { Locator, Page } from "@playwright/test";

export class NodeDialogPage {
  readonly page: Page;
  readonly dialog: Locator;
  readonly nameInput: Locator;
  readonly submitBtn: Locator;

  constructor(page: Page) {
    this.page = page;
    this.dialog = page.getByRole("dialog", { name: /^(Create|Edit) node$/ });
    this.nameInput = this.dialog.getByLabel("Name (required)");
    this.submitBtn = this.dialog.getByRole("button", {
      name: /^(Create node|Save changes)$/,
    });
  }

  async save(name: string) {
    await this.nameInput.fill(name);
    await this.submitBtn.click();
  }
}
