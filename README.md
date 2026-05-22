# Spa Manager — Playwright Test Automation

Automated E2E tests for the Spa Manager application using Playwright with Page Object Model.

## Setup

```bash
npm install
npx playwright install
```

## Configuration

Copy `.env.example` to `.env` and fill in your test credentials:

```bash
cp .env.example .env
```

## Running Tests

```bash
# Run all tests
npm test

# Run with browser visible
npm run test:headed

# Run specific test suite
npm run test:login
npm run test:booking

# Open interactive UI mode
npm run test:ui

# View last test report
npm run report
```

## Project Structure

```
spa-manager-tests/
├── pages/                  # Page Object Models
│   ├── base.page.ts        # Base page with shared utilities
│   ├── login.page.ts       # Login page locators & actions
│   ├── booking.page.ts     # Booking page locators & actions
│   └── index.ts            # Barrel export
├── tests/                  # Test specs
│   ├── login.spec.ts       # Login page tests
│   └── booking.spec.ts     # Booking flow tests
├── fixtures/               # Test data & utilities
│   └── test-data.ts        # Shared test data
├── playwright.config.ts    # Playwright configuration
└── .env.example            # Environment variables template
```

## Test Coverage

### Login (`login.spec.ts`)
- Page load & elements visibility
- Tab navigation (Sign In / Create Account)
- Input validation (empty fields, invalid email format)
- Invalid credential error handling
- Forgot password flow
- Successful login (requires env vars)

### Booking (`booking.spec.ts`)
- Page load & home view display
- Date selection & week navigation
- Service category display & selection
- Time slot selection
- Profile form validation
- Full E2E booking flow
