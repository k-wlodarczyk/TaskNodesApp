import type { Locator, Page } from "@playwright/test";

export class TaskDetailsDialogPage {
  readonly page: Page;
  readonly detailsDialog: Locator;
  readonly editDialog: Locator;
  readonly deleteDialog: Locator;

  readonly editBtn: Locator;
  readonly deleteBtn: Locator;
  readonly closeBtn: Locator;

  readonly titleInput: Locator;
  readonly statusSelect: Locator;
  readonly saveBtn: Locator;

  readonly backBtn: Locator;
  readonly markCancelledBtn: Locator;
  readonly deletePermanentlyBtn: Locator;

  constructor(page: Page) {
    this.page = page;
    this.detailsDialog = page.getByRole("dialog", { name: "Task details" });
    this.editDialog = page.getByRole("dialog", { name: "Edit task" });
    this.deleteDialog = page.getByRole("dialog", { name: "Delete task" });

    this.editBtn = this.detailsDialog.getByRole("button", {
      name: "Edit task",
    });
    this.deleteBtn = this.detailsDialog.getByRole("button", {
      name: "Delete task",
    });
    this.closeBtn = page.getByRole("dialog").getByRole("button", {
      name: "Close",
    });

    this.titleInput = this.editDialog.getByLabel("Title (required)");
    this.statusSelect = this.editDialog.getByRole("button", { name: /Status/ });
    this.saveBtn = this.editDialog.getByRole("button", {
      name: "Save changes",
    });

    this.backBtn = this.deleteDialog.getByRole("button", { name: "Back" });
    this.markCancelledBtn = this.deleteDialog.getByRole("button", {
      name: "Mark as cancelled",
    });
    this.deletePermanentlyBtn = this.deleteDialog.getByRole("button", {
      name: "Delete permanently",
    });
  }

  detailsStatus(): Locator {
    return this.detailsDialog.getByRole("button", { name: /Status/ });
  }

  async selectStatus(status: string) {
    await this.statusSelect.click();
    await this.page.getByRole("option", { name: status }).click();
  }
}
