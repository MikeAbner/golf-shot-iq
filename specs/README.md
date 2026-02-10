# Product Specs

This folder is the source of truth for app features to be implemented step by step by AI agents.

## Structure

- `features/`: Individual feature specs in implementation order.
- `templates/`: Reusable templates for writing new specs.

## Naming Convention

Use numbered filenames so implementation order is explicit:

- `001-authentication.md`
- `002-user-profile.md`
- `003-round-tracking.md`

## Recommended Workflow

1. Add a new feature spec file in `features/` using the template.
2. Keep each file focused on one feature.
3. Include clear acceptance criteria and out-of-scope notes.
4. Ask the agent to implement by file number (for example: "implement `001-authentication.md`").

## Quick Start

1. Copy `templates/feature-spec-template.md` into `features/`.
2. Rename it with the next number and feature name.
3. Fill in all sections before implementation.
