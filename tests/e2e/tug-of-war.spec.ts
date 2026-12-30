import { expect, test, type Page } from "@playwright/test";

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const KEYS = { "Red team": "ASDF", "Blue team": "HJKL" } as const;
type Team = keyof typeof KEYS;

function panel(page: Page, team: Team) {
  return page.getByRole("region", { name: `${team} question` });
}

/** Reads "Find the HCF of a and b." and returns the key of the right or a wrong choice. */
async function keyFor(page: Page, team: Team, right: boolean) {
  const box = panel(page, team);
  await expect(box.getByRole("button").first()).toBeEnabled();
  const question = (await box.locator("p").first().textContent()) ?? "";
  const answer = (question.match(/\d+/g) ?? []).map(Number).reduce(gcd);
  const labels = await box.getByRole("button").allTextContents();
  const index = labels.findIndex(
    (label) => (label.slice(1) === String(answer)) === right,
  );
  expect(index, question).toBeGreaterThanOrEqual(0);
  return { key: KEYS[team][index], question };
}

test("two teams pick creatures and pull the rope with HCF answers", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.goto("/apps/classroom-games");
  await page.evaluate(() =>
    localStorage.removeItem("lskc.classroom-games.tug"),
  );
  await page.getByRole("button", { name: "Set up game · Tug of War" }).click();

  await page.getByLabel("Ask for").selectOption("hcf");
  await page.getByLabel("Numbers in each question").selectOption("two");
  await page.getByLabel("Include word problems").uncheck();
  await page.getByLabel("Winning lead").fill("2");
  await page.getByRole("button", { name: /Choose characters/ }).click();

  await expect(
    page.getByRole("heading", { name: "Choose your creatures" }),
  ).toBeVisible();
  const red = page.getByRole("group", { name: "Red team: choose a creature" });
  const blue = page.getByRole("group", {
    name: "Blue team: choose a creature",
  });
  await expect(red.getByRole("radio")).toHaveCount(10);
  await expect(
    page.getByRole("button", { name: "Start the tug!" }),
  ).toBeDisabled();
  await red.getByRole("radio", { name: /Primo/ }).check({ force: true });
  await expect(blue.getByRole("radio", { name: /Primo/ })).toBeDisabled();
  await blue.getByRole("radio", { name: /Draco/ }).check({ force: true });
  await expect(page.getByText("Blue team chose Draco.")).toBeVisible();

  // Sound starts off, as the site rules require, and can be switched on.
  const sound = page.getByRole("button", { name: "Sound" });
  await expect(sound).toHaveAttribute("aria-pressed", "false");
  await sound.click();
  await expect(sound).toHaveAttribute("aria-pressed", "true");
  await sound.click();
  await expect(sound).toHaveAttribute("aria-pressed", "false");
  await page.getByRole("button", { name: "Start the tug!" }).click();

  await expect(
    page.getByRole("img", {
      name: /Tug of war between Red team and Blue team/,
    }),
  ).toBeVisible();
  await expect(page.getByText("Even", { exact: true })).toBeVisible();
  await expect(panel(page, "Red team").getByText("Level 1")).toBeVisible();
  await expect(panel(page, "Blue team").getByText("Level 1")).toBeVisible();

  // A right answer pulls the rope one step.
  const first = await keyFor(page, "Red team", true);
  await page.keyboard.press(first.key);
  await expect(page.getByText("Red team leads by 1")).toBeVisible();

  // A wrong answer shows the factor lists, then waits for Next question.
  const wrong = await keyFor(page, "Blue team", false);
  await page.keyboard.press(wrong.key);
  await expect(
    panel(page, "Blue team").getByText(
      /Not quite\. The answer is \d+\. You chose \d+\./,
    ),
  ).toBeVisible();
  await expect(
    panel(page, "Blue team").getByText(/^HCF of \d+ and \d+ = \d+$/),
  ).toBeVisible();
  const next = panel(page, "Blue team").getByRole("button", {
    name: "Next question",
  });
  await expect(next).toBeEnabled({ timeout: 4000 });
  await next.click();
  await expect(panel(page, "Blue team").getByRole("button")).toHaveCount(4);

  // The second right answer reaches the winning lead of 2.
  await expect(panel(page, "Red team").locator("p").first()).not.toHaveText(
    first.question,
  );
  const second = await keyFor(page, "Red team", true);
  await page.keyboard.press(second.key);
  await expect(
    page.getByRole("heading", { name: "Red team wins!" }),
  ).toBeVisible();
  await expect(page.getByText("2 correct out of 2")).toBeVisible();
  await expect(page.getByText("0 correct out of 1")).toBeVisible();
  await expect(page.getByText("Questions to review")).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);

  // Play again starts level, with the same creatures.
  await page.getByRole("button", { name: "Play again" }).click();
  await expect(page.getByText("Even", { exact: true })).toBeVisible();
  await expect(panel(page, "Red team").getByRole("button")).toHaveCount(4);
});

