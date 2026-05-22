import { Page, Locator } from '@playwright/test';
import { BasePage } from './base.page';

export class LoginPage extends BasePage {
  // Locators
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly signInButton: Locator;
  readonly signUpTab: Locator;
  readonly signInTab: Locator;
  readonly errorMessage: Locator;
  readonly successMessage: Locator;
  readonly logoText: Locator;
  readonly forgotPasswordLink: Locator;

  // Signup form
  readonly signupNameInput: Locator;
  readonly signupEmailInput: Locator;
  readonly signupPasswordInput: Locator;
  readonly signupButton: Locator;

  constructor(page: Page) {
    super(page);
    this.emailInput = page.locator('#email');
    this.passwordInput = page.locator('#password');
    this.signInButton = page.locator('#loginBtn');
    this.signInTab = page.locator('#tabLogin');
    this.signUpTab = page.locator('#tabSignup');
    this.errorMessage = page.locator('#errorMsg');
    this.successMessage = page.locator('#successMsg');
    this.logoText = page.locator('.logo');
    this.forgotPasswordLink = page.locator('#forgotLink');

    // Signup
    this.signupNameInput = page.locator('#signupName');
    this.signupEmailInput = page.locator('#signupEmail');
    this.signupPasswordInput = page.locator('#signupPassword');
    this.signupButton = page.locator('#signupBtn');
  }

  async goto() {
    await this.navigate('/login.html');
    await this.waitForPageLoad();
  }

  async login(email: string, password: string) {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.signInButton.click();
  }

  async switchToSignUp() {
    await this.signUpTab.click();
  }

  async switchToSignIn() {
    await this.signInTab.click();
  }

  async getErrorText(): Promise<string> {
    await this.errorMessage.waitFor({ state: 'visible', timeout: 5000 });
    return this.getText(this.errorMessage);
  }

  async isErrorVisible(): Promise<boolean> {
    return this.errorMessage.evaluate(
      (el) => el.classList.contains('show')
    );
  }

  async isLoginFormVisible(): Promise<boolean> {
    return this.emailInput.isVisible();
  }

  async isSignUpFormVisible(): Promise<boolean> {
    return this.signupNameInput.isVisible();
  }
}
