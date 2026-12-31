# Suna Blocks · 0.4.0

This private workspace builds an offline gallery of 24 copyable React examples. The blocks use the five Suna 0.4.0 packages. There is no additional runtime package to install.

From the repository root after installing dependencies:

```sh
pnpm exec turbo run build --filter=@huzstudio/suna-blocks
pnpm --dir packages/suna-blocks preview
```

Open `artifacts/preview-0.4.0/index.html`. Use the React and CSS tabs to copy a component and its sibling `blocks.css`. The Setup tab lists dependencies and global stylesheet imports. Set the root element's `data-theme` attribute to `light` or `dark`. The gallery uses English labels and sample data.

- Dashboard and analytics include interactive charts.
- Login, registration, recovery, profile and notification settings demonstrate local form state.
- Pricing, subscriptions, checkout, invoices and transactions use illustrative amounts.
- Sidebar, application shell, onboarding and landing page cover navigation and product flows.
- Two-factor authentication, password reset and account security use local sample data.
- Billing details, team management and invitations demonstrate editable forms and member roles.
- Contact and error pages include message validation and switchable 404 and 500 states.

Use dummy data only. No authentication, email delivery, persistent storage or payment processing is connected. Switching blocks resets their state.

Run `pnpm --dir packages/suna-blocks test:built` after building. Run `pnpm --dir packages/suna-blocks test:browser` with the Playwright browsers installed for interaction, layout and automated accessibility checks.

Use Full screen to expand a preview inside the browser window. Press Escape to return without losing changes. The invoice prints without the gallery controls.

To install the browsers for the local test suite, run `pnpm --dir packages/suna-blocks exec playwright install chromium firefox webkit`. The suite checks each block in both themes at 320 and 1280 CSS pixels. Automated accessibility checks run in Chromium.
