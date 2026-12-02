---
name: ai-conventional-commits
description: Generate, validate, and create Git commits following Conventional Commits 1.0.0 with mandatory ai-prefixed types, contextual scopes, configurable AI model and harness metadata, and a fixed Git author. Trigger using /aic or /aicommit, or invoke this skill by name.
triggers:
  - aic
  - aicommit
---

# AI Conventional Commits

## 1. Purpose

This skill standardizes Git commit messages across projects and coding agents using Conventional Commits 1.0.0 with additional project-specific conventions.

The skill MUST enforce the following rules:

1. Every commit type MUST have an `ai-` prefix.
2. Every commit MUST include a scope whenever an identifiable topic, service, module, component, feature, or subsystem exists.
3. The Git commit author MUST be username `codegenning` and email `thecodecritical@gmail.com`.
4. Every commit message MUST end with two metadata footers:
   - `Models: <AI models used>`
   - `Harness: <coding agent or harness used>`
5. The user MUST be asked whether to use default or custom Models and Harness values whenever the skill is triggered.

## 2. Configurable Defaults

This section contains manually editable defaults.

### Default Configuration

    Models: GPT-6
    Harness: Codex
    Author: codegenning

The Models and Harness values above are initial defaults and MUST be updated manually when the working environment changes.

The Author value is fixed unless explicitly changed by the user.

### Runtime Configuration

Whenever the skill is triggered:

1. Read the Default Configuration.
2. Ask the user whether they want to:
   - Use the default Models and Harness.
   - Provide custom Models and Harness.
3. If defaults are selected, use the configured values.
4. If custom values are supplied, use them for the current invocation only.
5. Do not modify the default configuration when custom values are supplied.
6. Do not permanently update defaults unless explicitly requested by the user.

Do not proceed with generating the final commit message until the configuration is resolved.

### Suggested Interaction

    Current defaults:

    Models: GPT-6
    Harness: Codex

    Which configuration would you like to use?

    1. Use defaults.
    2. Provide custom Models and Harness.

If the user selects custom configuration, request both values.

Do not ask the user to provide the Author. Use `codegenning`.

## 3. Conventional Commit Structure

Follow this structure:

    ai-<type>(<scope>): <description>

    [optional body]

    [optional footer(s)]

    Models: <resolved model(s)>
    Harness: <resolved harness>

The scope is mandatory whenever an identifiable affected area exists.

The `ai-` prefix and metadata footers are extensions to the Conventional Commits 1.0.0 specification.

Reference:

https://www.conventionalcommits.org/en/v1.0.0/#specification

## 4. Commit Types

Use the type that best represents the actual changes.

| Type | Purpose |
|---|---|
| ai-feat | Introduces a new feature |
| ai-fix | Fixes a bug |
| ai-chore | Maintenance or miscellaneous tasks |
| ai-docs | Documentation changes |
| ai-style | Formatting or styling without logic changes |
| ai-refactor | Code restructuring without functionality changes |
| ai-perf | Performance improvements |
| ai-test | Adds or modifies tests |
| ai-build | Build system or dependency changes |
| ai-ci | CI/CD configuration changes |
| ai-revert | Reverts a previous commit |

Other appropriate Conventional Commit types MAY be used, provided they retain the `ai-` prefix.

### Type Selection Rules

- Determine the type from the actual changes, not the task description alone.
- Use `ai-feat` for new functionality.
- Use `ai-fix` for correcting unintended behaviour.
- Use `ai-refactor` when internal structure changes without changing functionality.
- Use `ai-chore` for maintenance that does not fit a more specific type.
- Use `ai-perf` for performance improvements.

Do not classify every change as `ai-chore` or `ai-fix` by default.

## 5. Scope Rules

A scope MUST be included whenever the changes relate to an identifiable:

- Topic
- Service
- Module
- Component
- Feature
- Subsystem
- Application area
- Repository area

### Scope Guidelines

1. Inspect the Git diff and repository structure to identify the affected area.
2. Prefer existing project terminology.
3. Use concise, lowercase scope names.
4. Use a singular or established module name where appropriate.
5. Do not invent scopes.
6. If multiple changes affect related areas, use their common scope.
7. If multiple unrelated areas are affected, use the dominant scope or an appropriate broader scope.
8. Omit scope only when no meaningful scope can be identified.

### Examples

    ai-fix(auth): prevent token refresh failure

    ai-feat(api): add pagination support

    ai-chore(deps): update project dependencies

    ai-refactor(player): simplify playback state

    ai-docs(readme): update installation instructions

    ai-test(search): add filtering test cases

### Important

A scope-less commit message MUST be rejected when an appropriate scope can be identified.

## 6. Description Guidelines

Commit descriptions MUST:

- Be concise and meaningful.
- Use imperative wording.
- Describe the actual change.
- Avoid unnecessary implementation details.
- Not end with a period.
- Prefer lowercase unless proper nouns or identifiers require otherwise.

Good examples:

    ai-fix(auth): prevent expired token reuse

    ai-feat(search): support fuzzy matching

    ai-refactor(api): simplify request handling

Bad examples:

    ai-fix: fixed some things

    ai-chore: updates

    ai-feat: added stuff

## 7. Commit Body

A commit body is optional.

Include a body when additional context is useful, such as:

- Why the change was necessary.
- What behaviour changed.
- Important implementation decisions.
- Relevant limitations or considerations.

Do not repeat the commit description in the body.

Keep the body concise and informative.

## 8. Breaking Changes

Breaking changes MUST follow Conventional Commits conventions.

Use `!` immediately before the colon:

    ai-feat(api)!: replace legacy authentication

Include a `BREAKING CHANGE` footer explaining the impact:

    BREAKING CHANGE: API clients must now use OAuth authentication.

