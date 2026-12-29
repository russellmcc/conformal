# create-conformal

## 0.14.6

### Patch Changes

- d11867e: Switch generated effect and synth UI builds from Vite to Bun, preserving existing installer license checks and third-party notices.
- Updated dependencies [d11867e]
  - @conformal/create-plugin@0.13.0

## 0.14.5

### Patch Changes

- 294ea9c: Generated plug-ins report their packaged version to VST3 hosts. New projects use the numeric part of the Git release tag for plug-in and installer versions.
- Updated dependencies [294ea9c]
  - @conformal/create-plugin@0.12.4

## 0.14.4

### Patch Changes

- f22cca5: Use Bun 1.5 for generated projects, including its built-in type checker, linter and formatter, and explicitly enable hot reloading in plugin development servers. Generate plugin package declarations with Bun’s native declaration emitter. Use macOS 26 GitHub Actions runners for generated project workflows.
- Updated dependencies [f22cca5]
  - @conformal/create-plugin@0.12.3

## 0.14.3

### Patch Changes

- Bump create-conformal when synced template dependency versions change.

## 0.14.2

### Patch Changes

- Bump create-conformal when synced template dependency versions change.

## 0.14.1

### Patch Changes

- Bump create-conformal when synced template dependency versions change.

## 0.14.0

### Minor Changes

- 69eb6ea: bump dependencies

## 0.13.3

### Patch Changes

- 73dd281: remove crates patch

## 0.13.2

### Patch Changes

- c7bc932: override wray with crate patch to workaround bug

## 0.13.1

### Patch Changes

- c490521: oops can't publish with crate patches
- Updated dependencies [c490521]
  - @conformal/create-plugin@0.12.2

## 0.13.0

### Minor Changes

- 5f3e01f: Use cargo patch to workaround wry bug

### Patch Changes

- a498daf: Add UI smoke test to template
- Updated dependencies [a498daf]
- Updated dependencies [5f3e01f]
  - @conformal/create-plugin@0.12.1

## 0.12.1

### Patch Changes

- 0f26266: Fix for windows CI in template

## 0.12.0

### Minor Changes

- b729eed: Add vendor to bundle.json
- 4446ab2: MSRV 1.93.1

### Patch Changes

- 58150bb: Support building windows installer in github workflow
- d15c573: add \_ to unused var patterns in eslint defaults
- 77adb9c: Hook up dev-mode script
- Updated dependencies [b729eed]
- Updated dependencies [77adb9c]
- Updated dependencies [b729eed]
- Updated dependencies [b078959]
  - @conformal/create-plugin@0.12.0
  - @conformal/stamp@0.5.0

## 0.11.0

### Minor Changes

- b0815e8: Use bun as a dev server

### Patch Changes

- 37bd8c6: Better versioning for eslint-custom-config
- 87e9547: Use macos-15 github runner
- Updated dependencies [37bd8c6]
- Updated dependencies [b0815e8]
  - @conformal/create-plugin@0.11.0

## 0.10.0

### Minor Changes

- 79945ec: Add caching to github actions

### Patch Changes

- d2a2998: Put miri builds in a separate target so they don't overwrite regular debug builds
- 5de8e71: add LTO to template cargo to improve default speed
- Updated dependencies [beb78dc]
  - @conformal/create-plugin@0.10.0

## 0.9.0

### Minor Changes

- 5244201: Update to new processing API

### Patch Changes

- Updated dependencies [9dd82bc]
- Updated dependencies [4ab21bf]
  - @conformal/create-plugin@0.9.0

## 0.8.2

### Patch Changes

- aa862f2: testing npm provenance
- Updated dependencies [aa862f2]
  - @conformal/create-plugin@0.8.2
  - @conformal/stamp@0.4.1

## 0.8.1

### Patch Changes

- Updated dependencies [0990b96]
  - @conformal/stamp@0.4.0

## 0.8.0

### Minor Changes

- 739063e: use isolated installs
- bf6b0e1: update template to eslint 9
- 34ed385: support react compiler and bump to react 19

### Patch Changes

- Updated dependencies [739063e]
- Updated dependencies [bf6b0e1]
- Updated dependencies [34ed385]
  - @conformal/create-plugin@0.8.0

## 0.7.0

### Minor Changes

- 2b139f7: Support check-licenses script

### Patch Changes

- Updated dependencies [2b139f7]
  - @conformal/create-plugin@0.7.0

## 0.6.2

### Patch Changes

- 74e0f8a: Redact cargo.toml filenames in templates
- Updated dependencies [74e0f8a]
- Updated dependencies [657e18a]
  - @conformal/create-plugin@0.6.0

## 0.6.1

### Patch Changes

- 0ec3cc7: improve publish script

## 0.6.0

### Minor Changes

- b695473: use hoisted linker to support bun 1.3.0

## 0.5.0

### Minor Changes

- 0d15265: Upgrade rust to 1.90

### Patch Changes

- Updated dependencies [0d15265]
  - @conformal/create-plugin@0.5.0

## 0.4.1

### Patch Changes

- d4b89a8: Fix version dependencies
- Updated dependencies [ddc3214]
  - @conformal/create-plugin@0.4.1

## 0.4.0

### Minor Changes

- 07e7800: Default to Rust 2024 edition
- 07e7800: Use workspace to control edition

### Patch Changes

- 07e7800: Lock rust version in bootstrap github action
- Updated dependencies [07e7800]
- Updated dependencies [07e7800]
  - @conformal/create-plugin@0.4.0
