import { Page } from '@playwright/test';

export class InventoryPage {
  constructor(private page: Page) {}

  readonly title = () => this.page.getByTestId('title');
  readonly cartBadge = () => this.page.getByTestId('shopping-cart-badge');

  async addToCart(productSlug: string) {
    await this.page.getByTestId(`add-to-cart-${productSlug}`).click();
  }

  async sortBy(option: 'az' | 'za' | 'lohi' | 'hilo') {
    await this.page.getByTestId('product-sort-container').selectOption(option);
  }

  async prices(): Promise<number[]> {
    const texts = await this.page.getByTestId('inventory-item-price').allTextContents();
    return texts.map(t => Number(t.replace('$', '')));
  }
}
