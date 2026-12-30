# @conformal/scripts

## 0.13.0

### Minor Changes

- d11867e: Add `conformal-scripts build-ui` to bundle a plug-in UI with Bun and generate third-party notices for the installer. The command requires `allowedUiLicenses` in `bundle.json` and fails if a dependency declares a disallowed license or lacks license text.

### Patch Changes

- Updated dependencies [d11867e]
  - @conformal/create-plugin@0.13.0

## 0.12.0

### Minor Changes

- 294ea9c: Add `--plugin-version` to the `package` command to override the version in `bundle.json` for a single build.

### Patch Changes

- Updated dependencies [294ea9c]
  - @conformal/create-plugin@0.12.4

## 0.11.5

### Patch Changes

- be7f410: force-install when using cargo binstall to work around caching issues

## 0.11.4

### Patch Changes

- d8a6019: Use better webview2 detection

## 0.11.3

### Patch Changes

- 108d88e: Improve phrasing on windows installer
- d97ff9a: better default banner for windows installer

## 0.11.2

### Patch Changes

- f5363f4: Support custom windows installer art
- Updated dependencies [a498daf]
- Updated dependencies [5f3e01f]
  - @conformal/create-plugin@0.12.1

## 0.11.1

### Patch Changes

- c42d43d: Add ad-hoc signing mode (predominantly for testing)
- c42d43d: fix windows installer scripts

## 0.11.0

### Minor Changes

- b729eed: Require vendor in bundle.json
- b729eed: Support package script on windows
- 1a40ff9: Stricter license checks
- 58150bb: Support building windows installers
- 4446ab2: MSRV 1.93.1
- 99ca765: workaround powershell
- 77adb9c: Change parsing for web-scripts

### Patch Changes

- 77adb9c: Add script to turn dev-mode on or off for a plug-in
- d15c573: Support windows in bootstrap script
- Updated dependencies [b729eed]
- Updated dependencies [77adb9c]
- Updated dependencies [b729eed]
- Updated dependencies [b078959]
  - @conformal/create-plugin@0.12.0
  - @conformal/stamp@0.5.0

## 0.10.0

### Minor Changes

- 0e1969c: Do not include miri by default in ci or bootstrap, instead this can be accessed with a `--with-miri` flag

### Patch Changes

- Updated dependencies [37bd8c6]
- Updated dependencies [b0815e8]
  - @conformal/create-plugin@0.11.0

## 0.9.0

### Minor Changes

- 79945ec: support installing only the rust toolchain

### Patch Changes

- Updated dependencies [beb78dc]
  - @conformal/create-plugin@0.10.0

## 0.8.4

### Patch Changes

- Updated dependencies [9dd82bc]
- Updated dependencies [4ab21bf]
  - @conformal/create-plugin@0.9.0

## 0.8.3

### Patch Changes

- aa862f2: testing npm provenance
- Updated dependencies [aa862f2]
  - @conformal/create-plugin@0.8.2
  - @conformal/stamp@0.4.1

## 0.8.2

### Patch Changes

- Updated dependencies [0990b96]
  - @conformal/stamp@0.4.0

## 0.8.1

### Patch Changes

- Updated dependencies [739063e]
- Updated dependencies [bf6b0e1]
- Updated dependencies [34ed385]
  - @conformal/create-plugin@0.8.0

## 0.8.0

### Minor Changes

- 2b139f7: Allow clients to opt-out of CI steps by skipping scripts
- 2b139f7: add check licenses script
- 2b139f7: add required check licenses step to CI

### Patch Changes

- Updated dependencies [2b139f7]
  - @conformal/create-plugin@0.7.0

## 0.7.0

### Minor Changes

- 657e18a: update VST sdk version

### Patch Changes

- Updated dependencies [74e0f8a]
- Updated dependencies [657e18a]
  - @conformal/create-plugin@0.6.0

## 0.6.0

### Minor Changes

- ccfbe2e: Add option for vst sdk version to bootstrap script

## 0.5.0

### Minor Changes

- 0d15265: Upgrade rust to 1.90
- 0d15265: Bump default VST SDK version

### Patch Changes

- Updated dependencies [0d15265]
  - @conformal/create-plugin@0.5.0

## 0.4.3

### Patch Changes

- da1fbc3: Fix bootstrapping for rust miri

## 0.4.2

### Patch Changes

- bb4ecea: Correctly bootstrap rust, including checking for all toolchains

## 0.4.1

### Patch Changes

- a998c14: Fix issue where workspace protocols were not cleaned

## 0.4.0

### Minor Changes

- 07e7800: Use rust 1.85.0 by default

### Patch Changes

- Updated dependencies [07e7800]
- Updated dependencies [07e7800]
  - @conformal/create-plugin@0.4.0