test("a long question and all four answers fit on one projector screen", async ({
  page,
}) => {
  // The owner's laptop: a 1920-wide browser with toolbars, so 990 px tall.
  await page.setViewportSize({ width: 1909, height: 990 });
  const long =
    "A club has 14 S1 students, 49 S2 students and 56 S3 students. They form teams. Every team has the same number of students from each form. What is the greatest number of teams? Think about which factors the three numbers share before you answer.";
  await page.goto("/apps/classroom-games");
  await page.evaluate(
    (bank) =>
      localStorage.setItem(
        "lskc.classroom-games.tug",
        JSON.stringify({
          bank: "custom",
          raw: bank,
          picks: ["primo", "ripple"],
          lead: "4",
        }),
      ),
    [
      `${long} | 7 | 1 | 14 | 392`,
      `${long} Second copy. | 7 | 1 | 14 | 392`,
    ].join("\n"),
  );
  await page.getByRole("button", { name: "Set up game · Tug of War" }).click();
  await page.getByRole("button", { name: /Choose characters/ }).click();
  await page.getByRole("button", { name: "Start the tug!" }).click();

  for (const team of ["Red team", "Blue team"] as const) {
    const box = panel(page, team);
    await expect(box.getByRole("button")).toHaveCount(4);
    for (const button of await box.getByRole("button").all()) {
      const rect = (await button.boundingBox())!;
      expect(rect.y).toBeGreaterThanOrEqual(0);
      expect(rect.y + rect.height).toBeLessThanOrEqual(990);
    }
    const question = box.locator("p").first();
    const fits = await question.evaluate(
      (el) =>
        el.scrollHeight <= el.clientHeight + 1 &&
        el.getBoundingClientRect().bottom <= innerHeight,
    );
    expect(fits).toBe(true);
    const size = await question.evaluate((el) =>
      parseFloat(getComputedStyle(el).fontSize),
    );
    expect(size).toBeGreaterThanOrEqual(18);
  }
  await expect(
    page.getByRole("img", { name: /Tug of war between/ }),
  ).toBeInViewport();
});

test("a short laptop screen shows the whole question, the answers and Next question", async ({
  page,
}) => {
  // A laptop with display scaling: only 600 px tall.
  await page.setViewportSize({ width: 1280, height: 600 });
  await page.goto("/apps/classroom-games");
  await page.evaluate(() =>
    localStorage.setItem(
      "lskc.classroom-games.tug",
      JSON.stringify({
        bank: "hcfLcm",
        kinds: "hcf",
        counts: "two",
        wordProblems: false,
        picks: ["zappi", "flurry"],
        lead: "4",
      }),
    ),
  );
  await page.getByRole("button", { name: "Set up game · Tug of War" }).click();
  await page.getByRole("button", { name: /Choose characters/ }).click();
  await page.getByRole("button", { name: "Start the tug!" }).click();

  async function inView(team: Team) {
    const box = panel(page, team);
    for (const button of await box.getByRole("button").all()) {
      const rect = (await button.boundingBox())!;
      expect(rect.y + rect.height).toBeLessThanOrEqual(600);
    }
    const fits = await box
      .locator(":scope > p, :scope > div[class*=feedback]")
      .first()
      .evaluate((el) => el.scrollHeight <= el.clientHeight + 1);
    expect(fits).toBe(true);
  }
  await inView("Red team");
  await inView("Blue team");

  const wrong = await keyFor(page, "Blue team", false);
  await page.keyboard.press(wrong.key);
  const next = panel(page, "Blue team").getByRole("button", {
    name: "Next question",
  });
  await expect(next).toBeEnabled({ timeout: 4000 });
  await inView("Blue team");
  await expect(next).toBeInViewport();
});
