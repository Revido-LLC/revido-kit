---
"@revido/kit": patch
---

`npx @revido/kit init` adds the package to an app that does not list it, in the version that is running and with the app's own package manager. In an app that names none yet, that is the one that runs the command, as in `pnpm dlx`, `yarn dlx` or `bunx`. It shows the command and asks first. When that fails, or the folder has no package.json, it writes nothing and prints the command to run. It looks for installed packages no further up than the root of the repository.
