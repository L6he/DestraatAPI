/*
* Kokkuvõte: Seleniumi UI Crud testid ratings moodulile WadRatings.vue
* Testib ratings lugemist, uue ratingu lisamist, olemasoleva hinnangu muutmist ja kustutamist.
*/  

import assert from "node:assert/strict";
import { Builder, Browser, By, until, WebDriver } from "selenium-webdriver";

const BASE_URL = process.env.BASE_URL ?? "http://localhost:5173";
const WAD_ID = process.env.TEST_WAD_ID ?? "";

async function readRatingsTest(driver: WebDriver) {
  await driver.get(`${BASE_URL}/wads/${WAD_ID}`);

  const heading = await driver.wait(
    until.elementLocated(By.xpath("//h4[normalize-space()='Ratings']")),
    10000
  );
  assert.equal(await heading.isDisplayed(), true);

  const hasRatingsOrEmptyState = await driver.wait(async () => {
    const items = await driver.findElements(
      By.xpath("//*[contains(text(), '/5') or contains(text(), 'No ratings yet')]")
    );
    return items.length > 0;
  }, 10000);

  assert.equal(hasRatingsOrEmptyState, true);
}

async function createRatingTest(driver: WebDriver, stars = 4) {
  await driver.get(`${BASE_URL}/wads/${WAD_ID}`);

  const starButtons = await driver.wait(
    until.elementsLocated(By.xpath("//form//button[@type='button' and contains(., '★')]")),
    10000
  );
  await starButtons[stars - 1].click();

  const submitButton = await driver.findElement(By.css("form button[type='submit']"));
  await submitButton.click();

  const ratingText = await driver.wait(
    until.elementLocated(By.xpath(`//*[contains(text(), "${stars}/5")]`)),
    10000
  );
  assert.equal(await ratingText.isDisplayed(), true);
}

async function updateRatingTest(driver: WebDriver, newStars = 5) {
  await driver.get(`${BASE_URL}/wads/${WAD_ID}`);

  const starButtons = await driver.wait(
    until.elementsLocated(By.xpath("//form//button[@type='button' and contains(., '★')]")),
    10000
  );
  await starButtons[newStars - 1].click();

  const submitButton = await driver.findElement(By.css("form button[type='submit']"));
  await submitButton.click();

  const updatedText = await driver.wait(
    until.elementLocated(By.xpath(`//*[contains(text(), "${newStars}/5")]`)),
    10000
  );
  assert.equal(await updatedText.isDisplayed(), true);
}

async function deleteRatingTest(driver: WebDriver) {
  await driver.get(`${BASE_URL}/wads/${WAD_ID}`);

  const deleteButton = await driver.wait(
    until.elementLocated(
      By.xpath("//button[normalize-space()='Delete' or normalize-space()='Remove']")
    ),
    10000
  );
  await deleteButton.click();

  const alert = await driver.wait(until.alertIsPresent(), 10000);
  await alert.accept();

  await driver.wait(async () => {
    const remaining = await driver.findElements(
      By.xpath("//button[normalize-space()='Delete' or normalize-space()='Remove']")
    );
    return remaining.length === 0;
  }, 10000);
}

async function run() {
  if (!WAD_ID) {
    throw new Error("Määra TEST_WAD_ID, et avada WAD-i vaade koos WadRatings.vue komponendiga.");
  }

  const driver: WebDriver = await new Builder().forBrowser(Browser.CHROME).build();
  try {
    await readRatingsTest(driver);
    await createRatingTest(driver, 4);
    await updateRatingTest(driver, 5);
    await deleteRatingTest(driver);
  } finally {
    await driver.quit();
  }
}

run();