# Blockers

No blockers yet.

## P7 GitHub live client
@octokit/rest and @octokit/auth-app are required by the architecture for the live GitHub gateway, and they are not on the dependency allow-list. No source file imports them. The live gateway is an interface tested with a mock. Wire the official packages when the owner adds them to the allow-list. The names are already listed in package.json from the scaffold and were left in place.
