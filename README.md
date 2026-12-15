# NotIn Comments

Stops VS Code from auto-closing `(`, `[`, and `{` in comments. Code and strings keep their usual behavior.

## Install

1. [Download the latest VSIX](https://github.com/jtreminio/vscode-notin/releases/latest/download/vscode-notin.vsix).
2. In VS Code, run **Extensions: Install from VSIX…** and select the file.

No configuration needed. Tested with Python, JavaScript, and TypeScript.

## Build from source

Run `npm ci && npm run package` to create `vscode-notin.vsix`.
