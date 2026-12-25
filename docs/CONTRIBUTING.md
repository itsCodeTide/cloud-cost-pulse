# Contributing

Use Node 26 LTS and npm workspaces. Keep financial calculations in `packages/finops-engine`, shared request/data contracts in `packages/contracts`, and persistence in `packages/database`. Never log secrets or raw billing content. Use deterministic fixtures and preserve workspace scope in every read and write. Run the relevant workspace typecheck/build and tests before opening a change.
