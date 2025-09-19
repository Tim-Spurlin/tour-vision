# Contributing to Tour Vision

Thank you for your interest in contributing to Tour Vision! This document provides guidelines and information for contributors.

## 🚀 Quick Start

1. **Fork the repository**
```bash
git clone https://github.com/YOUR_USERNAME/tour-vision.git
cd tour-vision
```

2. **Install dependencies**
```bash
npm install --legacy-peer-deps
```

3. **Set up environment**
```bash
cp .env.example .env.local
# Configure your environment variables
```

4. **Start development**
```bash
npm run dev
```

## 🏗️ Development Workflow

### Branching Strategy
- `main` - Production ready code
- `develop` - Integration branch for features
- `feature/*` - New features
- `fix/*` - Bug fixes
- `docs/*` - Documentation updates

### Commit Messages
We use [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: add new ML analytics component
fix: resolve OAuth callback issue  
docs: update API documentation
refactor: optimize hybrid search algorithm
test: add unit tests for fan analytics
```

### Pull Request Process

1. **Create feature branch**
```bash
git checkout -b feature/amazing-new-feature
```

2. **Make your changes**
- Follow existing code patterns
- Add tests for new functionality
- Update documentation as needed

3. **Test your changes**
```bash
npm run lint
npm run type-check
npm run test
```

4. **Submit pull request**
- Use clear title and description
- Reference related issues
- Include screenshots for UI changes

## 🧪 Testing

### Running Tests
```bash
# Run all tests
npm run test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

### Test Structure
```
src/
├── components/
│   └── __tests__/
├── lib/
│   └── __tests__/
└── hooks/
    └── __tests__/
```

## 🎨 Code Style

### TypeScript Guidelines
- Use strict TypeScript configurations
- Define proper interfaces and types
- Avoid `any` types when possible
- Use meaningful variable names

### React Best Practices
- Use functional components with hooks
- Implement proper error boundaries
- Follow component composition patterns
- Use React.memo for performance optimization

### CSS/Styling
- Use Tailwind CSS utility classes
- Follow shadcn/ui component patterns
- Maintain responsive design principles
- Use CSS variables for theming

## 📚 Documentation

### Code Documentation
- Add JSDoc comments for complex functions
- Include usage examples in README
- Document API endpoints thoroughly
- Maintain up-to-date type definitions

### Architecture Decisions
Document significant architectural decisions in ADR format:
```
docs/adr/
├── 001-hybrid-search-implementation.md
├── 002-ml-pipeline-architecture.md
└── 003-database-schema-design.md
```

## 🐛 Bug Reports

When reporting bugs, please include:

1. **Environment information**
   - OS and browser version
   - Node.js version
   - Package versions

2. **Steps to reproduce**
   - Clear, numbered steps
   - Expected vs actual behavior
   - Screenshots if applicable

3. **Additional context**
   - Console errors
   - Network requests
   - Relevant configuration

## 💡 Feature Requests

For new features:

1. **Check existing issues** to avoid duplicates
2. **Provide detailed description** of the proposed feature
3. **Include use cases** and examples
4. **Consider implementation** complexity and alternatives

## 🔒 Security

### Reporting Security Issues
Please report security vulnerabilities privately to:
- Email: security@tour-vision.app
- Do not create public issues for security problems

### Security Best Practices
- Never commit API keys or secrets
- Use environment variables for configuration
- Validate all user inputs
- Follow OAuth best practices
- Implement proper authentication checks

## 📖 Resources

### Useful Links
- [React Documentation](https://reactjs.org/docs)
- [TypeScript Handbook](https://www.typescriptlang.org/docs)
- [Supabase Documentation](https://supabase.com/docs)
- [shadcn/ui Components](https://ui.shadcn.com/)
- [Tailwind CSS](https://tailwindcss.com/docs)

### Development Tools
- [VS Code](https://code.visualstudio.com/) with recommended extensions
- [React Developer Tools](https://react.dev/learn/react-developer-tools)
- [TypeScript Language Server](https://github.com/typescript-language-server/typescript-language-server)

## 🤝 Community

- **Discord**: [Tour Vision Community](https://discord.gg/tour-vision)
- **Discussions**: [GitHub Discussions](https://github.com/Tim-Spurlin/tour-vision/discussions)
- **Twitter**: [@TourVisionApp](https://twitter.com/TourVisionApp)

## 📜 License

By contributing to Tour Vision, you agree that your contributions will be licensed under the MIT License.

---

Thank you for contributing to Tour Vision! 🎵✨