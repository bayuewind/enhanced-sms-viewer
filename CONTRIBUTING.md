# Contributing to Enhanced SMS Viewer

First off, thank you for considering contributing to Enhanced SMS Viewer! 🎉

The following is a set of guidelines for contributing to this project. These are mostly guidelines, not rules. Use your best judgment, and feel free to propose changes to this document in a pull request.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [How Can I Contribute?](#how-can-i-contribute)
- [Development Setup](#development-setup)
- [Pull Request Process](#pull-request-process)
- [Style Guidelines](#style-guidelines)

## Code of Conduct

This project and everyone participating in it is governed by our commitment to creating a welcoming environment for everyone. Please be respectful and constructive in all interactions.

## How Can I Contribute?

### Reporting Bugs

Before creating bug reports, please check the existing issues to avoid duplicates. When you create a bug report, include:

- **Use a clear and descriptive title**
- **Describe the exact steps to reproduce the problem**
- **Provide specific examples** (SMS file structure, browser version, etc.)
- **Describe the expected vs actual behavior**
- **Include screenshots** if applicable
- **Specify your environment** (OS, browser, etc.)

### Suggesting Enhancements

Enhancement suggestions are welcome! Please provide:

- **Use a clear and descriptive title**
- **Provide a detailed description** of the suggested enhancement
- **Explain why this enhancement would be useful**
- **List any alternative solutions** you've considered

### Code Contributions

1. **Fork the repository**
2. **Create a feature branch** (`git checkout -b feature/amazing-feature`)
3. **Make your changes**
4. **Test thoroughly**
5. **Commit your changes** (`git commit -m 'Add amazing feature'`)
6. **Push to the branch** (`git push origin feature/amazing-feature`)
7. **Open a Pull Request**

## Development Setup

This is a pure frontend project with no build process required:

1. **Clone your fork**:
   ```bash
   git clone https://github.com/YOUR-USERNAME/enhanced-sms-viewer.git
   cd enhanced-sms-viewer/smsviewer
   ```

2. **Start a local server**:
   ```bash
   # Using Python 3
   python3 -m http.server 8000
   
   # Or using Node.js
   npx http-server
   
   # Or using PHP
   php -S localhost:8000
   ```

3. **Open in browser**: Navigate to `http://localhost:8000`

4. **Test with SMS files**: Use the provided test files or your own SMS backup XML files

## Pull Request Process

1. **Update documentation** if your changes affect user-facing features
2. **Update CHANGELOG.md** with details of your changes
3. **Test your changes** thoroughly across different browsers
4. **Ensure your code follows** the established style guidelines
5. **Update version numbers** if applicable (following semantic versioning)

### What Makes a Good Pull Request?

- **Single responsibility**: One feature or fix per PR
- **Clear description**: Explain what you changed and why
- **Test coverage**: Describe how you tested your changes
- **Documentation updates**: Update README, comments, etc. as needed
- **Respect existing code style**: Follow the patterns already in place

## Style Guidelines

### JavaScript
- Use ES6+ features where appropriate
- Use meaningful variable and function names
- Add comments for complex logic
- Follow existing indentation (spaces, not tabs)
- Use semicolons consistently

### HTML
- Use semantic HTML5 elements
- Maintain proper indentation
- Keep accessibility in mind (alt tags, ARIA labels, etc.)
- Follow Bootstrap conventions for UI components

### CSS
- Use existing Bootstrap classes when possible
- Add custom CSS sparingly and document its purpose
- Maintain responsive design principles
- Test in both light and dark modes

### Commit Messages
- Use the present tense ("Add feature" not "Added feature")
- Use the imperative mood ("Move cursor to..." not "Moves cursor to...")
- Reference issues and pull requests when applicable
- Keep the first line under 50 characters

## Areas for Contribution

We especially welcome contributions in these areas:

- **🐛 Bug fixes**: Any issues found in existing functionality
- **📱 Mobile responsiveness**: Improvements for mobile devices
- **🌍 Internationalization**: Support for more languages
- **📊 Export formats**: Additional export options or improvements
- **🎨 UI/UX improvements**: Better user experience and interface design
- **⚡ Performance**: Code optimization and faster loading
- **🧪 Testing**: Automated testing setup and test cases
- **📖 Documentation**: Better guides, examples, and API documentation

## Recognition

Contributors will be:
- Added to the CHANGELOG.md for their contributions
- Listed in the project's contributors section
- Thanked in release notes for significant contributions

## Questions?

Feel free to open an issue with the "question" label if you have any questions about contributing!

---

Thank you for contributing to Enhanced SMS Viewer! 🙏 