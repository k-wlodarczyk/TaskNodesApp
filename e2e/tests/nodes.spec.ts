import { expect, test } from "./fixtures";
import { resetDatabase } from "../support/db";
import {
  createNode,
  createWorkspace,
  nodeSlug,
  workspacePath,
} from "../support/api";
import { SidebarPage } from "./pages/SidebarPage";
import { NodeDialogPage } from "./pages/NodeDialogPage";

test.describe("Nodes", () => {
  let sidebar: SidebarPage;
  let nodeDialog: NodeDialogPage;
  let workspaceId: string;
  let homePath: string;

  test.beforeEach(async ({ page, request }) => {
    await resetDatabase();
    const workspace = await createWorkspace(request, "Home");
    workspaceId = workspace._id;
    homePath = workspacePath(workspace);
    sidebar = new SidebarPage(page);
    nodeDialog = new NodeDialogPage(page);
  });

  test("creates a root node and selects it", async ({ page }) => {
    await page.goto(homePath);

    await sidebar.addRootNodeBtn.click();
    await expect(nodeDialog.dialog).toContainText("Root node");
    await nodeDialog.save("Work");

    await expect(nodeDialog.dialog).toBeHidden();
    await expect(sidebar.node("Work")).toHaveAttribute("aria-selected", "true");
  });

  test("creates a child node and selects it", async ({ page, request }) => {
    const parent = await createNode(request, workspaceId, "Work");
    await page.goto(`${homePath}/nodes/${nodeSlug(parent)}`);

    await sidebar.addChildBtn("Work").click();
    await expect(nodeDialog.dialog).toContainText("Parent: Work");
    await nodeDialog.save("Project A");

    await expect(nodeDialog.dialog).toBeHidden();
    await expect(sidebar.node("Work")).toHaveAttribute("aria-expanded", "true");
    await expect(sidebar.node("Project A")).toHaveAttribute(
      "aria-selected",
      "true",
    );
  });

  test("renames a node", async ({ page, request }) => {
    const node = await createNode(request, workspaceId, "Work");
    await page.goto(`${homePath}/nodes/${nodeSlug(node)}`);

    await sidebar.editBtn("Work").click();
    await expect(nodeDialog.nameInput).toHaveValue("Work");
    await nodeDialog.save("Office");

    await expect(nodeDialog.dialog).toBeHidden();

    await page.reload();
    await expect(sidebar.node("Office")).toBeVisible();
    await expect(sidebar.node("Work")).toHaveCount(0);
  });
});