The `BREAKING CHANGE` footer MUST remain uppercase.

The mandatory Models and Harness footers MUST follow the breaking-change footer.

## 9. Metadata Footers

Every commit message MUST end with exactly these two metadata footer entries:

    Models: <resolved model(s)>
    Harness: <resolved harness>

### Models

Include the AI model or models that actually contributed to the work.

Examples:

    Models: GPT-6

    Models: GPT-6, Claude Sonnet

### Harness

Identify the actual coding agent or execution harness.

Examples:

    Harness: Codex

    Harness: Claude Code

    Harness: Cursor

### Rules

1. Always include both metadata footers.
2. Preserve the order: Models first, Harness second.
3. Use resolved values from the runtime configuration.
4. Never invent model or harness names.
5. If the actual model cannot be identified, ask the user or use `unknown` when appropriate.
6. Do not include anything after the Harness footer.
7. Do not treat these entries as Git author metadata.

## 10. Git Author Configuration

### Default Author

    codegenning

Every new commit created using this skill MUST use `codegenning` as its Git author name.

### Git Configuration Rules

- Set the author name to `codegenning` for the current commit.
- Do not modify global Git configuration.
- Preserve the existing configured Git email.
- If no valid Git email is configured, ask the user rather than inventing one.
- Do not rewrite or amend existing commits to change their author.
- Do not change the user's global Git identity.

For a new commit, use:

    git -c user.name="codegenning" commit

This ensures the commit uses the configured author name without permanently changing the repository or global Git configuration.

The author name is separate from the Models and Harness message footers.

## 11. Execution Workflow

Whenever the skill is triggered, follow this workflow.

### Step 1: Resolve Configuration

- Read the default Models and Harness.
- Ask the user whether to use defaults or provide custom values.
- Resolve the configuration before proceeding.

### Step 2: Inspect Repository

Inspect the relevant Git state:

    git status --short
    git diff
    git diff --cached

Also inspect relevant repository files when necessary to understand the changes.

Do not assume changes that are not supported by the actual Git state.

### Step 3: Understand Changes

Determine:

- What has changed?
- Why has it changed?
- Which feature, module, service, or component is affected?
- Is the change a feature, fix, refactor, chore, or another type?
- Does it introduce a breaking change?

### Step 4: Determine Commit Structure

Select:

- Commit type.
- Scope.
- Description.
- Optional body.
- Optional additional footers.

Ensure the type uses the mandatory `ai-` prefix.

Ensure the scope is included whenever an identifiable affected area exists.

### Step 5: Resolve Author

Use:

    codegenning

Preserve the existing Git email configuration.

### Step 6: Generate Commit Message

Generate a message following all the conventions and append the resolved Models and Harness metadata.

### Step 7: Validate

Run through the validation checklist before presenting or creating the commit.

### Step 8: Commit

When the user requests an actual commit, use the prepared message and configured author.

Do not automatically stage files.

Do not include unrelated staged changes.

Do not amend existing commits or push to remote repositories unless explicitly requested.

If the user only asks for a commit message, provide the message without creating a commit.

## 12. Commit Message Examples

### Feature

    ai-feat(player): add playback speed controls

    Allow users to adjust audio playback speed.

    Models: GPT-6
    Harness: Codex

### Bug Fix

    ai-fix(auth): prevent token refresh race condition

    Ensure concurrent refresh requests reuse the latest valid token.

    Models: GPT-6
    Harness: Codex

### Chore

    ai-chore(deps): update project dependencies

    Models: GPT-6
    Harness: Codex

### Refactoring

    ai-refactor(api): simplify request processing

    Reduce duplicated request handling logic.

    Models: GPT-6
    Harness: Codex

### Breaking Change

    ai-feat(api)!: replace legacy authentication flow

    Introduce OAuth authentication for API clients.

    BREAKING CHANGE: API clients must now use OAuth authentication.

    Models: GPT-6
    Harness: Codex

### Multiple Models

    ai-refactor(api): simplify request processing

    Models: GPT-6, Claude Sonnet
    Harness: Codex

## 13. Validation Checklist

Before generating or creating any commit, verify:

- [ ] Commit type has the mandatory `ai-` prefix.
- [ ] Commit type accurately represents the changes.
- [ ] Scope is included whenever an identifiable scope exists.
- [ ] Scope accurately represents the affected area.
- [ ] Description is concise and meaningful.
- [ ] Description uses imperative wording.
- [ ] Description does not end with a period.
- [ ] Body is informative and not repetitive.
- [ ] Breaking changes are correctly indicated.
- [ ] Additional footers follow Conventional Commits conventions.
- [ ] Models footer is present.
- [ ] Harness footer is present.
- [ ] Models and Harness are the final two lines, in that order.
- [ ] Git author name is `codegenning`.
- [ ] Existing Git email is preserved.
- [ ] No unrelated files are included.

A commit message that fails any applicable requirement MUST be corrected before use.

## 14. Safety and Permissions

This skill is responsible for commit message generation, validation, and commit creation when requested.

It MUST NOT:

- Automatically stage all modified files.
- Include unrelated changes in a commit.
- Silently discard user changes.
- Amend existing commits without explicit permission.
- Force-push or push without explicit permission.
- Modify global Git configuration.
- Invent author emails, model names, or harness names.
- Ignore the mandatory commit conventions.

When the staged changes contain unrelated work, ask the user to clarify what should be committed.

## 15. Final Principle

Consistency is more important than brevity.

Every commit created using this skill MUST follow the same conventions, regardless of the project, programming language, repository structure, or coding agent being used.

Reference:

https://www.conventionalcommits.org/en/v1.0.0/#specification
