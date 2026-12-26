# Notice

This folder is a modified version of the **Finagotchi mobile app**.

- Upstream: https://github.com/Blockchains/finagotchi_mobile_app
- Commit: `6a3769a` (2026-10-14)
- Author of all upstream commits: Djason Gadiou
- Licence: GNU General Public License v3.0 only. See [LICENSE](./LICENSE).
- `pimuko/LICENSE` is the MIT licence of the Expo starter template upstream was built from.

Everything in `mobile/`, including the changes, is distributed under GPL-3.0-only.

## Changes, from 2026-12-26

- Renamed to Pimuko. New icon set, mascot animation, brand mark, tagline and palette.
- Removed the upstream logos, hardware renders, 3D device model, landing page,
  native `ios/` project, firmware submodule and internal prompt documents.
- Removed the upstream API address, app links, Expo project and Apple account IDs.
- Site address moved to `EXPO_PUBLIC_SITE_URL`. With none set, share links are
  omitted and the waitlist stays closed.
- New bundle ID `com.omniversel.pimuko`, URL scheme `pimuko://`, storage keys and
  login message prefix `pimuko-auth:v1`.

The Bluetooth service and characteristic UUIDs (`0000f1a0…`) are unchanged:
they are the wire contract with devices running the upstream firmware.

Pimuko is not affiliated with or endorsed by Finagotchi Inc. "Finagotchi" is
named here only to credit the source.
