# Frontend UI Fix Plan

## Scope

This plan covers UI implementation and validation only. It does not change existing source code or define backend, smart-contract, wallet-library, or security changes. It also excludes `reown-repro.mjs`, unless a future UI integration needs to be added after the wallet-library issue is resolved externally.

## 1. Establish a Single Visual and Layout Foundation

**Priority: Critical**

- Replace inconsistent hard-coded dark, light, and gold color combinations with the existing semantic theme tokens.
- Define the shared missing surface token used by the admin wallet gate and any other invalid theme classes.
- Make dark and light modes visually complete across:
  - Navbar
  - Swap page
  - Swap widget
  - Token selector
  - Admin shell
  - Admin forms
  - Tables
  - Toast notifications
- Remove duplicate or conflicting color declarations in favor of one theme implementation.
- Keep the bronze/gold visual direction as the primary brand treatment.

**Acceptance criteria**
- Every visible surface has intentional dark and light variants.
- No blank, transparent, or browser-default backgrounds appear from undefined utility classes.
- Switching themes updates the full application rather than only the document-level variables.
- Token colors remain consistent between cards, inputs, borders, and buttons.

## 2. Fix the Public Swap Layout and Interaction Hierarchy

**Priority: Critical**

- Stabilize the home page height and spacing so the navbar does not overlap the heading or swap widget on small screens.
- Keep the swap card width constrained and readable across 320 px, 375 px, 768 px, and desktop breakpoints.
- Review the sell/buy input layout to ensure each input, balance label, token button, and loader is visually aligned.
- Preserve the fixed-height status area, but replace truncation with concise, readable wrapping or a dedicated status component.
- Improve the primary action hierarchy:
  - Connect Wallet
  - Swap
  - Paused
  - Amount out of limits
- Prevent layout jumps while quote, balance, and transaction loaders are active.
- Ensure the token selector is usable with touch targets of at least 44 px.

**Acceptance criteria**
- The swap widget fits small mobile viewports without horizontal overflow.
- Sell/buy labels, values, balances, and token controls remain aligned at every breakpoint.
- Loading states do not shift neighboring controls.
- Error states are fully readable rather than truncated.
- The swap card remains the dominant public-page element.

## 3. Clarify Swap Input, Direction, and Transaction Feedback

**Priority: Critical**

- Normalize the sell/buy state presentation after swapping directions or selecting tokens.
- Reset stale preview values when the pair or direction changes.
- Add clear visual states for:
  - Initial empty state
  - Editing sell amount
  - Editing buy amount
  - Preview loading
  - Quote preview complete
  - Approval required
  - Approval pending
  - Swap pending
  - Swap confirmed
  - Rejected or failed transaction
- Replace toast-only transaction status with a visible in-widget status area where appropriate.
- Show a direct BscScan link for confirmed transaction hashes.
- Avoid displaying success or failure with ambiguous native alerts.

**Acceptance criteria**
- Switching direction never leaves stale amounts or mismatched token values.
- The same amount value is never rendered simultaneously in inconsistent sell/buy fields.
- Pending, success, rejection, and failure states are distinguishable and understandable.
- Transaction details remain available until the next user action or an explicit dismiss action.

## 4. Improve the Navbar and Wallet Connection Experience

**Priority: High**

- Make connected, disconnected, connecting, and disconnected-from-extension states visually distinct.
- Keep the address dropdown inside the viewport.
- Convert native `alert()` confirmations into consistent UI feedback.
- Add explicit mobile-menu close behavior after Connect or Disconnect actions.
- Ensure dropdown and mobile menu controls have accessible labels and keyboard behavior.
- Prevent the navbar from obscuring page content at short viewport heights.

**Acceptance criteria**
- Desktop and mobile wallet actions are both discoverable and accessible.
- Copy-address feedback is visible and consistent.
- Dropdowns close on outside click, Escape, and primary user actions.
- Mobile navigation does not require horizontal scrolling.

## 5. Add an Accessible Interaction and Focus System

**Priority: High**

- Add visible keyboard focus styles for links, buttons, inputs, tabs, dropdown items, and modal controls.
- Add proper labels or `aria-label` values to icon-only and token controls.
- Implement modal semantics:
  - Dialog role
  - Accessible title
  - Initial focus
  - Focus containment
  - Escape-to-close
  - Restore focus after close
- Use semantic tab controls with proper selected and panel associations.
- Replace text-only status colors with text or icons.
- Add `aria-live` regions for wallet, quote, loading, and transaction status.
- Avoid emoji as the only status or action indicator.

**Acceptance criteria**
- Core public and admin workflows are usable by keyboard.
- The token and any confirmation dialogs follow a predictable focus lifecycle.
- Status information is announced without relying on color alone.
- Automated accessibility checks report no missing control names or missing dialog titles.

## 6. Rework the Admin Shell for Responsive Use

**Priority: High**

- Preserve the desktop sidebar but add a proper mobile/tablet navigation pattern.
- Ensure the mobile Token Config and Swap Config tabs wrap or scroll cleanly without overflow.
- Remove the duplicated desktop and mobile logout implementations if they are not needed for separate breakpoints.
- Improve spacing around the admin header, metrics cards, and configuration sections.
- On tablet and mobile layouts:
  - Stack metric cards
  - Keep table controls visible
  - Avoid nested horizontal scroll unless the table legitimately requires it
