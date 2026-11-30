import { test, expect, Page } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';

const MISMATCH = 'Epic sadface: Username and password do not match any user in this service';

async function loginAsStandard(page: Page) {
  const login = new LoginPage(page);
  await login.goto();
  await login.login('standard_user');
  await expect(page).toHaveURL(/inventory\.html$/);
  return new InventoryPage(page);
}

async function startCheckout(page: Page) {
  const inventory = await loginAsStandard(page);
  await inventory.addToCart('sauce-labs-backpack');
  await page.getByTestId('shopping-cart-link').click();
  await page.getByTestId('checkout').click();
}

test('TC-LOGIN-02: Username in a different letter case is rejected', async ({ page }) => {
  const login = new LoginPage(page);
  await login.goto();
  await login.login('Standard_User');
  await expect(login.error()).toHaveText(MISMATCH);
  await expect(page).not.toHaveURL(/inventory\.html/);
});

test('TC-LOGIN-05: Empty username shows an error', async ({ page }) => {
  const login = new LoginPage(page);
  await login.goto();
  await page.getByTestId('password').fill('secret_sauce');
  await page.getByTestId('login-button').click();
  await expect(login.error()).toHaveText('Epic sadface: Username is required');
});

test('TC-LOGIN-06: Empty password shows an error', async ({ page }) => {
  const login = new LoginPage(page);
  await login.goto();
  await page.getByTestId('username').fill('standard_user');
  await page.getByTestId('login-button').click();
  await expect(login.error()).toHaveText('Epic sadface: Password is required');
});

test('TC-SESS-02: After logout, the browser back button does not restore the session', async ({ page }) => {
  await loginAsStandard(page);
  await page.getByRole('button', { name: 'Open Menu' }).click();
  await page.getByTestId('logout-sidebar-link').click();
  await expect(page.getByTestId('login-button')).toBeVisible();
  await page.goBack();
  await expect(page.getByTestId('inventory-list')).toHaveCount(0);
  await expect(page.getByTestId('login-button')).toBeVisible();
  console.log(`TC-SESS-02 actual: after Back, URL=${page.url()}; error=${await new LoginPage(page).error().textContent().catch(() => '')}`);
});

test('TC-CART-02: Remove a product from the inventory page', async ({ page }) => {
  const inventory = await loginAsStandard(page);
  await inventory.addToCart('sauce-labs-backpack');
  await expect(inventory.cartBadge()).toHaveText('1');
  await page.getByTestId('remove-sauce-labs-backpack').click();
  await expect(inventory.cartBadge()).toHaveCount(0);
  await expect(page.getByTestId('add-to-cart-sauce-labs-backpack')).toBeVisible();
});

test('TC-CART-03: Remove a product from the cart page', async ({ page }) => {
  const inventory = await loginAsStandard(page);
  await inventory.addToCart('sauce-labs-backpack');
  await page.getByTestId('shopping-cart-link').click();
  await expect(page.getByTestId('inventory-item')).toHaveCount(1);
  await page.getByTestId('remove-sauce-labs-backpack').click();
  await expect(page.getByTestId('inventory-item')).toHaveCount(0);
  await expect(inventory.cartBadge()).toHaveCount(0);
});

test('TC-CART-04: Cart badge count is correct with several products', async ({ page }) => {
  const inventory = await loginAsStandard(page);
  await inventory.addToCart('sauce-labs-backpack');
  await expect(inventory.cartBadge()).toHaveText('1');
  await inventory.addToCart('sauce-labs-bike-light');
  await expect(inventory.cartBadge()).toHaveText('2');
  await inventory.addToCart('sauce-labs-bolt-t-shirt');
  await expect(inventory.cartBadge()).toHaveText('3');
  await page.getByTestId('remove-sauce-labs-bike-light').click();
  await expect(inventory.cartBadge()).toHaveText('2');
});

test('TC-CART-05: Cart contents persist after a page refresh', async ({ page }) => {
  const inventory = await loginAsStandard(page);
  await inventory.addToCart('sauce-labs-backpack');
  await inventory.addToCart('sauce-labs-bike-light');
  await page.reload();
  await expect(inventory.cartBadge()).toHaveText('2');
  await page.getByTestId('shopping-cart-link').click();
  await expect(page.getByTestId('inventory-item-name')).toHaveText(['Sauce Labs Backpack', 'Sauce Labs Bike Light']);
});

test('TC-SORT-02: Sort by price, high to low', async ({ page }) => {
  const inventory = await loginAsStandard(page);
  await inventory.sortBy('hilo');
  const prices = await inventory.prices();
  expect(prices.length).toBeGreaterThan(1);
  expect(prices).toEqual([...prices].sort((a, b) => b - a));
  console.log(`TC-SORT-02 actual: ${prices.join(', ')}`);
});

test('TC-SORT-03: Sort by name, Z to A', async ({ page }) => {
  const inventory = await loginAsStandard(page);
  await inventory.sortBy('za');
  const names = await page.getByTestId('inventory-item-name').allTextContents();
  expect(names.length).toBeGreaterThan(1);
  expect(names).toEqual([...names].sort().reverse());
  console.log(`TC-SORT-03 actual: first="${names[0]}", last="${names[names.length - 1]}"`);
});

test('TC-CHK-01: Checkout is blocked when first name is empty', async ({ page }) => {
  await startCheckout(page);
  await page.getByTestId('lastName').fill('Test');
  await page.getByTestId('postalCode').fill('00000');
  await page.getByTestId('continue').click();
  await expect(page.getByTestId('error')).toHaveText('Error: First Name is required');
  await expect(page).toHaveURL(/checkout-step-one\.html$/);
  await page.getByTestId('firstName').fill('Test');
  await page.getByTestId('continue').click();
  await expect(page).toHaveURL(/checkout-step-two\.html$/);
});

test('TC-CHK-02: Checkout is blocked when postcode is empty', async ({ page }) => {
  await startCheckout(page);
  await page.getByTestId('firstName').fill('Test');
  await page.getByTestId('lastName').fill('User');
  await page.getByTestId('continue').click();
  await expect(page.getByTestId('error')).toHaveText('Error: Postal Code is required');
  await expect(page).toHaveURL(/checkout-step-one\.html$/);
});

test('TC-CHK-03: Order total equals item total plus tax', async ({ page }) => {
  const inventory = await loginAsStandard(page);
  await inventory.addToCart('sauce-labs-backpack');
  await inventory.addToCart('sauce-labs-bike-light');
  await page.getByTestId('shopping-cart-link').click();
  await page.getByTestId('checkout').click();
  await page.getByTestId('firstName').fill('Test');
  await page.getByTestId('lastName').fill('User');
  await page.getByTestId('postalCode').fill('00000');
  await page.getByTestId('continue').click();
  const money = async (id: string) => Number((await page.getByTestId(id).textContent())!.replace(/[^0-9.]/g, ''));
  const itemPrices = (await page.getByTestId('inventory-item-price').allTextContents()).map(t => Number(t.replace('$', '')));
  const itemTotal = await money('subtotal-label');
  const tax = await money('tax-label');
  const total = await money('total-label');
  console.log(`TC-CHK-03 actual: items=${itemPrices.join('+')}, item total=${itemTotal}, tax=${tax}, total=${total}`);
  expect(itemTotal).toBeCloseTo(itemPrices.reduce((a, b) => a + b, 0), 2);
  expect(total).toBeCloseTo(itemTotal + tax, 2);
});
