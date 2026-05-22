import { Page, Locator } from '@playwright/test';
import { BasePage } from './base.page';

export class BookingPage extends BasePage {
  // Views
  readonly homeView: Locator;
  readonly profileView: Locator;
  readonly customizeView: Locator;

  // Home view - Hero
  readonly homeTapText: Locator;
  readonly branchPicker: Locator;
  readonly branchSelect: Locator;

  // Home view - Date selection
  readonly weekStrip: Locator;
  readonly weekLabel: Locator;
  readonly weekNavPrev: Locator;
  readonly weekNavNext: Locator;

  // Home view - Service selection
  readonly serviceSectionLabel: Locator;
  readonly categoryTabs: Locator;
  readonly serviceGrid: Locator;

  // Home view - Time selection
  readonly timeSectionLabel: Locator;
  readonly timeStrip: Locator;
  readonly bookNowButton: Locator;

  // Profile view
  readonly nameInput: Locator;
  readonly contactInput: Locator;
  readonly addressInput: Locator;
  readonly preferenceInput: Locator;
  readonly profileContinueButton: Locator;
  readonly profileBackButton: Locator;

  // Customize view
  readonly durationGrid: Locator;
  readonly addonList: Locator;
  readonly customizeTitle: Locator;

  constructor(page: Page) {
    super(page);

    // Views
    this.homeView = page.locator('#v-home');
    this.profileView = page.locator('#v-profile');
    this.customizeView = page.locator('#v-customize');

    // Home view
    this.homeTapText = page.locator('#homeTap');
    this.branchPicker = page.locator('#branchPicker');
    this.branchSelect = page.locator('#branchSelect');
    this.weekStrip = page.locator('#weekStrip');
    this.weekLabel = page.locator('#weekLabel');
    this.weekNavPrev = page.locator('.week-nav-btn').first();
    this.weekNavNext = page.locator('.week-nav-btn').last();

    // Services
    this.serviceSectionLabel = page.locator('#svcSectionLabel');
    this.categoryTabs = page.locator('#catTabs');
    this.serviceGrid = page.locator('#serviceGrid');

    // Time
    this.timeSectionLabel = page.locator('#timeSectionLabel');
    this.timeStrip = page.locator('#timeStrip');
    this.bookNowButton = page.locator('#bookNowBtn');

    // Profile
    this.nameInput = page.locator('#a-name');
    this.contactInput = page.locator('#a-contact');
    this.addressInput = page.locator('#a-address');
    this.preferenceInput = page.locator('#a-preference');
    this.profileContinueButton = page.locator('#v-profile .book-btn');
    this.profileBackButton = page.locator('#v-profile .inner-back');

    // Customize
    this.durationGrid = page.locator('#durationList');
    this.addonList = page.locator('#addonList');
    this.customizeTitle = page.locator('#customizeTitle');
  }

  async goto(tenantId?: string) {
    const path = tenantId ? `/book.html?tenant=${tenantId}` : '/book.html';
    await this.navigate(path);
    await this.waitForPageLoad();
  }

  async tapToBegin() {
    await this.homeTapText.waitFor({ state: 'visible', timeout: 10_000 });
    await this.homeTapText.click();
    // Wait for week strip to become visible after tap
    await this.page.waitForTimeout(500);
  }

  async isHomeViewVisible(): Promise<boolean> {
    return this.homeView.evaluate((el) => el.classList.contains('active'));
  }

  // Date selection
  async selectTodayDate() {
    const todayCell = this.page.locator('.week-cell.today');
    if (await todayCell.isVisible()) {
      await todayCell.click();
    }
  }

  async selectFirstAvailableDate() {
    const cells = this.page.locator('.week-cell:not([style*="pointer-events:none"])');
    const count = await cells.count();
    if (count > 0) {
      await cells.first().click();
    }
  }

  // Category selection
  async selectCategory(categoryName: string) {
    await this.page.locator(`.cat-pill`, { hasText: categoryName }).click();
  }

  async getCategories(): Promise<string[]> {
    const pills = this.page.locator('.cat-pill');
    const count = await pills.count();
    const categories: string[] = [];
    for (let i = 0; i < count; i++) {
      categories.push((await pills.nth(i).textContent()) || '');
    }
    return categories;
  }

  // Service selection
  async selectService(serviceName: string) {
    const serviceCard = this.page.locator('.svc-card', { hasText: serviceName });
    await serviceCard.click();
    // Click the select button inside the expanded card
    const selectBtn = serviceCard.locator('.svc-select-btn');
    if (await selectBtn.isVisible()) {
      await selectBtn.click();
    }
  }

  async getAvailableServices(): Promise<string[]> {
    const cards = this.page.locator('.svc-card .svc-name');
    const count = await cards.count();
    const services: string[] = [];
    for (let i = 0; i < count; i++) {
      services.push((await cards.nth(i).textContent()) || '');
    }
    return services;
  }

  // Time selection
  async selectFirstAvailableTime() {
    const timeBtn = this.page.locator('.time-btn:not(.unavail)').first();
    await timeBtn.waitFor({ state: 'visible', timeout: 5000 });
    await timeBtn.click();
  }

  async selectTime(time: string) {
    await this.page.locator('.time-btn', { hasText: time }).click();
  }

  async isBookNowEnabled(): Promise<boolean> {
    return !(await this.bookNowButton.isDisabled());
  }

  async clickBookNow() {
    await this.bookNowButton.click();
  }

  // Profile form
  async fillProfile(name: string, contact: string, address?: string, preference?: string) {
    await this.nameInput.fill(name);
    await this.contactInput.fill(contact);
    if (address) {
      await this.addressInput.fill(address);
    }
    if (preference) {
      await this.preferenceInput.fill(preference);
    }
  }

  async submitProfile() {
    await this.profileContinueButton.click();
  }

  // Duration selection
  async selectDuration(durationLabel: string) {
    await this.page.locator('.dur-card', { hasText: durationLabel }).click();
  }

  async getAvailableDurations(): Promise<string[]> {
    const cards = this.page.locator('.dur-card .dur-label');
    const count = await cards.count();
    const durations: string[] = [];
    for (let i = 0; i < count; i++) {
      durations.push((await cards.nth(i).textContent()) || '');
    }
    return durations;
  }
}
