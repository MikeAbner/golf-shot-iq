# AGENTS.md

This file defines how AI agents should work in this repository.

## Project Stack

- Backend: Ruby on Rails 8.1
- Database: PostgreSQL
- Frontend bridge: Inertia.js
- Frontend UI: React
- Styling: Tailwind CSS

## Source of Truth for Features

- Primary feature specs live in `spec/features/` at the repo root.
- Implement features in numeric order unless explicitly told otherwise.
- Treat each feature file as a contract:
  - Implement all in-scope requirements.
  - Do not implement out-of-scope items.
  - If required details are missing, make minimal safe assumptions and document them.

## Standard Delivery Workflow

1. Read the target spec file in `spec/features/`.
2. Identify impacted layers:
   - Rails routes/controllers/models/services
   - Inertia response payloads
   - React pages/components
   - Tailwind styling
   - Database schema/migrations
3. Implement end-to-end in small, coherent commits (or one cohesive patch if requested).
4. Add/update automated tests.
5. Run checks locally before finishing.
6. Report:
   - What changed
   - Assumptions made
   - Test results
   - Any follow-up work

## Rails Conventions

- Prefer Rails defaults and convention over configuration.
- Keep controllers thin; move non-trivial logic into models or service objects.
- Use strong parameters and explicit authorization boundaries.
- Handle failures explicitly and return clear HTTP statuses.
- When adding data fields, include:
  - migration
  - model validations
  - any needed indexes/constraints
- Always use double quotes for strings.  e.g. "The cat is cute" is correct and 'The dog is loud' is incorrect.
- all json based responses should use the JSend format which can be found here: https://github.com/omniti-labs/jsend.
- :unprocessable_entity is deprecated in rails now, so we need to use :unprocessable_content instead.
- backend tests should be written with Minitest and should use fixtures to create the data that is needed.
- never use "unless" at the start of a line. Always use an "if" and a "!" (if necessary).  e.g. "if !logged_in" is correct, "unless logged_in" is incorrect.
- Urls should replace spaces with hyphens "-" and never use underscores.

## PostgreSQL Standards

- Use PostgreSQL-native types and constraints where appropriate.
- Add indexes for frequently queried columns and foreign keys.
- Favor reversible migrations.
- Avoid destructive migrations without an explicit request.

## Inertia + React Standards

- Render server-driven pages via Inertia responses from Rails controllers.
- Keep page-level data in Inertia props; avoid unnecessary client duplication.
- Use React components that are small and composable.
- Co-locate page-specific components when practical.
- Handle loading/error/empty states explicitly when applicable.

## HTML Standards

- This app should use semantic HTML 5 elements as a default and only fall back when absolutely necessary.

## Tailwind Standards

- Use utility-first Tailwind classes; avoid custom CSS unless clearly needed.
- Keep spacing, typography, and color usage consistent across screens.
- Ensure responsive behavior for mobile and desktop.
- Prefer reusable UI primitives for repeated patterns.
- Use the component library at https://daisyui.com/ for the components on the page
- All visible form inputs (text, email, password, search, number, url) must match the Sign Up / Sign In visual style.
- Default input class pattern is: `input w-full rounded-none border border-base-content/25 text-base-content placeholder:text-neutral/90 focus:border-primary focus:outline-none`
- Prefer auth-page field structure for labels/errors: `fieldset` + `fieldset-legend` + `label` placeholder/error line so vertical spacing stays consistent across forms.

## Color Scheme

| Role                  | Color       | Hex       | Why it works                          |
| --------------------- | ----------- | --------- | ------------------------------------- |
| Background            | Soft Ivory  | `#FAFAF7` | Warmer than pure white; reduces glare |
| Primary Text          | Charcoal    | `#1F2933` | Strong contrast, easy reading         |
| Secondary Text        | Slate Gray  | `#6B7280` | Data labels, metadata                 |
| Primary Accent        | Deep Teal   | `#1F6F78` | Smart, confident, *not* golf-green    |
| Secondary Accent      | Clay / Sand | `#D6B98C` | Bunker + earth tone without kitsch    |
| Success / Improvement | Muted Sage  | `#7FAE9A` | Golf nod, but restrained              |
| Warning / Miss Trend  | Rust        | `#C65D3A` | Miss patterns, danger zones           |


## Deployment target

This app should function on modern phones, tablets, and desktops computers.  We should default to making sure it works on mobile phones first and we should limit the size of the desktop version so that the layout/design is coherent as the window expands without infinite whitespace between components.

## Testing Expectations

- Add tests for all meaningful behavior changes.
- Prioritize:
  - request/controller specs for endpoints and Inertia payloads
  - model specs for validations and domain logic
  - component/frontend tests if test framework exists
- Minimum acceptance: new behavior is covered and existing tests pass.

## Commands (Typical)

- Install: `bundle install`
- Database setup: `bin/rails db:prepare`
- Run app: `bin/dev` (or project-specific dev command)
- Run tests: `bundle exec rspec`
- Generate a migration `rails g migration <name>`

If project scripts differ, follow project-defined scripts over defaults.

## Safety and Change Rules

- Do not revert unrelated local changes.
- Do not delete files or run destructive commands unless explicitly requested.
- Keep changes focused on the requested feature.
- If you find unexpected repo state changes while working, pause and ask for direction.

## Decision Rules for Ambiguity

- Prefer the simplest implementation that satisfies the current spec.
- Prefer backward-compatible changes.
- Document assumptions in the final handoff.
- If ambiguity could change architecture or data design materially, ask before implementing.

## Output Format for Agent Handoff

When finishing work, provide:

1. Summary of implemented scope
2. File-by-file change list
3. Assumptions and tradeoffs
4. Test commands run and outcomes
5. Remaining risks or next steps
