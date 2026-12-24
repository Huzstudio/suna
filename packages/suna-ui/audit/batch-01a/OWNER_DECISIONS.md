# Batch 01A owner decision

The owner superseded the legacy Button compatibility requirement recorded in the [historical checkpoint](REPORT.md). Replace the legacy implementation and its inline styles at the canonical root and granular Button exports. Use `@payhuz/suna-ui/button.css` for component styles. IconButton retains its approved API and granular entry. Transitional exports and adapters are outside scope.

Dashboard remains in place. Its existing appearance is outside Batch 01A acceptance. Only mechanical adjustments needed by compilation or mandatory checks are authorized, without changes to business logic or weaker checks. Other consumer conflicts require separate reporting. The remaining Batch 01A acceptance and publication gates still apply.

## Open loading geometry decision

The supplied Button specification requires keeping the visible label and adding a spinner before it when there is no leading icon. It requires stable width or owner approval for expansion. The current Batch request requires stable loading layout. The historical design decision in `d63cfc6` removes empty icon slots and records that loading can widen. The new owner decision resolves the export question and leaves the current loading requirements in force.

For an intrinsically sized MD Button with no leading icon and a label wide enough to exceed the minimum width, the loading row adds a 16 px spinner and 8 px gap. The label and reference padding remain present. Keeping all these properties requires 24 px of additional content width. The alternatives are reserving that space in the non-loading state or permitting growth in loading. Reserving space changes the resting intrinsic footprint and reverses the historical empty-slot behavior. Select which constraint to relax before accepting the component layout. The current draft implements the content slots, with component CSS and browser measurements pending.

## Resolution of loading geometry

The owner superseded the original loading compositions for all 40 loading references (20 per component). Button hides the label and both icon slots and shows a centered spinner over the original content. IconButton retains its hidden icon in layout and overlays the spinner at the same center. Opacity hides the original content visually while retaining its contribution to the accessible name and layout. The spinner remains decorative. Color, sizing, spinner geometry, radius, padding and the remaining reference states retain their existing authority. The original Markdown and Figma references remain intact.
