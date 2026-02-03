# Contributing to EnforcePrimer

Thank you for your interest in contributing to EnforcePrimer! We welcome contributions from the community.

## Getting Started

1. Fork the repository
2. Clone your fork: `git clone https://github.com/yourusername/enforce-primer.git`
3. Create a feature branch: `git checkout -b feature/your-feature-name`
4. Make your changes
5. Run tests and validate your changes
6. Commit with clear messages: `git commit -m "Add: your feature description"`
7. Push to your fork: `git push origin feature/your-feature-name`
8. Open a Pull Request

## Development Setup

```bash
# Install dependencies
npm install

# Run in development mode
npm run dev

# Build
npm run build

# Test with dry-run
npm start -- --org your-test-org --dry-run
```

## Code Style

- Use TypeScript for all code
- Follow existing code style and patterns
- Add JSDoc comments for public functions
- Keep functions focused and single-purpose
- Use meaningful variable names

## Pull Request Guidelines

- Include a clear description of the changes
- Reference any related issues
- Ensure all changes are tested
- Update documentation if needed
- Keep PRs focused on a single feature or fix

## Testing

Before submitting a PR:
1. Test with `--dry-run` flag on a real organization
2. Verify all file paths are cross-platform compatible
3. Ensure no hardcoded values (paths, orgs, tokens)
4. Test error handling scenarios

## Reporting Issues

When reporting issues, please include:
- Node.js version
- Operating system
- Command that caused the issue
- Full error message
- Expected vs actual behavior

## License

By contributing, you agree that your contributions will be licensed under the MIT License.
