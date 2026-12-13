import { chromium } from "playwright";

const errors = [];
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.on("console", (m) => {
  if (m.type() === "error") errors.push("console: " + m.text());
});
page.on("pageerror", (e) => errors.push("pageerror: " + e.message));

await page.goto("http://localhost:4173/", { waitUntil: "networkidle" });
await page.evaluate(() => localStorage.clear());
await page.reload({ waitUntil: "networkidle" });

await page.locator("button.device-card").first().click();
await page.getByRole("button", { name: /^Enter the lab with/ }).click();
await page.waitForTimeout(500);

const apps = [
  ["Device Manager", "shot-dm.png"],
  ["SurfSim Browser", "shot-browser.png"],
  ["File Explorer", "shot-files.png"],
  ["Command Terminal", "shot-term.png"],
  ["Odon Flasher", "shot-odon.png"],
  ["MiiUnlock", "shot-mi.png"],
  ["EDLRescue", "shot-edl.png"],
];

for (const [title, shot] of apps) {
  if (!(await page.getByRole("dialog", { name: title }).count())) {
    await page.getByRole("button", { name: title, exact: true }).first().click();
  }
  await page.waitForTimeout(350);
  await page.screenshot({ path: shot });
  const dialog = page.getByRole("dialog", { name: title });
  await dialog.getByRole("button", { name: "Close window" }).click();
  await page.waitForTimeout(120);
}

// phone: power on, then USB attach
await page.getByRole("button", { name: /^Power button/ }).click();
await page.waitForTimeout(400);
await page.screenshot({ path: "shot-phone-on.png" });
await page.getByRole("button", { name: /USB cable/ }).click();
await page.waitForTimeout(300);
await page.screenshot({ path: "shot-phone-usb.png" });

// open hardware combos, boot to fastboot
await page.getByRole("button", { name: /Hardware combos/ }).click();
await page.getByRole("button", { name: /Fastboot/ }).click();
await page.waitForTimeout(300);
await page.screenshot({ path: "shot-fastboot.png" });

console.log(JSON.stringify({ errors }, null, 2));
await browser.close();
