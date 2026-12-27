import type { APIRequestContext } from "@playwright/test";
import {
  createNode,
  createTask,
  createWorkspace,
  nodeSlug,
  workspacePath,
} from "../support/api";
import { resetDatabase } from "../support/db";
import { expect, test } from "./fixtures";
import { BoardPage } from "./pages/BoardPage";

test.use({
  viewport: { width: 375, height: 740 },
  isMobile: true,
  hasTouch: true,
});

async function seed(request: APIRequestContext) {
  const workspace = await createWorkspace(request, "Personal projects");
  const root = await createNode(request, workspace._id, "Work");
  const child = await createNode(request, workspace._id, "Mobile", root._id);
  await createTask(request, root._id, "Prepare report");
  await createTask(request, child._id, "Fix sidebar");
  return { path: workspacePath(workspace), root };
}

test.beforeEach(async () => {
  await resetDatabase();
});

test("choose a node from the drawer", async ({ page, request }) => {
  const { path } = await seed(request);
  await page.goto(path);

  await page.getByRole("button", { name: "Select node" }).tap();
  const drawer = page.getByRole("dialog", { name: "Nodes" });
  await drawer.getByRole("row", { name: "Work" }).tap();

  await expect(drawer).toBeHidden();
  await expect(
    page.getByRole("button", { name: "Nodes, current: Work" }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Prepare report" })).toBeVisible();
});

test("add a node inside another one from the drawer", async ({
  page,
  request,
}) => {
  const { path, root } = await seed(request);
  await page.goto(`${path}/nodes/${nodeSlug(root)}`);

  await page.getByRole("button", { name: "Nodes, current: Work" }).tap();
  await page.getByRole("button", { name: "Add node inside Work" }).tap();
  await page.getByRole("textbox").fill("Meetings");
  await page.getByRole("textbox").press("Enter");

  await expect(
    page.getByRole("button", { name: "Nodes, current: Meetings" }),
  ).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("the page fits the screen and columns scroll sideways", async ({
  page,
  request,
}) => {
  const { path, root } = await seed(request);
  await page.goto(`${path}/nodes/${nodeSlug(root)}`);

  const lastColumn = page.getByRole("region", { name: "Cancelled" });
  await expect(page.getByRole("link", { name: "Prepare report" })).toBeInViewport();
  await expect(lastColumn).not.toBeInViewport();

  const pageWidth = await page.evaluate(
    () => document.documentElement.scrollWidth,
  );
  expect(pageWidth).toBe(375);

  await page
    .getByTestId("board-columns")
    .evaluate((el) => el.scrollTo({ left: el.scrollWidth, behavior: "instant" }));
  await expect(lastColumn).toBeInViewport({ ratio: 0.9 });
});

test("move a task to another column from the card menu", async ({
  page,
  request,
}) => {
  const { path, root } = await seed(request);
  await page.goto(`${path}/nodes/${nodeSlug(root)}`);
  const board = new BoardPage(page);

  for (const title of ["Prepare report", "Fix sidebar"]) {
    await page.getByRole("button", { name: `Move ${title}` }).tap();
    const saved = page.waitForResponse(
      (res) => res.url().endsWith("/tasks/reorder") && res.ok(),
    );
    await page.getByRole("menuitem", { name: "Done" }).tap();
    await saved;
  }

  await page.reload();
  await expect(board.column("Done").getByRole("article")).toHaveText([
    /Prepare report/,
    /Fix sidebar/,
  ]);
  await expect(board.column("To do").getByRole("article")).toHaveCount(0);
});
