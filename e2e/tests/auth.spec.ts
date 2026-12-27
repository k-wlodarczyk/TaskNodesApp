import { expect, test } from "@playwright/test";
import { SUPABASE_URL } from "../env";
import { signIn, signToken, TEST_USER } from "../support/auth";
import { HeaderPage } from "./pages/HeaderPage";
import { LoginPage } from "./pages/LoginPage";

test.describe("authentication", () => {
  test("shows the sign-in page when signed out", async ({ page }) => {
    const loginPage = new LoginPage(page);

    await page.goto("/");

    await expect(loginPage.signInBtn).toBeVisible();
    await expect(page.getByRole("banner")).toHaveCount(0);
  });

  test("starts Google sign-in with PKCE and the account picker", async ({
    page,
  }) => {
    const loginPage = new LoginPage(page);
    const authorizeUrl = `${SUPABASE_URL}/auth/v1/authorize**`;
    await page.route(authorizeUrl, (route) =>
      route.fulfill({ body: "Google sign-in" }),
    );

    await page.goto("/");
    const requestPromise = page.waitForRequest(authorizeUrl);
    await loginPage.signInBtn.click();
    const url = new URL((await requestPromise).url());

    expect(url.searchParams.get("provider")).toBe("google");
    expect(url.searchParams.get("prompt")).toBe("select_account");
    expect(url.searchParams.get("code_challenge_method")).toBe("s256");
  });

  test("shows the user's name when signed in", async ({ page }) => {
    const header = new HeaderPage(page);
    await signIn(page);

    await page.goto("/");

    await expect(header.header).toContainText(TEST_USER.fullName);
  });

  test("signs out", async ({ page }) => {
    const header = new HeaderPage(page);
    const loginPage = new LoginPage(page);
    await page.route(`${SUPABASE_URL}/auth/v1/logout**`, (route) =>
      route.fulfill({ status: 204 }),
    );
    await signIn(page);

    await page.goto("/");
    await header.signOutBtn.click();

    await expect(loginPage.signInBtn).toBeVisible();
  });

  test("signs out when the API rejects the token", async ({ page }) => {
    const loginPage = new LoginPage(page);
    await signIn(page, {
      accessToken: await signToken({ audience: "anon" }),
    });

    await page.goto("/");

    await expect(loginPage.signInBtn).toBeVisible();
  });
});