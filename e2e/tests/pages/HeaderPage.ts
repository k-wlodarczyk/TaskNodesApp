import type { Locator, Page } from "@playwright/test";

export class HeaderPage {
  readonly page: Page;
  readonly header: Locator;
  readonly signOutBtn: Locator;
  readonly workspaceBtn: Locator;
  readonly newWorkspaceItem: Locator;
  readonly workspaceSettingsItem: Locator;

  constructor(page: Page) {
    this.page = page;
    this.header = page.getByRole("banner");
    this.signOutBtn = this.header.getByRole("button", { name: "Sign out" });
    this.workspaceBtn = this.header.getByRole("button", {
      name: /^(Workspace: |Select workspace$)/,
    });
    this.newWorkspaceItem = page.getByRole("menuitem", {
      name: "New workspace",
    });
    this.workspaceSettingsItem = page.getByRole("menuitem", {
      name: "Workspace settings",
    });
  }

  workspaceItem(name: string): Locator {
    return this.page.getByRole("menuitemradio", { name, exact: true });
  }

  async selectWorkspace(name: string) {
    await this.workspaceBtn.click();
    await this.workspaceItem(name).click();
  }

  async openNewWorkspaceDialog() {
    await this.workspaceBtn.click();
    await this.newWorkspaceItem.click();
  }

  async openWorkspaceSettings() {
    await this.workspaceBtn.click();
    await this.workspaceSettingsItem.click();
  }
}
