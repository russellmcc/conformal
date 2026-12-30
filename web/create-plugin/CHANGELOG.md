# @conformal/create-plugin

## 0.13.0

### Minor Changes

- d11867e: Switch generated effect and synth UI builds from Vite to Bun, preserving existing installer license checks and third-party notices.

## 0.12.4

### Patch Changes

- 294ea9c: Generated plug-ins report their packaged version to VST3 hosts. New projects use the numeric part of the Git release tag for plug-in and installer versions.

## 0.12.3

### Patch Changes

- f22cca5: Use Bun 1.5 for generated projects, including its built-in type checker, linter and formatter, and explicitly enable hot reloading in plugin development servers. Generate plugin package declarations with Bun’s native declaration emitter. Use macOS 26 GitHub Actions runners for generated project workflows.

## 0.12.2

### Patch Changes

- c490521: oops can't publish with crate patches

## 0.12.1

### Patch Changes

- a498daf: Add UI smoke test to template
- 5f3e01f: Don't clobber Cargo.toml

## 0.12.0

### Minor Changes

- b729eed: Add vendor to bundle.json
- b078959: don't depend on vst3 crate directly

### Patch Changes

- 77adb9c: Hook up dev-mode script

## 0.11.0

### Minor Changes

- b0815e8: Use bun as a dev server

### Patch Changes

- 37bd8c6: Better versioning for eslint-custom-config

## 0.10.0

### Minor Changes

- beb78dc: Support new `poly` API

## 0.9.0

### Minor Changes

- 9dd82bc: Support new process API
- 4ab21bf: Support new global expression API

## 0.8.2

### Patch Changes

- aa862f2: testing npm provenance

## 0.8.1

### Patch Changes

- 3c1cdbf: Upgrade to vst3-rs 0.3.0

## 0.8.0

### Minor Changes

- 739063e: use isolated installs
- bf6b0e1: update template to eslint 9
- 34ed385: support react compiler and bump to react 19

## 0.7.0

### Minor Changes

- 2b139f7: allow unicode 3.0 license

## 0.6.0

### Minor Changes

- 657e18a: Bump vst3 wrapper version

### Patch Changes

- 74e0f8a: Redact cargo.toml filenames in templates

## 0.5.0

### Minor Changes

- 0d15265: Upgrade rust to 1.90

## 0.4.1

### Patch Changes

- ddc3214: fix gitignore in web folder

## 0.4.0

### Minor Changes

- 07e7800: Default to Rust 2024 edition
- 07e7800: Use workspace to control edition

## 0.3.7

### Patch Changes

- da9a572: Please ignore this change, it's a test of the new deployment system.

## 0.3.6

### Patch Changes

- 818320c: Support differing rust crate versions
