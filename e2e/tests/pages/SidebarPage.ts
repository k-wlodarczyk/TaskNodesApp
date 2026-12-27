import type { Locator, Page } from "@playwright/test";

export class SidebarPage {
  readonly page: Page;
  readonly sidebar: Locator;
  readonly tree: Locator;
  readonly addRootNodeBtn: Locator;

  constructor(page: Page) {
    this.page = page;
    this.sidebar = page.getByRole("complementary");
    this.tree = page.getByRole("treegrid", { name: "Nodes" });
    this.addRootNodeBtn = page.getByRole("button", { name: "Root node" });
  }

  node(name: string): Locator {
    return this.tree.getByRole("row", { name, exact: true });
  }

  addChildBtn(parentName: string): Locator {
    return this.tree.getByRole("button", {
      name: `Add node inside ${parentName}`,
      exact: true,
    });
  }

  editBtn(name: string): Locator {
    return this.tree.getByRole("button", { name: `Edit ${name}` });
  }
}
