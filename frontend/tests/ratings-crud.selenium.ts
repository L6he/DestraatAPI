/*
* Kokkuvõte: Seleniumi UI Crud testid ratings moodulile WadRatings.vue
* Testib ratings lugemist, uue ratingu lisamist, olemasoleva hinnangu muutmist ja kustutamist.
*/  
 *Kokkuvõte: Seleniumi UI CRUD testid ratings moodulile WadRatings.vue
 *Testib ratings lugemist, uue ratingu lisamist, olemasoleva hinnangu muutmist ja kustutamist.
 */

import assert from "node:assert/strict";
import { Builder, Browser, By, until, WebDriver } from "selenium-webdriver";

const BASE_URL = process.env.BASE_URL ?? "http://localhost:5173";
const WAD_ID = process.env.TEST_WAD_ID ?? "";
const TEST_USER_EMAIL = process.env.TEST_USER_EMAIL ?? "";
const TEST_USER_PASSWORD = process.env.TEST_USER_PASSWORD ?? "";

const RATINGS_SECTION_XPATH = "//h4[normalize-space()='Ratings']/ancestor::section[1]";

async function navigateToWadsSpa(driver: WebDriver) {
  const currentUrl = await driver.getCurrentUrl();
  if (currentUrl.startsWith(`${BASE_URL}/wads`)) {
    return;
  }

  const wadsLinks = await driver.findElements(
    By.xpath("//a[normalize-space()='WADS' or contains(@href, '/wads')]")
  );
  if (wadsLinks.length > 0) {
    await driver.executeScript("arguments[0].scrollIntoView({ block: 'center' });", wadsLinks[0]);
    await wadsLinks[0].click();
    await driver.wait(async () => {
      const u = await driver.getCurrentUrl();
      return u.startsWith(`${BASE_URL}/wads`);
    }, 10000);
  } else {
    await driver.get(`${BASE_URL}/wads`);
  }
}

async function loginIfConfigured(driver: WebDriver) {
  if (!TEST_USER_EMAIL || !TEST_USER_PASSWORD) {
    return;
  }

  const currentUrl = await driver.getCurrentUrl();
  if (!currentUrl.includes("/login")) {
    const signInLinks = await driver.findElements(
      By.xpath(
        "//a[contains(normalize-space(.), 'Sign in') or @href='/login'] | //button[contains(normalize-space(.), 'Sign in')]"
      )
    );
    if (signInLinks.length > 0) {
      await driver.executeScript("arguments[0].scrollIntoView({ block: 'center' });", signInLinks[0]);
      await signInLinks[0].click();
    } else {
      await driver.get(`${BASE_URL}/login`);
    }
  }

  const emailInput = await driver.wait(
    until.elementLocated(By.css("form.form-signin #emailAddress, #emailAddress")),
    10000
  );
  await driver.executeScript("arguments[0].scrollIntoView({ block: 'center' });", emailInput);
  await emailInput.clear();
  await emailInput.sendKeys(TEST_USER_EMAIL);

  const passwordInput = await driver.wait(
    until.elementLocated(By.css("form.form-signin #Password, #Password")),
    10000
  );
  await driver.executeScript("arguments[0].scrollIntoView({ block: 'center' });", passwordInput);
  await passwordInput.clear();
  await passwordInput.sendKeys(TEST_USER_PASSWORD);

  const submitBtn = await driver.wait(
    until.elementLocated(By.css("form.form-signin button[type='submit']")),
    10000
  );
  await driver.executeScript("arguments[0].scrollIntoView({ block: 'center' });", submitBtn);
  await submitBtn.click();

  await driver.wait(async () => {
    const errors = await driver.findElements(
      By.xpath("//*[contains(text(), 'Invalid email or password.')]")
    );
    if (errors.length > 0) {
      throw new Error("Sisselogimine ebaõnnestus: Invalid email or password.");
    }
    const urlAfterLogin = await driver.getCurrentUrl();
    return !urlAfterLogin.includes("/login");
  }, 10000);

  await navigateToWadsSpa(driver);
}

