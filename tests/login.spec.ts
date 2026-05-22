import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages';
import { testData } from '../fixtures/test-data';

test.describe('Login Page', () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.goto();
  });

  test.describe('Page Load', () => {
    test('should display login page with correct title', async () => {
      const title = await loginPage.getTitle();
      expect(title).toContain('Login');
    });

    test('should show Spa Manager logo', async ({ page }) => {
      await expect(loginPage.logoText).toBeVisible();
      const logoText = await loginPage.getText(loginPage.logoText);
      expect(logoText).toContain('Spa Manager');
    });

    test('should display sign-in form by default', async () => {
      expect(await loginPage.isLoginFormVisible()).toBeTruthy();
    });

    test('should have email and password inputs', async () => {
      await expect(loginPage.emailInput).toBeVisible();
      await expect(loginPage.passwordInput).toBeVisible();
      await expect(loginPage.signInButton).toBeVisible();
    });
  });

  test.describe('Tab Navigation', () => {
    test('should switch to sign-up form when clicking Create Account tab', async () => {
      await loginPage.switchToSignUp();
      expect(await loginPage.isSignUpFormVisible()).toBeTruthy();
    });

    test('should switch back to sign-in form', async () => {
      await loginPage.switchToSignUp();
      await loginPage.switchToSignIn();
      expect(await loginPage.isLoginFormVisible()).toBeTruthy();
    });

    test('should highlight active tab', async ({ page }) => {
      const signInTab = loginPage.signInTab;
      await expect(signInTab).toHaveClass(/active/);

      await loginPage.switchToSignUp();
      await expect(loginPage.signUpTab).toHaveClass(/active/);
      await expect(signInTab).not.toHaveClass(/active/);
    });
  });

  test.describe('Login Validation', () => {
    test('should show error for invalid credentials', async () => {
      await loginPage.login(testData.invalidUser.email, testData.invalidUser.password);
      const isError = await loginPage.isErrorVisible();
      expect(isError).toBeTruthy();
    });

    test('should not submit with empty email', async ({ page }) => {
      await loginPage.passwordInput.fill('x');
      await loginPage.signInButton.click();
      // HTML5 validation should prevent submission
      const emailValid = await loginPage.emailInput.evaluate(
        (el: HTMLInputElement) => el.validity.valid
      );
      expect(emailValid).toBeFalsy();
    });

    test('should not submit with empty password', async ({ page }) => {
      await loginPage.emailInput.fill('test@email.com');
      await loginPage.signInButton.click();
      const passValid = await loginPage.passwordInput.evaluate(
        (el: HTMLInputElement) => el.validity.valid
      );
      expect(passValid).toBeFalsy();
    });

    test('should validate email format', async ({ page }) => {
      await loginPage.emailInput.fill('not-an-email');
      await loginPage.passwordInput.fill('x');
      await loginPage.signInButton.click();
      const emailValid = await loginPage.emailInput.evaluate(
        (el: HTMLInputElement) => el.validity.valid
      );
      expect(emailValid).toBeFalsy();
    });
  });

  test.describe('Forgot Password', () => {
    test('should display forgot password link', async () => {
      await expect(loginPage.forgotPasswordLink).toBeVisible();
    });

    test('should show reset panel when clicking forgot password', async ({ page }) => {
      await loginPage.forgotPasswordLink.click();
      const resetPanel = page.locator('#forgotPanel');
      await expect(resetPanel).toBeVisible();
    });
  });

  test.describe('Successful Login', () => {
    test.skip(
      !process.env.TEST_EMAIL || !process.env.TEST_PASSWORD,
      'Skipped: Set TEST_EMAIL and TEST_PASSWORD env vars to run'
    );

    test('should redirect after successful login', async ({ page }) => {
      await loginPage.login(testData.validUser.email, testData.validUser.password);
      // Wait for navigation or redirect after successful login
      await page.waitForURL(/\/(dashboard|admin|lonetech)\.html/, { timeout: 10_000 });
      expect(page.url()).not.toContain('login.html');
    });
  });
});
