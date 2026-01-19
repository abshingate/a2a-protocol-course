# Husky Git Hooks

This directory contains Git hooks managed by Husky for the A2A Protocol Training Course.

## Hooks

### `commit-msg`
Validates commit messages using commitlint to enforce Conventional Commits standard.

### `pre-commit`
Runs checks before allowing a commit:
- Code quality checks
- Tests (if configured)

### `pre-push`
Runs comprehensive checks before allowing a push:
- Code quality checks
- Tests
- Common issue detection

## Setup

After cloning the repository, run:
```bash
npm install
```

This will automatically run `husky install` via the `prepare` script.

## Commit Message Format

This project uses [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Types
- `feat`: New feature or module
- `fix`: Bug fix
- `docs`: Documentation only
- `style`: Formatting, whitespace
- `refactor`: Code restructuring
- `perf`: Performance improvement
- `test`: Adding/updating tests
- `build`: Build system/dependencies
- `ci`: CI/CD changes
- `chore`: Maintenance tasks
- `example`: Example code updates
- `exercise`: Exercise updates

### Examples

```
feat(module-03): add weather agent example
fix(weather-agent): correct port number
docs(readme): update installation instructions
chore(deps): update express to latest version
```

## Disabling Hooks

To temporarily disable hooks (not recommended):
```bash
git commit --no-verify
git push --no-verify
```
