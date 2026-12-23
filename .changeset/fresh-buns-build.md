---
"create-conformal": patch
"@conformal/create-plugin": patch
"@conformal/plugin": patch
---

Use Bun 1.5 for generated projects, including its built-in type checker, linter and formatter, and explicitly enable hot reloading in plugin development servers. Generate plugin package declarations with Bun’s native declaration emitter. Use macOS 26 GitHub Actions runners for generated project workflows.
