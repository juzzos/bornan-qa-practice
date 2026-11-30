import { Page } from '@playwright/test';

// Public demo password shown on the saucedemo login page.
export const PASSWORD = 'secret_sauce';

export class LoginPage {
  constructor(private page: Page) {}

  readonly error = () => this.page.getByTestId('error');

  async goto() {
    await this.page.goto('/');
  }

  async login(username: string, password = PASSWORD) {
    await this.page.getByTestId('username').fill(username);
    await this.page.getByTestId('password').fill(password);
    await this.page.getByTestId('login-button').click();
  }
}
