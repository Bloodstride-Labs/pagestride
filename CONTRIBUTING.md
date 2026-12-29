# Contributing to Pagestride

**Coding agents must read [AGENTS.md](AGENTS.md) before making changes or opening a pull request.**

Choose an [open starter task](https://github.com/Bloodstride-Labs/pagestride/labels/good%20first%20issue). Check the comments and describe your plan before beginning. Questions are welcome in [Discussions](https://github.com/Bloodstride-Labs/pagestride/discussions).

Fork main and keep each pull request focused on one change. For a demo or documentation change, follow the [quickstart](README.md#quickstart). Check keyboard operation and a narrow screen. Use synthetic inputs with no private data.

For changes to the format or calculations, keep the implementation in Blood. Add an independent regression example, run the [native build](README.md#native-build) and commit regenerated headers and WebAssembly where applicable. Include the issue number, commands, environment and observed output in your PR. Report any checks you could not run.

## Pull request requirements

Use the [PR template](.github/pull_request_template.md) and include verification results. All authors except harshitgupta31415 must declare AI use. If assisted, list the model names on a separate `Model:` line, describe their role and explain how you checked the result.
