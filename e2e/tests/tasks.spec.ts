import { expect, test } from "./fixtures";
import { resetDatabase } from "../support/db";
import {
  createNode,
  createWorkspace,
  nodeSlug,
  workspacePath,
} from "../support/api";
import { BoardPage } from "./pages/BoardPage";
import { DialogPage } from "./pages/DialogPage";

test.describe("Creating tasks", () => {
  let board: BoardPage;
  let dialogWindow: DialogPage;
  test.beforeEach(async ({ page, request }) => {
    await resetDatabase();
    const workspace = await createWorkspace(request, "Home");
    const node = await createNode(request, workspace._id, "Work");
    await page.goto(`${workspacePath(workspace)}/nodes/${nodeSlug(node)}`);
    board = new BoardPage(page);
    dialogWindow = new DialogPage(page);
  });

  test("Task without a title cannot be saved", async () => {
    await board.clickCreateTaskBtn();
    await dialogWindow.submitDialog();

    await expect(dialogWindow.titleInput).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    await expect(dialogWindow.titleInput).toHaveAccessibleDescription(
      "Title is required",
    );
    await expect(dialogWindow.createTaskDialog).toBeVisible();

    await dialogWindow.closeDialogByCancelButton();
    await expect(board.columns).toBeVisible();
    await expect(board.taskCards).toHaveCount(0);
  });

  test("opens the create task dialog with default values", async () => {
    await board.clickCreateTaskBtn();
    const dialog = dialogWindow.createTaskDialog;

    await expect(dialog).toContainText("Node: Work");
    await expect(dialogWindow.titleInput).toBeFocused();
    await expect(dialogWindow.titleInput).toHaveValue("");
    await expect(dialogWindow.descriptionInput).toHaveValue("");
    await expect(dialogWindow.statusSelect).toHaveText(/To do/);
    await expect(dialogWindow.clearDeadlineButton).toHaveCount(0);
  });

  test("closes the create task dialog with Cancel, X and Escape, but not overlay", async ({
    page,
  }) => {
    await test.step("closes with Cancel button", async () => {
      await board.clickCreateTaskBtn();
      await dialogWindow.closeDialogByCancelButton();
      await expect(dialogWindow.createTaskDialog).toBeHidden();
    });

    await test.step("closes with icon X", async () => {
      await board.clickCreateTaskBtn();
      await dialogWindow.closeDialogByIconX();
      await expect(dialogWindow.createTaskDialog).toBeHidden();
    });

    await test.step("closes with Escape", async () => {
      await board.clickCreateTaskBtn();
      await page.keyboard.press("Escape");
      await expect(dialogWindow.createTaskDialog).toBeHidden();
    });

    await test.step("does not close with overlay clicked", async () => {
      await board.clickCreateTaskBtn();
      await page.mouse.click(5, 5);
      await expect(dialogWindow.createTaskDialog).toBeVisible();
    });
  });

  test("creates a task in the selected node", async ({ page }) => {
    await board.clickCreateTaskBtn();
    await dialogWindow.titleInput.fill("Buy milk");
    await dialogWindow.submitDialog();

    await expect(dialogWindow.createTaskDialog).toBeHidden();
    await expect(board.taskCards).toHaveCount(1);
    await expect(board.taskCard("Buy milk")).toBeVisible();

    await page.reload();

    await expect(board.taskCard("Buy milk")).toBeVisible();
  });

  test("creates a task with all fields filled in", async ({ page }) => {
    await board.clickCreateTaskBtn();

    await test.step("fill in all fields", async () => {
      await dialogWindow.titleInput.fill("Buy milk");
      await dialogWindow.descriptionInput.fill("2 litres, lactose-free");
      await dialogWindow.selectStatus("In progress");
      await dialogWindow.fillDeadline({
        day: 10,
        month: 12,
        year: 2027,
        hour: 14,
        minute: 30,
      });
      await dialogWindow.submitDialog();
      await expect(dialogWindow.createTaskDialog).toBeHidden();
    });

    await test.step("card shows all values after reload", async () => {
      await page.reload();

      const card = board.column("In progress").getByRole("article", {
        name: "Buy milk",
      });
      await expect(card).toBeVisible();
      await expect(card).toHaveAccessibleDescription("2 litres, lactose-free");
      await expect(card).toContainText("10 Dec 2027, 14:30");
    });
  });
});
