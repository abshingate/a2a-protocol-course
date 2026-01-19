# Contributing to A2A Protocol Training Course

Thank you for contributing to this training course! This document outlines the contribution guidelines.

## Commit Message Convention

This project uses [Conventional Commits](https://www.conventionalcommits.org/) to maintain a clear and consistent commit history.

### Format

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

### Scopes

Common scopes for this project:
- `module-01` through `module-08`: Training modules
- `weather-agent`, `flight-agent`, etc.: Specific agents
- `examples`: Example code
- `docs`: Documentation
- `common`: Shared utilities
- `config`: Configuration files

### Examples

```bash
# Good commit messages
feat(module-03): add weather agent example
fix(weather-agent): correct port number in server
docs(readme): update installation instructions
chore(deps): update express to latest version
example(trip-planner): add complete orchestrator implementation

# Bad commit messages
fix stuff
update
WIP
```

## Git Hooks

This project uses [Husky](https://typicode.github.io/husky/) to enforce code quality:

### Pre-commit Hook
- Runs tests (if configured)
- Checks code quality

### Commit-msg Hook
- Validates commit messages using commitlint
- Ensures commits follow Conventional Commits standard

### Pre-push Hook
- Runs comprehensive checks before pushing
- Ensures code quality and tests pass

## Setup

After cloning the repository:

```bash
npm install
```

This will automatically set up Husky hooks via the `prepare` script.

## Development Workflow

1. **Create a branch** for your changes
   ```bash
   git checkout -b feat/module-03-example
   ```

2. **Make your changes** and test them

3. **Commit your changes** following the commit convention
   ```bash
   git commit -m "feat(module-03): add weather agent example"
   ```

4. **Push your changes**
   ```bash
   git push origin feat/module-03-example
   ```

## Code Style

- Use ES modules (`import`/`export`)
- Follow JavaScript best practices
- Add comments for complex logic
- Keep examples simple and educational

## Testing

When adding examples:
- Ensure they run without errors
- Test with the provided test commands
- Update documentation if needed

## Questions?

If you have questions about contributing, please open an issue or check the documentation.
