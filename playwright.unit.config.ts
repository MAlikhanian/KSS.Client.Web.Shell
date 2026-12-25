import { defineConfig } from '@playwright/test';

// Unit tests: plain functions and route handlers. No browser, no web server
// and no sign-in, so they run anywhere without a backend.
export default defineConfig({
  testDir: './tests/unit',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: 'list',
  timeout: 10000,
});
