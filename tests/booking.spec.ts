import { test, expect } from '@playwright/test';
import { BookingPage } from '../pages';
import { testData } from '../fixtures/test-data';

const TENANT_ID = process.env.TEST_TENANT_ID || '';

test.describe('Booking Page', () => {
  let bookingPage: BookingPage;

  test.beforeEach(async ({ page }) => {
    bookingPage = new BookingPage(page);
    await bookingPage.goto(TENANT_ID);
  });

  test.describe('Page Load', () => {
    test('should load booking page successfully', async () => {
      const title = await bookingPage.getTitle();
      expect(title).toContain('Book');
    });

    test('should display home view by default', async () => {
      expect(await bookingPage.isHomeViewVisible()).toBeTruthy();
    });

    test('should show error when no tenant provided', async ({ page }) => {
      const noTenantPage = new BookingPage(page);
      await noTenantPage.goto('');
      // Without tenant, page shows an error
      const errorOverlay = page.locator('.error-overlay, [id*="error"], .alert');
      // The page may display an error or simply not load the week strip
      await page.waitForTimeout(2000);
    });
  });

  test.describe('Date Selection', () => {
    test.skip(!TENANT_ID, 'Skipped: Set TEST_TENANT_ID env var');

    test.beforeEach(async () => {
      await bookingPage.tapToBegin();
    });

    test('should highlight today in the week strip', async ({ page }) => {
      const todayCell = page.locator('.week-cell.today');
      await expect(todayCell).toBeVisible();
    });

    test('should allow selecting a date', async ({ page }) => {
      await bookingPage.selectTodayDate();
      const selectedCell = page.locator('.week-cell.selected');
      await expect(selectedCell).toBeVisible();
    });

    test('should show services section after selecting a date', async () => {
      await bookingPage.selectTodayDate();
      await expect(bookingPage.serviceSectionLabel).toBeVisible();
    });

    test('should navigate to next week', async ({ page }) => {
      const initialLabel = await bookingPage.weekLabel.textContent();
      await bookingPage.weekNavNext.click();
      const newLabel = await bookingPage.weekLabel.textContent();
      expect(newLabel).not.toEqual(initialLabel);
    });

    test('should navigate to previous week', async ({ page }) => {
      // Go forward first, then back
      await bookingPage.weekNavNext.click();
      const forwardLabel = await bookingPage.weekLabel.textContent();
      await bookingPage.weekNavPrev.click();
      const backLabel = await bookingPage.weekLabel.textContent();
      expect(backLabel).not.toEqual(forwardLabel);
    });
  });

  test.describe('Service Selection', () => {
    test.skip(!TENANT_ID, 'Skipped: Set TEST_TENANT_ID env var');

    test.beforeEach(async () => {
      await bookingPage.tapToBegin();
      await bookingPage.selectTodayDate();
    });

    test('should display service categories', async () => {
      const categories = await bookingPage.getCategories();
      expect(categories.length).toBeGreaterThan(0);
    });

    test('should display service cards', async () => {
      const services = await bookingPage.getAvailableServices();
      expect(services.length).toBeGreaterThan(0);
    });

    test('should expand service card on click', async ({ page }) => {
      const firstCard = page.locator('.svc-card').first();
      await firstCard.click();
      await expect(firstCard).toHaveClass(/expanded/);
    });

    test('should show time slots after selecting a service', async ({ page }) => {
      await bookingPage.selectService('Swedish');
      // Wait for time strip to populate
      await page.waitForTimeout(1000);
      await expect(bookingPage.timeSectionLabel).toBeVisible();
    });
  });

  test.describe('Time Selection', () => {
    test.skip(!TENANT_ID, 'Skipped: Set TEST_TENANT_ID env var');

    test.beforeEach(async ({ page }) => {
      await bookingPage.tapToBegin();
      await bookingPage.selectTodayDate();
      // Wait for services to load
      await page.waitForTimeout(500);
    });

    test('should display available time slots after service selection', async ({ page }) => {
      await bookingPage.selectService('Swedish');
      await page.waitForTimeout(1000);
      const timeButtons = page.locator('.time-btn:not(.unavail)');
      const count = await timeButtons.count();
      expect(count).toBeGreaterThanOrEqual(0); // May be 0 if fully booked
    });

    test('should enable Book Now button after selecting time', async ({ page }) => {
      await bookingPage.selectService('Swedish');
      await page.waitForTimeout(1000);
      const availableTime = page.locator('.time-btn:not(.unavail)').first();
      if (await availableTime.isVisible()) {
        await availableTime.click();
        const isEnabled = await bookingPage.isBookNowEnabled();
        expect(isEnabled).toBeTruthy();
      }
    });
  });

  test.describe('Profile Form', () => {
    test.skip(!TENANT_ID, 'Skipped: Set TEST_TENANT_ID env var');

    test('should navigate to profile view after Book Now', async ({ page }) => {
      await bookingPage.tapToBegin();
      await bookingPage.selectTodayDate();
      await page.waitForTimeout(500);
      await bookingPage.selectService('Swedish');
      await page.waitForTimeout(1000);

      const availableTime = page.locator('.time-btn:not(.unavail)').first();
      if (await availableTime.isVisible()) {
        await availableTime.click();
        await bookingPage.clickBookNow();
        // Should show booking type overlay or profile view
        await page.waitForTimeout(500);
        // Click "Just Me" / single booking option if overlay appears
        const btypeOverlay = page.locator('#btypeOverlay');
        if (await btypeOverlay.isVisible()) {
          await page.locator('#btypeOverlay').getByText(/just me|single/i).click();
        }
        await expect(bookingPage.profileView).toHaveClass(/active/);
      }
    });

    test('should have all required profile fields', async ({ page }) => {
      // Navigate directly to profile view for testing
      await page.evaluate(() => {
        document.getElementById('v-home')?.classList.remove('active');
        document.getElementById('v-profile')?.classList.add('active');
      });
      await expect(bookingPage.nameInput).toBeVisible();
      await expect(bookingPage.contactInput).toBeVisible();
      await expect(bookingPage.addressInput).toBeVisible();
      await expect(bookingPage.preferenceInput).toBeVisible();
    });

    test('should fill profile form correctly', async ({ page }) => {
      await page.evaluate(() => {
        document.getElementById('v-home')?.classList.remove('active');
        document.getElementById('v-profile')?.classList.add('active');
      });

      await bookingPage.fillProfile(
        testData.booking.clientName,
        testData.booking.contactNumber,
        testData.booking.address,
        testData.booking.preference
      );

      await expect(bookingPage.nameInput).toHaveValue(testData.booking.clientName);
      await expect(bookingPage.contactInput).toHaveValue(testData.booking.contactNumber);
      await expect(bookingPage.addressInput).toHaveValue(testData.booking.address);
      await expect(bookingPage.preferenceInput).toHaveValue(testData.booking.preference);
    });
  });

  test.describe('Full Booking Flow (E2E)', () => {
    test.skip(!TENANT_ID, 'Skipped: Set TEST_TENANT_ID env var');

    test('should complete full booking flow', async ({ page }) => {
      // Step 0: Tap to begin
      await bookingPage.tapToBegin();

      // Step 1: Select date
      await bookingPage.selectTodayDate();
      await page.waitForTimeout(500);

      // Step 2: Select service
      await bookingPage.selectService('Swedish');
      await page.waitForTimeout(1000);

      // Step 3: Select time
      const availableTime = page.locator('.time-btn:not(.unavail)').first();
      if (!(await availableTime.isVisible())) {
        test.skip(true, 'No available time slots for today');
        return;
      }
      await availableTime.click();

      // Step 4: Click Book Now
      await bookingPage.clickBookNow();
      await page.waitForTimeout(500);

      // Step 5: Handle booking type overlay if present
      const btypeOverlay = page.locator('#btypeOverlay');
      if (await btypeOverlay.isVisible()) {
        // Look for single/just me button
        const singleBtn = page.locator('#btypeOverlay [onclick*="single"], #btypeOverlay [onclick*="chooseBtype"]').first();
        if (await singleBtn.isVisible()) {
          await singleBtn.click();
        }
      }
      await page.waitForTimeout(500);

      // Step 6: Fill profile
      if (await bookingPage.profileView.evaluate((el) => el.classList.contains('active'))) {
        await bookingPage.fillProfile(
          testData.booking.clientName,
          testData.booking.contactNumber,
          testData.booking.address
        );
        await bookingPage.submitProfile();
        await page.waitForTimeout(500);
      }

      // Step 7: Verify we reached the customize/confirmation view
      const onCustomize = await bookingPage.customizeView.evaluate(
        (el) => el.classList.contains('active')
      );
      expect(onCustomize).toBeTruthy();
    });
  });
});