async function openWadRatings(driver: WebDriver) {
  await navigateToWadsSpa(driver);

  if (WAD_ID) {
    const wadXpath = `//*[contains(normalize-space(.), "${WAD_ID}")]/ancestor-or-self::*[self::li or self::div][1]//button[1] | //*[contains(normalize-space(.), "${WAD_ID}")]/preceding-sibling::button[1] | //*[contains(normalize-space(.), "${WAD_ID}")]`;
    const wadTarget = await driver.wait(until.elementLocated(By.xpath(wadXpath)), 10000);
    await driver.executeScript("arguments[0].scrollIntoView({ block: 'center' });", wadTarget);
    await wadTarget.click();
  }

  const heading = await driver.wait(
    until.elementLocated(By.xpath(`${RATINGS_SECTION_XPATH}//h4[normalize-space()='Ratings']`)),
    10000
  );
  await driver.executeScript("arguments[0].scrollIntoView({ block: 'center' });", heading);
  assert.equal(await heading.isDisplayed(), true);
}

async function readRatingsTest(driver: WebDriver) {
  await openWadRatings(driver);

  const hasRatingsOrEmptyState = await driver.wait(async () => {
    const items = await driver.findElements(
      By.xpath(
        `${RATINGS_SECTION_XPATH}//*[contains(text(), '/ 5') or contains(text(), '/5') or contains(text(), 'No ratings yet')]`
      )
    );
    return items.length > 0;
  }, 10000);

  assert.equal(hasRatingsOrEmptyState, true);
}

async function setRatingStarsAndSubmit(driver: WebDriver, stars: number) {
  const guestPrompt = await driver.findElements(
    By.xpath(`${RATINGS_SECTION_XPATH}//*[contains(text(), 'Sign in to rate this WAD.')]`)
  );
  if (guestPrompt.length > 0) {
    throw new Error(
      "Ratings vorm pole nähtaval, sest kasutaja ei ole sisse logitud ('Sign in to rate this WAD.')."
    );
  }

  const starButton = await driver.wait(
    until.elementLocated(
      By.xpath(
        `${RATINGS_SECTION_XPATH}//form//button[@type='button' and normalize-space()='${stars} ★']`
      )
    ),
    10000
  );
  await driver.executeScript("arguments[0].scrollIntoView({ block: 'center' });", starButton);
  await starButton.click();

  const submitButton = await driver.findElement(
    By.xpath(`${RATINGS_SECTION_XPATH}//form//button[@type='submit']`)
  );
  await driver.executeScript("arguments[0].scrollIntoView({ block: 'center' });", submitButton);
  await submitButton.click();

  await driver.wait(async () => {
    const matches = await driver.findElements(
      By.xpath(
        `${RATINGS_SECTION_XPATH}//*[contains(text(), '(${stars}/5)') or contains(text(), '${stars}.0 / 5')]`
      )
    );
    return matches.length > 0;
  }, 10000);
}

async function createRatingTest(driver: WebDriver, stars = 4) {
  await openWadRatings(driver);
  await setRatingStarsAndSubmit(driver, stars);
}

async function updateRatingTest(driver: WebDriver, newStars = 5) {
  await openWadRatings(driver);
  await setRatingStarsAndSubmit(driver, newStars);
}

async function deleteRatingTest(driver: WebDriver) {
  await openWadRatings(driver);

  const deleteButtons = await driver.wait(
    until.elementsLocated(
      By.xpath(
        `${RATINGS_SECTION_XPATH}//button[normalize-space()='Remove' or normalize-space()='Delete']`
      )
    ),
    10000
  );
  const beforeCount = deleteButtons.length;

  await driver.executeScript(
    "arguments[0].scrollIntoView({ block: 'center' });",
    deleteButtons[0]
  );
  await deleteButtons[0].click();

  const alert = await driver.wait(until.alertIsPresent(), 10000);
  await alert.accept();

  await driver.wait(async () => {
    const remaining = await driver.findElements(
      By.xpath(
        `${RATINGS_SECTION_XPATH}//button[normalize-space()='Remove' or normalize-space()='Delete']`
      )
    );
    return remaining.length < beforeCount;
  }, 10000);
}

async function run() {
  const driver: WebDriver = await new Builder().forBrowser(Browser.CHROME).build();
  try {
    await readRatingsTest(driver);

    if (TEST_USER_EMAIL && TEST_USER_PASSWORD) {
      await loginIfConfigured(driver);
      await createRatingTest(driver, 4);
      await updateRatingTest(driver, 5);
      await deleteRatingTest(driver);
    } else {
      console.log(
        "Märkus: TEST_USER_EMAIL ja TEST_USER_PASSWORD on määramata — kirjutavad CRUD sammud (Create/Update/Delete) jäeti vahele, sest vorm nõuab sisselogitud kasutajat."
      );
    }
  } finally {
    await driver.quit();
  }
}

run();
