import type { Locator, Page } from "@playwright/test";

type DeadlineInput = {
  day: number;
  month: number;
  year: number;
  hour: number;
  minute: number;
};

export class DialogPage {
  readonly page: Page;
  readonly createTaskDialog: Locator;
  readonly titleInput: Locator;
  readonly descriptionInput: Locator;
  readonly statusSelect: Locator;
  readonly clearDeadlineButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.createTaskDialog = page.getByRole("dialog", { name: "Create task" });
    this.titleInput = this.createTaskDialog.getByLabel("Title (required)");
    this.descriptionInput = this.createTaskDialog.getByLabel("Description");
    this.statusSelect = this.createTaskDialog.getByRole("button", {
      name: /Status/,
    });
    this.clearDeadlineButton = this.createTaskDialog.getByRole("button", {
      name: "Clear deadline",
    });
  }

  async fillFieldByLabel(label: string, value: string) {
    await this.createTaskDialog.getByLabel(label).fill(value);
  }

  async submitDialog() {
    await this.createTaskDialog
      .getByRole("button", { name: "Create task" })
      .click();
  }

  async closeDialogByCancelButton() {
    await this.createTaskDialog.getByRole("button", { name: "Cancel" }).click();
  }

  async closeDialogByIconX() {
    await this.createTaskDialog.getByRole("button", { name: "Close" }).click();
  }

  async selectStatus(status: string) {
    await this.statusSelect.click();
    await this.page.getByRole("option", { name: status }).click();
  }

  async fillDeadline(deadline: DeadlineInput) {
    const segments = Object.entries(deadline) as [
      keyof DeadlineInput,
      number,
    ][];

    for (const [segment, value] of segments) {
      await this.createTaskDialog
        .getByRole("spinbutton", { name: new RegExp(`^${segment}`) })
        .pressSequentially(String(value).padStart(2, "0"));
    }
  }
}
