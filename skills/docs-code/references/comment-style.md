# Comment style

Detect project conventions first. If a project already uses a comment style, follow it.

| Language | File header | Doc comments | Inline |
| --- | --- | --- | --- |
| JS / TS | `/** @file ... */` or `//` | TSDoc `/** ... */` | `//` |
| JSX / TSX | same as JS / TS | TSDoc on exports | `//` outside JSX, `{/* ... */}` inside JSX |
| Python | `"""Module docstring."""` | `"""..."""` | `#` |
| Shell | `# ...` | `# ...` | `#` |
| Go | `// ...` | `// ...` | `//` |
| Rust | `//! ...` | `/// ...` | `//` |
| Java / Kotlin | `/** ... */` | `/** ... */` | `//` |
| C / C++ | `/* ... */` | `/** ... */` | `//` |
| Ruby | `# ...` | `# ...` | `#` |
| Lua | `-- ...` | `--- ...` | `--` |

For JS / TS options and schema fields, use the project’s TSDoc or JSDoc tags. Include `@default` only when you have verified the default.

```ts
/**
 * @description Skip workspace file-change subscriptions while keeping plugin resources enabled.
 * @default true
 */
skipWorkspaceSubscriptions?: boolean;
```

Use `{/* ... */}` inside JSX markup and normal JS comments outside it.

For packages, check `package.json` exports and follow public entry points through re-exports. A file-local export alone does not establish a public API. Add `@example` only for non-obvious real usage, such as a required integration step. Skip placeholder calls and examples that repeat a type.

Follow the language of nearby comments and avoid emojis. Cite sources for adapted code, standards, and external issues.
