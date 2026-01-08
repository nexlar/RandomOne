# Contributing to Project AEGIS

Thank you for your interest in contributing to Project AEGIS! This document provides guidelines and information for contributors.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [How to Contribute](#how-to-contribute)
- [Development Setup](#development-setup)
- [Coding Standards](#coding-standards)
- [Pull Request Process](#pull-request-process)
- [Issue Guidelines](#issue-guidelines)
- [Community](#community)

---

## Code of Conduct

### Our Pledge

We are committed to providing a friendly, safe, and welcoming environment for all contributors, regardless of experience level, gender identity, sexual orientation, disability, personal appearance, body size, race, ethnicity, age, religion, or nationality.

### Our Standards

**Positive behaviors include:**
- Using welcoming and inclusive language
- Being respectful of differing viewpoints and experiences
- Gracefully accepting constructive criticism
- Focusing on what is best for the community
- Showing empathy towards other community members

**Unacceptable behaviors include:**
- Harassment, trolling, or discriminatory comments
- Personal or political attacks
- Publishing others' private information without permission
- Any conduct that could reasonably be considered inappropriate

---

## Getting Started

### Prerequisites

Before contributing, ensure you have:

1. **Git** installed and configured
2. **Rust** (latest stable) - primary language
3. **Node.js** (v18+) - for web UI development
4. **Docker** (optional) - for testing

### Fork and Clone

```bash
# Fork the repository on GitHub, then clone your fork
git clone https://github.com/YOUR_USERNAME/project-aegis.git
cd project-aegis

# Add upstream remote
git remote add upstream https://github.com/aegis-project/project-aegis.git
```

---

## How to Contribute

### Types of Contributions

We welcome various types of contributions:

| Type | Description |
|------|-------------|
| 🐛 **Bug Reports** | Report bugs with detailed reproduction steps |
| ✨ **Feature Requests** | Suggest new features or improvements |
| 📝 **Documentation** | Improve docs, examples, or tutorials |
| 💻 **Code** | Fix bugs, add features, or improve performance |
| 🧪 **Testing** | Add tests or improve test coverage |
| 🎨 **Design** | UI/UX improvements and design work |
| 🌍 **Translation** | Help translate documentation |

### Contribution Workflow

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Create    │────►│   Develop   │────►│   Submit    │
│   Issue     │     │   Changes   │     │     PR      │
└─────────────┘     └─────────────┘     └─────────────┘
                                              │
┌─────────────┐     ┌─────────────┐           │
│   Merged!   │◄────│   Review    │◄──────────┘
└─────────────┘     └─────────────┘
```

1. **Create an Issue** - Discuss your idea before starting work
2. **Fork & Branch** - Create a feature branch from `main`
3. **Develop** - Make your changes following our standards
4. **Test** - Ensure all tests pass
5. **Submit PR** - Open a pull request with a clear description
6. **Review** - Address feedback from maintainers
7. **Merge** - Once approved, your contribution is merged!

---

## Development Setup

### Quick Start

```bash
# Install dependencies
make setup

# Build the project
make build

# Run tests
make test

# Run linters
make lint

# Start development server
make dev
```

### Project Structure

```
project-aegis/
├── src/
│   ├── core/         # Core framework components
│   ├── agents/       # Agent implementations
│   ├── network/      # P2P networking
│   ├── models/       # Model integrations
│   ├── ui/           # Web UI (React/TypeScript)
│   └── cli/          # Command-line interface
├── tests/
│   ├── unit/         # Unit tests
│   ├── integration/  # Integration tests
│   └── e2e/          # End-to-end tests
├── docs/             # Documentation
└── config/           # Configuration files
```

### Running Tests

```bash
# Run all tests
cargo test

# Run specific test suite
cargo test --package aegis-core

# Run with coverage
cargo tarpaulin --out Html

# Run integration tests
cargo test --test integration
```

---

## Coding Standards

### Rust Guidelines

- Follow the [Rust API Guidelines](https://rust-lang.github.io/api-guidelines/)
- Use `rustfmt` for formatting
- Use `clippy` for linting
- Document public APIs with doc comments
- Write unit tests for new functionality

```rust
/// Brief description of the function.
///
/// More detailed explanation if needed.
///
/// # Arguments
///
/// * `param` - Description of the parameter
///
/// # Returns
///
/// Description of return value
///
/// # Errors
///
/// Description of possible errors
///
/// # Example
///
/// ```rust
/// use aegis::example_function;
/// let result = example_function(42);
/// assert_eq!(result, 84);
/// ```
pub fn example_function(param: i32) -> i32 {
    param * 2
}
```

### TypeScript Guidelines (Web UI)

- Follow the project ESLint configuration
- Use TypeScript strict mode
- Prefer functional components with hooks
- Document components with JSDoc

### Commit Messages

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <description>

[optional body]

[optional footer(s)]
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation only
- `style`: Code style (formatting, etc.)
- `refactor`: Code refactoring
- `perf`: Performance improvement
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

**Examples:**
```
feat(agents): add new analyst agent type
fix(network): resolve peer discovery race condition
docs(readme): update installation instructions
test(core): add unit tests for job scheduler
```

---

## Pull Request Process

### Before Submitting

- [ ] Create an issue to discuss the change (for significant changes)
- [ ] Fork the repository and create a feature branch
- [ ] Write clear, well-documented code
- [ ] Add or update tests as needed
- [ ] Ensure all tests pass locally
- [ ] Update documentation if needed
- [ ] Follow commit message conventions

### PR Title Format

```
<type>(<scope>): <description>
```

Example: `feat(agents): add support for custom agent types`

### PR Description Template

```markdown
## Summary
Brief description of the changes.

## Related Issue
Closes #123

## Changes Made
- Change 1
- Change 2
- Change 3

## Testing Done
- [ ] Unit tests added/updated
- [ ] Integration tests added/updated
- [ ] Manual testing performed

## Screenshots (if applicable)
Add screenshots for UI changes.

## Checklist
- [ ] Code follows project style guidelines
- [ ] Self-review completed
- [ ] Documentation updated
- [ ] Tests pass locally
```

### Review Process

1. **Automated Checks** - CI runs tests, linting, and security scans
2. **Maintainer Review** - At least one maintainer reviews the code
3. **Address Feedback** - Make requested changes
4. **Approval** - Once approved, a maintainer merges the PR

---

## Issue Guidelines

### Bug Reports

Use the bug report template and include:

- **Description**: Clear description of the bug
- **Reproduction Steps**: Steps to reproduce the issue
- **Expected Behavior**: What should happen
- **Actual Behavior**: What actually happens
- **Environment**: OS, version, configuration
- **Logs/Screenshots**: Relevant error messages or screenshots

### Feature Requests

Use the feature request template and include:

- **Problem Statement**: What problem does this solve?
- **Proposed Solution**: How should it work?
- **Alternatives Considered**: Other approaches you've considered
- **Additional Context**: Mockups, examples, references

---

## Community

### Getting Help

- **Discussions**: Use GitHub Discussions for questions
- **Issues**: For bugs and feature requests
- **Discord**: Join our community Discord (link TBD)

### Recognition

Contributors are recognized in:
- The project's CONTRIBUTORS file
- Release notes for significant contributions
- Community highlights

---

## License

By contributing to Project AEGIS, you agree that your contributions will be licensed under the Apache License 2.0.

---

Thank you for contributing to Project AEGIS! 🛡️
