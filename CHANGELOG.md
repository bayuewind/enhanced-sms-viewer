# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Enhanced v1.1.0] - 2024-12-19

### Added
- **Contact List Export** - Complete contact list export functionality
  - Export in multiple formats: TXT, CSV, JSON
  - Customizable export options with user-selectable fields:
    - Contact names
    - Phone numbers 
    - Message counts
  - Support for aggregation mode (merged contacts)
  - Respects current filter settings (VIVO filters, contact filters)
  - Smart file naming with timestamps
  - Modal dialog for export customization
- Enhanced user interface with better organization
- Improved user experience with loading indicators and success/error messages

### Changed
- Updated Export dropdown menu with new contact list option
- Enhanced project documentation with detailed feature descriptions
- Improved code organization and commenting
- Updated LICENSE to reflect derivative work copyright (original by Petr K., modifications by bayuewind)

### Enhanced
- Better separation of concerns in JavaScript code
- More robust error handling for export operations
- Improved file download mechanism with proper MIME types

## [Original v1.0.0] - 2024

### Initial Features (by Petr K.)
- SMS XML file parsing and viewing
- Phone number normalization
- Contact management with filtering
- Conversation display with chat interface
- Export options for conversations (CSV, JSON, PDF)
- Dark mode support
- Responsive design with Bootstrap
- VIVO phone format support
- Message aggregation functionality

---

### Contributors
- **Original Author**: [Petr K.](https://github.com/original-author) - Initial SMS Viewer implementation
- **Enhanced Version**: [bayuewind](https://github.com/bayuewind) - Contact list export and UI improvements 