import { expect, test } from "./fixtures";
import {
  createNode,
  createWorkspace,
  nodeSlug,
  workspacePath,
} from "../support/api";
import { OTHER_USER, signIn } from "../support/auth";
import { resetDatabase } from "../support/db";
import { FirstWorkspacePage } from "./pages/FirstWorkspacePage";
import { HeaderPage } from "./pages/HeaderPage";
import { SidebarPage } from "./pages/SidebarPage";
import { WorkspaceDialogPage } from "./pages/WorkspaceDialogPage";
import { WorkspaceNotFoundPage } from "./pages/WorkspaceNotFoundPage";
import { WorkspaceSettingsPage } from "./pages/WorkspaceSettingsPage";

test.describe("Workspaces", () => {
  let header: HeaderPage;
  let sidebar: SidebarPage;

  test.beforeEach(async ({ page }) => {
    await resetDatabase();
    header = new HeaderPage(page);
    sidebar = new SidebarPage(page);
  });

  test("a new user creates their first workspace", async ({ page }) => {
    const firstWorkspace = new FirstWorkspacePage(page);
    await page.goto("/");

    await expect(firstWorkspace.heading).toBeVisible();
    await expect(header.workspaceBtn).toHaveCount(0);
    await firstWorkspace.create("Family home");

    await expect(page).toHaveURL(/\/w\/family-home-[a-z0-9]{8}$/);
    await expect(header.workspaceBtn).toHaveText("Family home");
    await expect(sidebar.addRootNodeBtn).toBeVisible();
  });

  test("creates another workspace and opens it", async ({ page, request }) => {
    const dialog = new WorkspaceDialogPage(page);
    const home = await createWorkspace(request, "Home");
    await createNode(request, home._id, "Kitchen");
    await page.goto(workspacePath(home));
    await expect(sidebar.node("Kitchen")).toBeVisible();

    await header.openNewWorkspaceDialog();
    await dialog.create("Work");

    await expect(dialog.dialog).toBeHidden();
    await expect(page).toHaveURL(/\/w\/work-[a-z0-9]{8}$/);
    await expect(header.workspaceBtn).toHaveText("Work");
    await expect(sidebar.node("Kitchen")).toHaveCount(0);
  });

  test("rejects a workspace name that is already used", async ({
    page,
    request,
  }) => {
    const dialog = new WorkspaceDialogPage(page);
    const home = await createWorkspace(request, "Home");
    await page.goto(workspacePath(home));

    await test.step("shows an error for the same name", async () => {
      await header.openNewWorkspaceDialog();
      await dialog.create("Home");

      await expect(dialog.nameInput).toHaveAccessibleDescription(
        "You already have a workspace with this name.",
      );
      await expect(page).toHaveURL(workspacePath(home));
    });

    await test.step("another name is accepted", async () => {
      await dialog.create("Work");
      await expect(dialog.dialog).toBeHidden();
      await expect(header.workspaceBtn).toHaveText("Work");
    });
  });

  test("two users can have workspaces with the same name", async ({
    page,
    browser,
  }) => {
    const nameUrl = /\/w\/test-[a-z0-9]{8}$/;

    await test.step("the first user creates a workspace", async () => {
      await page.goto("/");
      await new FirstWorkspacePage(page).create("Test");
      await expect(page).toHaveURL(nameUrl);
    });

    await test.step("the second user creates one with the same name", async () => {
      const otherContext = await browser.newContext();
      const otherPage = await otherContext.newPage();
      const otherHeader = new HeaderPage(otherPage);
      const firstWorkspace = new FirstWorkspacePage(otherPage);
      await signIn(otherPage, { user: OTHER_USER });
      await otherPage.goto("/");

      await expect(otherHeader.header).toContainText(OTHER_USER.fullName);
      await expect(firstWorkspace.heading).toBeVisible();
      await firstWorkspace.create("Test");

      await expect(otherPage).toHaveURL(nameUrl);
      await expect(otherHeader.workspaceBtn).toHaveText("Test");
      expect(otherPage.url()).not.toBe(page.url());
      await otherContext.close();
    });

    await test.step("the first user still sees only their own", async () => {
      await page.reload();
      await header.workspaceBtn.click();
      await expect(header.workspaceItem("Test")).toHaveCount(1);
    });
  });

  test("switches workspaces and remembers the last one", async ({
    page,
    request,
  }) => {
    const home = await createWorkspace(request, "Home");
    const work = await createWorkspace(request, "Work");
    await createNode(request, home._id, "Kitchen");
    await createNode(request, work._id, "Project A");

    await test.step("opens the first workspace by default", async () => {
      await page.goto("/");
      await expect(page).toHaveURL(workspacePath(home));
      await expect(sidebar.node("Kitchen")).toBeVisible();
    });

    await test.step("switching shows the other workspace's nodes", async () => {
      await header.selectWorkspace("Work");
      await expect(page).toHaveURL(workspacePath(work));
      await expect(sidebar.node("Project A")).toBeVisible();
      await expect(sidebar.node("Kitchen")).toHaveCount(0);
    });

    await test.step("the last used workspace opens next time", async () => {
      await page.goto("/");
      await expect(page).toHaveURL(workspacePath(work));
      await header.workspaceBtn.click();
      await expect(header.workspaceItem("Work")).toBeChecked();
      await expect(header.workspaceItem("Home")).not.toBeChecked();
    });
  });

  test("renames a workspace and keeps old links working", async ({
    page,
    request,
  }) => {
    const settings = new WorkspaceSettingsPage(page);
    const home = await createWorkspace(request, "Home");
    const node = await createNode(request, home._id, "Kitchen");
    const oldNodePath = `${workspacePath(home)}/nodes/${nodeSlug(node)}`;
    const newPath = `/w/family-${home.shortId}`;
    await page.goto(workspacePath(home));

    await test.step("saving updates the header and the URL", async () => {
      await header.openWorkspaceSettings();
      await expect(settings.nameInput).toHaveValue("Home");
      await settings.rename("Family");

      await expect(settings.status).toHaveText("Changes saved.");
      await expect(header.workspaceBtn).toHaveText("Family");
      await expect(page).toHaveURL(`${newPath}/settings`);
    });

    await test.step("a link with the old name opens the same node", async () => {
      await page.goto(oldNodePath);
      await expect(page).toHaveURL(`${newPath}/nodes/${nodeSlug(node)}`);
      await expect(sidebar.node("Kitchen")).toHaveAttribute(
        "aria-selected",
        "true",
      );
    });
  });

  test("Back leaves the settings and returns to the selected node", async ({
    page,
    request,
  }) => {
    const settings = new WorkspaceSettingsPage(page);
    const home = await createWorkspace(request, "Home");
    const node = await createNode(request, home._id, "Kitchen");
    const nodePath = `${workspacePath(home)}/nodes/${nodeSlug(node)}`;
    await page.goto(nodePath);

    await header.openWorkspaceSettings();
    await expect(settings.heading).toBeVisible();
    await expect(sidebar.sidebar).toHaveAttribute("inert");

    await settings.backLink.click();
    await expect(page).toHaveURL(nodePath);
    await expect(sidebar.sidebar).not.toHaveAttribute("inert");
  });

  test("another user's workspace is not found", async ({ page, request }) => {
    const notFound = new WorkspaceNotFoundPage(page);
    const home = await createWorkspace(request, "Home");
    const foreign = await createWorkspace(request, "Home", OTHER_USER);

    await page.goto(workspacePath(foreign));
    await expect(notFound.heading).toBeVisible();

    await notFound.goToWorkspaceLink.click();
    await expect(page).toHaveURL(workspacePath(home));
  });
});
