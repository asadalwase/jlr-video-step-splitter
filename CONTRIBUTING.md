# Contributing to JLR Video Step Splitter

Thank you for your interest in contributing! This document provides guidelines and instructions for contributing to the project.

## Getting Started

1. **Fork the repository** on GitHub
2. **Clone your fork** locally:
   ```bash
   git clone https://github.com/YOUR_USERNAME/JLR.git
   cd JLR
   ```
3. **Create a virtual environment** and install dependencies:
   ```bash
   python -m venv venv
   source venv/bin/activate  # or venv\Scripts\activate on Windows
   pip install -r backend/requirements.txt
   ```
4. **Create a feature branch**:
   ```bash
   git checkout -b feature/your-feature-name
   ```

## Code Style Guidelines

- **Python**: Follow PEP 8 standards
- **JavaScript**: Use camelCase for variables, snake_case for file names
- **CSS**: Use kebab-case for class names
- **Comments**: Write clear, descriptive comments for complex logic
- **Variable Names**: Use meaningful names, avoid single letters except for loops

## Making Changes

1. **Make small, focused commits**:
   ```bash
   git add <files>
   git commit -m "Brief description of changes"
   ```
2. **Write clear commit messages** in imperative mood ("Add feature" not "Added feature")
3. **Test your changes** before committing
4. **Keep commits atomic** - one feature/fix per commit when possible

## Testing

Before submitting:
1. Test the full video processing pipeline
2. Verify all new features work as expected
3. Test on different browsers if UI changes
4. Check for console errors

## Submitting Changes

1. **Push your branch** to your fork:
   ```bash
   git push origin feature/your-feature-name
   ```
2. **Create a Pull Request** on GitHub with:
   - Clear title describing the change
   - Description of what changed and why
   - Reference to any related issues
   - Screenshots if UI changes

3. **Address review feedback** promptly

## Reporting Issues

When reporting bugs:
- Use the bug report template
- Provide detailed steps to reproduce
- Include your environment details
- Attach error logs or screenshots

## Feature Requests

When suggesting features:
- Use the feature request template
- Explain the use case clearly
- Suggest possible implementation approach
- Consider backwards compatibility

## Project Structure

```
backend/
  ├── main.py          # FastAPI server & video processing
  └── qa_chatbot.py    # Q&A system implementation

frontend/
  ├── index.html       # Main page structure
  ├── script.js        # Client-side logic
  └── style.css        # Styling
```

## Key Areas for Contribution

- **Bug fixes** - Issues marked with `bug` label
- **UI/UX improvements** - Enhance the interface
- **Performance optimization** - Speed up video processing
- **Language support** - Add more language translations
- **Documentation** - Improve README and comments
- **Testing** - Add test cases

## Questions?

- Check existing issues and discussions
- Open a new issue with the question label
- Comment on related pull requests

Thank you for contributing! 🎉