- Add breadcrumbs or a compact current-section label to orient users between Token Config and Swap Config.

**Acceptance criteria**
- The admin dashboard is usable below 1024 px.
- There is one clear navigation model per active breakpoint.
- Main action controls remain visible and not hidden behind the sidebar or fixed headers.
- The admin content width remains readable instead of stretching to long lines.

## 7. Improve the Admin Wallet Gate

**Priority: High**

- Redesign the wallet gate as an explicit connection state rather than a login terminal with disabled/commented form elements.
- Clearly show:
  - Wallet not connected
  - Wallet connected but ownership check pending
  - Wallet address not authorized
  - Wallet authorized
- Replace dense uppercase microcopy with concise headings and explanatory text.
- Keep the wallet action button available only in a valid state.
- Add a visible disconnected/logout state that cannot leave the user in a misleading “verifying” state.

**Acceptance criteria**
- The gate communicates whether the issue is connection or authorization.
- Long technical errors are transformed into concise UI messages.
- The layout fits mobile screens.
- The owner-only content is not presented until its UI state is authorized.

## 8. Simplify and Restructure Admin Configuration Forms

**Priority: High**

- Group the Set Rate/Limit/Fee/Swap forms into clear sections with headings and persistent field labels.
- Split wide fee controls into two responsive cards rather than dense stacked forms.
- Present basis-point values with a visible human-readable percentage preview.
- Add numeric input modes and visible units for all rate, limit, fee, and amount fields.
- Display current values separately from editable values.
- For destructive or privileged actions:
  - Add confirmation dialogs
  - Show recipient and amount in the confirmation
  - Provide a clear pending state
- Improve the rescue/ownership form with mode-specific labels and consistent field ordering.

**Acceptance criteria**
- Users can understand a field’s unit and purpose before editing.
- Fee, rate, limit, and amount values do not overlap or truncate.
- Privileged actions require intentional confirmation.
- Post-submit feedback describes both action status and next state.

## 9. Replace Dense Admin Tables with Responsive Data Views

**Priority: Medium**

- Preserve the transaction table on desktop.
- Convert transaction records into cards or a compact list below a breakpoint.
- Add sticky table headers or a bounded vertical viewport for large lists.
- Keep transaction hash, sender, amounts, fee, and timestamp readable.
- Replace native copy alerts with inline copied feedback.
- Make the BscScan action a clearly labeled external-link button.
- Add empty, loading, and error states for transaction history.

**Acceptance criteria**
- No transaction column requires horizontal scrolling on mobile.
- Copy and explorer actions can be used with keyboard and touch.
- Loading and empty states are visually distinct.
- Desktop tables remain dense but readable.

## 10. Standardize Loading, Empty, and Error Components

**Priority: Medium**

- Create consistent UI patterns for:
  - Full-page transaction loading
  - Inline preview loading
  - Button loading
  - Data loading
  - Empty results
  - Recoverable errors
- Replace generic “Loading...” copy with context-specific status text.
- Use backdrop and stacking rules so the full-page loader is not obscured or misleading.
- Keep the loader centered and disable repeated actions while pending.

**Acceptance criteria**
- Every async operation has one clear visual state.
- Repeated submissions are prevented while pending.
- Users understand what operation is currently pending.

## 11. Clean the UI for Consistency and Maintainability

**Priority: Medium**

- Remove visible commentary-style duplicated components and obsolete UI branches.
- Activate only one implementation for the public layout, swap screen, and admin login.
- Remove unused imports and UI-only dead code.
- Consolidate repeated card, badge, input, button, tab, and dialog styles.
- Keep emoji as optional decoration rather than the sole signifier for status or navigation.
- Use consistent terminology:
  - Buy or Receive
  - Sell or Send
  - Swap
  - Fee
  - Limit
  - Pause/Resume

**Acceptance criteria**
- The rendered UI has no duplicated implementations.
- Shared UI patterns are reused across public and admin surfaces.
- Terminology is consistent throughout the application.

## Proposed Implementation Order

1. Theme and layout foundation
2. Public swap layout and feedback
3. Wallet navbar and mobile menu
4. Admin wallet gate and navigation
5. Accessible modal and focus behavior
6. Admin form restructuring
7. Responsive transaction views
8. Shared loading/error/empty states
9. Final UI cleanup and consistency pass

## Validation Matrix

The implementation should be manually and automatically checked for:

- 320 px, 375 px, 390 px, 768 px, 1024 px, 1280 px, and 1440 px widths
- Dark and light themes
- Disconnected wallet
- Connecting wallet
- Connected authorized wallet
- Connected unauthorized wallet
- Empty and populated swap forms
- Direction reversal
- Token pair selection
- Approval, pending, success, rejection, and failure states
- Admin token, transactions, and swap configuration views
- Keyboard-only operation
- Escape, outside-click, and focus restoration behavior
- Screen-reader labels and live status messages
