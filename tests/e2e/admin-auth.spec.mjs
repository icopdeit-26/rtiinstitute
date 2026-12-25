import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

// otplib berasal dari dependensi aplikasi, sama dengan pustaka yang memverifikasi kode di server.
const { authenticator } = createRequire(new URL("../../package.json", import.meta.url))("otplib");
const { RTI_ADMIN_EMAIL: email, RTI_ADMIN_PASSWORD: password, RTI_ADMIN_ENROLLMENT_FILE: enrollment } = process.env;

test("login admin tetap mewajibkan kata sandi benar dan kode MFA", async ({ page }) => {
  test.skip(!enrollment, "Akun uji belum disiapkan.");
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login/);
  const secret = page.locator("input[autocomplete='current-password'], input[type='password']").first();
  await page.locator("input[type='email']").fill(email);
  await secret.fill("kata-sandi-yang-salah-123");
  await page.getByRole("button", { name: /masuk|lanjut|login/i }).first().click();
  await expect(page).toHaveURL(/\/admin\/login/);
  await expect(page.getByRole("alert").filter({ hasText: /./ }).or(page.getByText(/salah|gagal|tidak/i)).first()).toBeVisible();
  await secret.fill(password);
  await page.getByRole("button", { name: /masuk|lanjut|login/i }).first().click();
  const code = page.locator("input[inputmode='numeric'], input[autocomplete='one-time-code']").first();
  await expect(code).toBeVisible();
  const key = readFileSync(enrollment, "utf8").match(/^Kunci pendaftaran: ([A-Z2-7]+)$/m)[1];
  await code.fill(authenticator.generate(key));
  await page.locator("form button[type='submit']").last().click();
  await expect(page).toHaveURL(/\/admin(?!\/login)/);
});
