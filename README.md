# **Enhanced SMS Viewer and Exporter**

**🚀 Enhanced Version** - A web-based application to parse, view, and manage SMS backup files (XML format) from the "SMS Backup & Restore"-App with advanced features including phone number normalization, contact filtering, conversation export, and **contact list export functionality**.

> **📝 Note**: This is an enhanced version based on the original SMS Viewer project by [Petr K.](https://github.com/original-author), with additional features and improvements contributed by [bayuewind](https://github.com/bayuewind).

---

## **Features**

### **1. Phone Number Normalization**
- Automatically removes international and local prefixes, ensuring all phone numbers are formatted uniformly.
- Prevents duplicate contacts caused by formatting inconsistencies (e.g., `+49`, `0049`, `0176`).

### **2. SMS Parsing**
- Processes XML files containing SMS backup data.
- Groups messages by normalized phone numbers for consolidated conversations.
- Extracts key details like timestamps, message content, and type (sent/received).

### **3. Contact Management**
- Displays a scrollable, searchable list of unique contacts.
- Dynamic filters to show all contacts, named contacts, or unknown numbers.

### **4. Chat View**
- Clean, organized chat window to display conversations for selected contacts.
- Differentiates between sent and received messages.

### **5. Export Options**
- Export conversations in multiple formats:
  - **CSV**: For spreadsheets.
  - **JSON**: Machine-readable structured data.
  - **PDF**: Printable format for archiving.

### **6. Contact List Export** ⭐ **NEW**
- Export complete contact lists with customizable options:
  - **Multiple formats**: TXT, CSV, JSON
  - **Selectable fields**: Contact names, phone numbers, message counts
  - **Aggregation support**: Export merged contacts when aggregation is enabled
  - **Smart filtering**: Respects current filter settings (brand-specific, contact filters)
  - **Batch export**: Download all contacts with one click

### **7. User-Friendly Design**
- Drag-and-drop support for XML uploads.
- Dynamic search and filter functionality for contacts and messages.
- Light and dark mode options for accessibility.

---

## **Built With**

- **HTML5**: For the structure of the application.
- **CSS3** (Bootstrap): For responsive and modern UI design.
- **JavaScript**: For dynamic functionality and XML processing.
- **[jsPDF](https://github.com/parallax/jsPDF)**: To generate PDF exports.
- **Bootstrap v5.x**: For styling and layout.
- **[Font Awesome](https://fontawesome.com/)**: For icons used in the UI (optional).

---

## **Getting Started**

### **Prerequisites**
- A modern web browser (e.g., Chrome, Firefox, Edge).

### **Setup**
1. Clone the repository:
   ```bash
   git clone https://github.com/bayuewind/enhanced-sms-viewer.git
   cd enhanced-sms-viewer/smsviewer
   ```
2. Open `index.html` in your browser.

---

## **Usage**

### **Basic Usage**
1. Drag and drop your SMS backup XML file into the upload area.
2. Browse contacts and select a conversation to view messages.
3. Use filters or search to find specific contacts or messages.
4. Export conversations in your desired format (CSV, JSON, or PDF).

### **Contact List Export** ⭐
1. After loading your SMS file, click the **Export** dropdown menu.
2. Select **"导出联系人列表" (Export Contact List)**.
3. In the popup dialog, choose your export options:
   - ✅ Contact names, phone numbers, message counts
   - 📄 Format: TXT (plain text), CSV (spreadsheet), or JSON (structured data)
   - 🔗 Use current aggregation settings (if enabled)
4. Click **"导出" (Export)** to download your contact list.

---

## **External Dependencies**

This application relies on the following external libraries:
- **[jsPDF](https://github.com/parallax/jsPDF)**: For generating PDF exports.
- **[Bootstrap](https://getbootstrap.com/)**: For responsive and modern UI.
- **[Font Awesome](https://fontawesome.com/)**: For icons used in the UI (optional, if added).

To install dependencies locally, ensure you include these via a CDN in the `index.html` file or download them into the project.

---

## **Screenshots**

### **Main Interface**
![Feature Screenshot](images/webapplication_with_loaded_xml_file.png "Main Interface Light mode")

### **Dark Mode**
![Feature Screenshot](images/webapplication_with_loaded_xml_file_dark_mode.png "Main Interface Dark mode")

---

## **Contributing**

We welcome contributions to improve the project! Here's how you can help:
1. Fork the repository.
2. Create a feature branch:
   ```bash
   git checkout -b feature-name
   ```
3. Commit your changes:
   ```bash
   git commit -m "Add feature-name"
   ```
4. Push to your branch:
   ```bash
   git push origin feature-name
   ```
5. Open a pull request.

---

## **License**

This project is licensed under the MIT License. The original work is by Petr K., with modifications and enhancements by bayuewind. See the [LICENSE](LICENSE) file for details.

---

## **Acknowledgments**

- **Original Project**: Based on the excellent SMS Viewer by [Petr K.](https://github.com/original-author) under MIT License.
- **Enhancements**: Contact list export functionality and UI improvements by [bayuewind](https://github.com/bayuewind).
- **AI Assistance**: Built with support from **OpenAI Claude** and **OpenAI ChatGPT**.
- **Inspiration**: Driven by the need to manage SMS backups more effectively and provide comprehensive contact management tools.

## **Version History**

See [CHANGELOG.md](CHANGELOG.md) for detailed version history and feature additions.