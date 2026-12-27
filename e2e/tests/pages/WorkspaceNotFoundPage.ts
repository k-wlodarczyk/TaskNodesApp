import type { Locator, Page } from "@playwright/test";

export class WorkspaceNotFoundPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly goToWorkspaceLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole("heading", { name: "Workspace not found" });
    this.goToWorkspaceLink = page.getByRole("link", {
      name: "Go to your workspace",
    });
  }
}
