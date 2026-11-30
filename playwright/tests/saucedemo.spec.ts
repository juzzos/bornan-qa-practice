import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';

test('TC-LOGIN-01: Valid login with the standard user', async ({ page }) => {
  const login = new LoginPage(page);
  await login.goto();
  await login.login('standard_user');
  await expect(page).toHaveURL(/\/inventory\.html$/);
  await expect(new InventoryPage(page).title()).toHaveText('Products');
});

test('TC-LOGIN-03: Wrong password shows an error', async ({ page }) => {
  const login = new LoginPage(page);
  await login.goto();
  await login.login('standard_user', 'wrong_password');
  await expect(login.error()).toHaveText(
    'Epic sadface: Username and password do not match any user in this service',
  );
  await expect(page).not.toHaveURL(/inventory\.html/);
});

test('TC-LOGIN-04: Locked-out user cannot log in and sees a clear error', async ({ page }) => {
  const login = new LoginPage(page);
  await login.goto();
  await login.login('locked_out_user');
  await expect(login.error()).toBeVisible();
  await expect(login.error()).toHaveText('Epic sadface: Sorry, this user has been locked out.');
  await expect(page).not.toHaveURL(/inventory\.html/);
  await page.goto('/inventory.html');
  await expect(page.getByTestId('login-button')).toBeVisible();
  await expect(page.getByTestId('inventory-list')).toHaveCount(0);
});

test('TC-SESS-01: Opening the inventory URL while logged out returns to login', async ({ page }) => {
  await page.goto('/inventory.html');
  const login = new LoginPage(page);
  await expect(page).not.toHaveURL(/inventory\.html/);
  await expect(page.getByTestId('login-button')).toBeVisible();
  await expect(login.error()).toContainText("You can only access '/inventory.html' when you are logged in.");
});

test('TC-CART-01: Adding one product sets the cart badge to 1', async ({ page }) => {
  const login = new LoginPage(page);
  await login.goto();
  await login.login('standard_user');
  const inventory = new InventoryPage(page);
  await expect(inventory.cartBadge()).toHaveCount(0);
  await inventory.addToCart('sauce-labs-backpack');
  await expect(inventory.cartBadge()).toHaveText('1');
  await page.getByTestId('shopping-cart-link').click();
  await expect(page.getByTestId('inventory-item-name')).toHaveText(['Sauce Labs Backpack']);
  await expect(page.getByTestId('item-quantity')).toHaveText('1');
});

test('TC-SORT-01: Sort by price, low to high', async ({ page }) => {
  const login = new LoginPage(page);
  await login.goto();
  await login.login('standard_user');
  const inventory = new InventoryPage(page);
  await inventory.sortBy('lohi');
  const prices = await inventory.prices();
  expect(prices.length).toBeGreaterThan(1);
  expect(prices).toEqual([...prices].sort((a, b) => a - b));
});

test('TC-CHK-04: Completing checkout shows a confirmation and empties the cart', async ({ page }) => {
  const login = new LoginPage(page);
  await login.goto();
  await login.login('standard_user');
  const inventory = new InventoryPage(page);
  await inventory.addToCart('sauce-labs-backpack');
  await page.getByTestId('shopping-cart-link').click();
  await page.getByTestId('checkout').click();
  await page.getByTestId('firstName').fill('Test');
  await page.getByTestId('lastName').fill('User');
  await page.getByTestId('postalCode').fill('00000');
  await page.getByTestId('continue').click();
  await page.getByTestId('finish').click();
  await expect(page).toHaveURL(/checkout-complete\.html$/);
  await expect(page.getByTestId('complete-header')).toHaveText('Thank you for your order!');
  await expect(inventory.cartBadge()).toHaveCount(0);
});
