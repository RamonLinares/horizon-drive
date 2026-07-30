Original prompt: In mobile I cannot click on play, the screen doesn't scroll...

- Root cause: the four-card circuit selector exceeded the portrait viewport, but `.ms-col` grew with its contents, so `.ms-scroll` never became an actual scroll container.
- Fixed: constrain `.ms-col` to its grid row and allow `.ms-list` to shrink/grow so the card list scrolls while Start remains pinned in view.
- Regression coverage: updated the main-screen probe for the four-circuit catalogue and added portrait-phone checks for a visible, pinned Start button plus the list's scroll affordance.
- Verified: production build passes; a 390x844 real-touch Chromium context scrolled the list through its full 162px range while Start remained visible; tapping Start removed the menu and began the existing boot flow.
- Screenshot reviewed: `output/web-game-mobile-fix/touch-scrolled.png` shows all four circuits reachable with the Start button fixed above the touch legend.
- Note: the generic game client ran and entered the boot scene; its headless WebGL capture did not expose `render_game_to_text`, which this project does not currently implement. Existing `window.__menu` / `window.__game` probe handles remain the project's automation surface.
