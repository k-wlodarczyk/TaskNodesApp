import { expect, test } from "./fixtures";
import { resetDatabase } from "../support/db";
import {
  createNode,
  createTask,
  createWorkspace,
  nodeSlug,
  taskSlug,
  workspacePath,
} from "../support/api";
import { BoardPage } from "./pages/BoardPage";
import { TaskDetailsDialogPage } from "./pages/TaskDetailsDialogPage";

test.describe("Task details", () => {
  let board: BoardPage;
  let taskDialog: TaskDetailsDialogPage;
  let nodeUrlSlug: string;

  test.beforeEach(async ({ page, request }) => {
    await resetDatabase();
    board = new BoardPage(page);
    taskDialog = new TaskDetailsDialogPage(page);

    const workspace = await createWorkspace(request, "Home");
    const node = await createNode(request, workspace._id, "Work");
    const task = await createTask(request, node._id, "Buy milk");
    nodeUrlSlug = nodeSlug(node);

    await page.goto(
      `${workspacePath(workspace)}/nodes/${nodeSlug(node)}/tasks/${taskSlug(task)}`,
    );
  });

  test("edits a task", async ({ page }) => {
    await test.step("change title and status", async () => {
      await taskDialog.editBtn.click();
      await taskDialog.titleInput.fill("Buy oat milk");
      await taskDialog.selectStatus("In progress");
      await taskDialog.saveBtn.click();
    });

    await test.step("dialog returns to details with new values", async () => {
      await expect(taskDialog.detailsDialog).toBeVisible();
      await expect(taskDialog.detailsDialog.getByLabel("Title")).toHaveValue(
        "Buy oat milk",
      );
      await expect(taskDialog.detailsStatus()).toHaveText(/In progress/);
    });

    await test.step("card is in the new column after reload", async () => {
      await taskDialog.closeBtn.click();
      await page.reload();

      await expect(
        board.column("In progress").getByRole("article", {
          name: "Buy oat milk",
        }),
      ).toBeVisible();
      await expect(board.taskCard("Buy milk")).toHaveCount(0);
    });
  });

  test("marks a task as cancelled instead of deleting it", async ({ page }) => {
    await taskDialog.deleteBtn.click();
    await taskDialog.markCancelledBtn.click();

    await expect(taskDialog.detailsDialog).toBeVisible();
    await expect(taskDialog.detailsStatus()).toHaveText(/Cancelled/);

    await taskDialog.closeBtn.click();
    await page.reload();

    await expect(
      board.column("Cancelled").getByRole("article", { name: "Buy milk" }),
    ).toBeVisible();
  });

  test("deletes a task permanently", async ({ page }) => {
    await test.step("Back returns to details", async () => {
      await taskDialog.deleteBtn.click();
      await expect(taskDialog.deleteDialog).toContainText("Buy milk");
      await expect(taskDialog.backBtn).toBeFocused();

      await taskDialog.backBtn.click();
      await expect(taskDialog.detailsDialog).toBeVisible();
    });

    await test.step("delete removes the task", async () => {
      await taskDialog.deleteBtn.click();
      await taskDialog.deletePermanentlyBtn.click();

      await expect(taskDialog.deleteDialog).toBeHidden();
      await expect(page).toHaveURL(new RegExp(`/nodes/${nodeUrlSlug}$`));
    });

    await test.step("task is gone after reload", async () => {
      await page.reload();
      await expect(board.columns).toBeVisible();
      await expect(board.taskCards).toHaveCount(0);
    });
  });
});
