export default {
  testDir: ".",
  testMatch: "visual.spec.mjs",
  snapshotPathTemplate: "{testDir}/visual/{platform}/{arg}{ext}",
  outputDir: "../../../artifacts/visual-results",
  use: { browserName: "chromium", locale: "en-US", deviceScaleFactor: 1, timezoneId: "UTC" },
};
