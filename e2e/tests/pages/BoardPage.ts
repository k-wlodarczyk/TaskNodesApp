import type { Locator, Page } from "@playwright/test";

export class BoardPage {
  readonly page: Page;
  readonly createTaskBtn: Locator;
  readonly columns: Locator;
  readonly taskCards: Locator;

  constructor(page: Page) {
    this.page = page;
    this.createTaskBtn = page.getByRole("button", { name: "Create task" });
    this.columns = page.getByTestId("board-columns");
    this.taskCards = this.columns.getByRole("article");
  }

  async clickCreateTaskBtn() {
    await this.createTaskBtn.click();
  }

  column(status: string): Locator {
    return this.columns.getByRole("region", {
      name: new RegExp(`^${status}`),
    });
  }

  taskCard(title: string): Locator {
    return this.columns.getByRole("article", { name: title });
  }
}
