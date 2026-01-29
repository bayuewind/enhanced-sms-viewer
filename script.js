/*
 * Enhanced SMS Viewer - JavaScript Module
 * 
 * Original work Copyright (c) 2024 Petr K.
 * Enhanced with contact list export functionality by bayuewind (https://github.com/bayuewind)
 * 
 * Licensed under MIT License - see LICENSE file for details
 * 
 * Key Enhancements in this version:
 * - Contact list export functionality (TXT, CSV, JSON formats)
 * - Customizable export options with user selection
 * - Support for aggregation mode in exports
 * - Enhanced user interface and experience
 */

// Global variables
let smsData = {};
let filteredContacts = {};
let darkModeEnabled = false;
let currentPhoneBrand = "auto";
let messageAggregationEnabled = false;

// Filter state for VIVO specific options
let vivoFilters = {
    smsType: "all",
    simCard: "all", 
    verifyCode: "all"
};

// DOM Elements
const fileInput = document.getElementById("file-input");
const uploadArea = document.getElementById("upload-area");
const contactList = document.getElementById("contact-list");
const chatWindow = document.getElementById("chat-window");
const searchBarContainer = document.getElementById("search-bar-container");
const conversationSearch = document.getElementById("conversation-search");
const contactFilter = document.getElementById("contact-filter");
const darkModeToggle = document.getElementById("dark-mode-toggle");

// Event Listeners
uploadArea.addEventListener("click", () => fileInput.click());
uploadArea.addEventListener("dragover", (e) => {
    e.preventDefault();
    uploadArea.classList.add("bg-secondary", "text-white");
});
uploadArea.addEventListener("dragleave", () => {
    uploadArea.classList.remove("bg-secondary", "text-white");
});
uploadArea.addEventListener("drop", (e) => {
    e.preventDefault();
    uploadArea.classList.remove("bg-secondary", "text-white");
    const file = e.dataTransfer.files[0];
    handleFile(file);
});
fileInput.addEventListener("change", (e) => {
    console.log(e)
    const file = e.target.files[0];
    handleFile(file);
});

function handleFile(file) {
    if (!file) {
        showErrorMessage("No file selected.");
        return;
    }
    
    let verifyFileName = file.name.toLowerCase().endsWith('.xml')||file.name.toLowerCase().endsWith('.csv')
    let veritifyFileType = file.type==="text/xml"||file.type==="text/csv"

    if (!verifyFileName || !veritifyFileType ) {
        showErrorMessage("Please upload a valid XML/csv file.");
        return;
    }
    
    if (file.size > 50 * 1024 * 1024) { // 50MB limit
        showErrorMessage("File is too large. Please select a file smaller than 50MB.");
        return;
    }
    
    showLoadingIndicator(true);
    
    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            file.type=="text/xml"?parseXML(e.target.result):parseCSV(e.target.result);
        } catch (error) {
            console.error("Error parsing XML:", error);
            showErrorMessage("Failed to parse XML file. Please ensure it's a valid SMS backup file.");
        } finally {
            showLoadingIndicator(false);
        }
    };
    
    reader.onerror = () => {
        showErrorMessage("Failed to read the file.");
        showLoadingIndicator(false);
    };
    
    reader.readAsText(file);
}


document.getElementById("export-csv").addEventListener("click", exportCSV);
document.getElementById("export-pdf").addEventListener("click", exportPDF);
document.getElementById("export-json").addEventListener("click", exportJSON);
document.getElementById("export-contacts").addEventListener("click", showContactExportModal);
document.getElementById("confirm-contact-export").addEventListener("click", exportContactList);

document.getElementById("toggle-search").addEventListener("click", () => {
    const searchBarContainer = document.getElementById("search-bar-container");

    if (searchBarContainer.classList.contains("search-bar-collapsed")) {
        searchBarContainer.classList.remove("search-bar-collapsed");
        searchBarContainer.classList.add("search-bar-expanded");
    } else {
        searchBarContainer.classList.remove("search-bar-expanded");
        searchBarContainer.classList.add("search-bar-collapsed");
    }
});

document.getElementById("conversation-search").addEventListener("input", (e) => {
    const searchTerm = e.target.value.toLowerCase();
    const messages = document.querySelectorAll("#chat-window .card");

    messages.forEach((msg) => {
        const body = msg.querySelector(".card-body").textContent.toLowerCase();
        msg.style.display = body.includes(searchTerm) ? "block" : "none";
    });
});



conversationSearch.addEventListener("input", filterMessages);
contactFilter.addEventListener("change", applyContactFilter);

darkModeToggle.addEventListener("click", toggleDarkMode);

// Add refresh stats button listener
document.getElementById("refresh-stats").addEventListener("click", () => {
    if (Object.keys(smsData).length > 0) {
        displayStatistics();
        showSuccessMessage("Statistics refreshed successfully!");
    } else {
        showErrorMessage("No SMS data loaded. Please upload an XML file first.");
    }
});

// DOM Content Loaded - Initialize event listeners
document.addEventListener('DOMContentLoaded', function() {
    // Phone brand selection handler
    const phoneBrandSelect = document.getElementById("phone-brand");
    if (phoneBrandSelect) {
        phoneBrandSelect.addEventListener("change", (e) => {
            currentPhoneBrand = e.target.value;
            const vivoFilters = document.getElementById("vivo-filters");
            
            if (currentPhoneBrand === "vivo") {
                vivoFilters.style.display = "block";
            } else {
                vivoFilters.style.display = "none";
            }
            
            // Re-apply filters if data is loaded
            if (Object.keys(smsData).length > 0) {
                applyVivoFilters();
            }
        });
    }

    // Message aggregation handler  
    const messageAggregationCheckbox = document.getElementById("message-aggregation");
    if (messageAggregationCheckbox) {
        messageAggregationCheckbox.addEventListener("change", (e) => {
            messageAggregationEnabled = e.target.checked;
            console.log("Message aggregation toggled:", messageAggregationEnabled);
            
            // Refresh the contact list to show/hide aggregation
            populateContactList();
            
            // Clear the chat window
            chatWindow.innerHTML = '<p class="text-center text-muted">Select a contact to view messages</p>';
        });
    }

    // VIVO specific filter handlers
    const smsTypeFilter = document.getElementById("sms-type-filter");
    if (smsTypeFilter) {
        smsTypeFilter.addEventListener("change", (e) => {
            vivoFilters.smsType = e.target.value;
            applyVivoFilters();
        });
    }

    const simCardFilter = document.getElementById("sim-card-filter");
    if (simCardFilter) {
        simCardFilter.addEventListener("change", (e) => {
            vivoFilters.simCard = e.target.value;
            applyVivoFilters();
        });
    }

    const verifyCodeFilter = document.getElementById("verify-code-filter");
    if (verifyCodeFilter) {
        verifyCodeFilter.addEventListener("change", (e) => {
            vivoFilters.verifyCode = e.target.value;
            applyVivoFilters();
        });
    }
});

// Handle File Upload - Main function


// Normalize phone numbers
function normalizePhoneNumber(phone) {
    // Entferne Leerzeichen, Bindestriche und andere Sonderzeichen
    phone = phone.replace(/[\s-()]/g, "");

    // Entferne internationale Vorwahlen
    if (phone.startsWith("+")) {
        phone = phone.replace(/^\+\d+/, ""); // Entfernt "+[Ländervorwahl]"
    } else if (phone.startsWith("00")) {
        phone = phone.replace(/^00\d+/, ""); // Entfernt "00[Ländervorwahl]"
    } else if (phone.startsWith("0")) {
        phone = phone.replace(/^0/, ""); // Entfernt führende "0" (z. B. lokale Vorwahl)
    }

    // Gib die Nummer ohne Vorwahl zurück
    return phone;
}


// Error handling and UI feedback functions
function showErrorMessage(message) {
    // Remove any existing error messages
    const existingError = document.querySelector('.error-message');
    if (existingError) {
        existingError.remove();
    }
    
    // Create and show new error message
    const errorDiv = document.createElement('div');
    errorDiv.className = 'alert alert-danger alert-dismissible fade show error-message';
    errorDiv.innerHTML = `
        <strong>Error:</strong> ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
    `;
    
    // Insert after the upload area
    const uploadArea = document.getElementById('upload-area');
    uploadArea.parentNode.insertBefore(errorDiv, uploadArea.nextSibling);
    
    // Auto-dismiss after 5 seconds
    setTimeout(() => {
        if (errorDiv.parentNode) {
            errorDiv.remove();
        }
    }, 5000);
}

function showSuccessMessage(message) {
    // Remove any existing success messages
    const existingSuccess = document.querySelector('.success-message');
    if (existingSuccess) {
        existingSuccess.remove();
    }
    
    // Create and show success message
    const successDiv = document.createElement('div');
    successDiv.className = 'alert alert-success alert-dismissible fade show success-message';
    successDiv.innerHTML = `
        <strong>Success:</strong> ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
    `;
    
    // Insert after the upload area
    const uploadArea = document.getElementById('upload-area');
    uploadArea.parentNode.insertBefore(successDiv, uploadArea.nextSibling);
    
    // Auto-dismiss after 3 seconds
    setTimeout(() => {
        if (successDiv.parentNode) {
            successDiv.remove();
        }
    }, 3000);
}

function showLoadingIndicator(show) {
    const uploadArea = document.getElementById('upload-area');
    
    if (show) {
        uploadArea.innerHTML = `
            <div class="d-flex align-items-center justify-content-center">
                <div class="spinner-border text-primary me-3" role="status">
                    <span class="visually-hidden">Loading...</span>
                </div>
                <div>
                    <h5><i class="fas fa-cog fa-spin"></i> Processing SMS file...</h5>
                    <p>Please wait while we parse your data</p>
                </div>
            </div>
        `;
        uploadArea.style.pointerEvents = 'none';
    } else {
        uploadArea.innerHTML = `
            <h5><i class="fa-solid fa-cloud-upload-alt"></i> Drag & Drop your SMS XML file here</h5>
            <p>or click to upload</p>
        `;
        uploadArea.style.pointerEvents = 'auto';
    }
}

// Parse XML File
function parseXML(xmlString) {
    showLoadingIndicator(true);
    
    try {
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(xmlString, "text/xml");
        
        // Check for parsing errors
        const parseError = xmlDoc.getElementsByTagName("parsererror");
        if (parseError.length > 0) {
            throw new Error("XML parsing failed: Invalid XML format");
        }
        
        // Try different SMS XML formats
        let messages = xmlDoc.getElementsByTagName("sms"); // Standard SMS Backup & Restore format
        let isVivoFormat = false;
        
        // If no 'sms' elements found, try vivo format
        if (messages.length === 0) {
            messages = xmlDoc.getElementsByTagName("SmsLocal"); // Vivo format
            isVivoFormat = true;
        }
        
        if (messages.length === 0) {
            throw new Error("No SMS messages found in the file. Supported formats: SMS Backup & Restore, Vivo SMS format");
        }
        
        smsData = {};
        let processedCount = 0;
        
        Array.from(messages).forEach((msg, index) => {
            try {
                let address, readableDate, body, type, contactName;
                
                if (isVivoFormat) {
                    // Vivo format parsing
                    address = msg.getElementsByTagName("SmsAddress")[0]?.textContent;
                    const smsDateElement = msg.getElementsByTagName("SmsDate")[0];
                    const smsTimeElement = msg.getElementsByTagName("SmsTime")[0];
                    const smsBodyElement = msg.getElementsByTagName("SmsBody")[0];
                    const smsTypeElement = msg.getElementsByTagName("SmsType")[0];
                    const simInfoElement = msg.getElementsByTagName("SIM_Info")[0];
                    const verifyCodeElement = msg.getElementsByTagName("verifyCode")[0];
                    
                    // Convert timestamp to readable date
                    if (smsTimeElement && smsTimeElement.textContent) {
                        const timestamp = parseInt(smsTimeElement.textContent);
                        if (timestamp && timestamp > 0) {
                            readableDate = new Date(timestamp).toLocaleString('zh-CN', {
                                year: 'numeric',
                                month: '2-digit',
                                day: '2-digit',
                                hour: '2-digit',
                                minute: '2-digit',
                                second: '2-digit'
                            });
                        }
                    }
                    
                    // Extract body from CDATA
                    if (smsBodyElement) {
                        body = smsBodyElement.textContent || "";
                        // Remove # symbols from beginning and end if present
                        body = body.replace(/^#/, '').replace(/#$/, '');
                    }
                    
                    type = smsTypeElement ? smsTypeElement.textContent : "1";
                    
                    // Try to extract contact name from body (for business messages)
                    contactName = "Unknown";
                    if (body && body.includes("【") && body.includes("】")) {
                        const match = body.match(/【([^】]+)】/);
                        if (match) {
                            contactName = match[1];
                        }
                    }
                    
                    // Store VIVO specific fields
                    var vivoData = {
                        simInfo: simInfoElement ? simInfoElement.textContent : "1",
                        verifyCode: verifyCodeElement ? verifyCodeElement.textContent : "0"
                    };
                } else {
                    // Standard format parsing
                    address = msg.getAttribute("address");
                    readableDate = msg.getAttribute("readable_date");
                    body = msg.getAttribute("body");
                    type = msg.getAttribute("type");
                    contactName = msg.getAttribute("contact_name") || "Unknown";
                }
                
                // Skip invalid entries
                if (!address || !body) {
                    return;
                }
                
                // Normalize phone number
                address = normalizePhoneNumber(address);
                
                if (!smsData[address]) {
                    smsData[address] = { 
                        name: contactName, 
                        messages: [] 
                    };
                }
                
                const messageData = { 
                    readableDate: readableDate || "Unknown Date", 
                    body: body || "", 
                    type: type || "1"
                };
                
                // Add VIVO specific data if available
                if (isVivoFormat && vivoData) {
                    messageData.vivo = vivoData;
                }
                
                smsData[address].messages.push(messageData);
                
                processedCount++;
                
                // Update progress for large files (removed since updateLoadingProgress doesn't exist yet)
                
            } catch (msgError) {
                console.warn(`Error processing message ${index}:`, msgError);
            }
        });
        
        if (processedCount === 0) {
            throw new Error("No valid SMS messages could be processed from the file");
        }
        
        console.log(`Parsed ${processedCount} SMS messages from ${isVivoFormat ? 'Vivo' : 'Standard'} format`);
        console.log("Parsed SMS Data:", smsData);
        
        // Auto-detect VIVO format and update UI
        if (isVivoFormat) {
            currentPhoneBrand = "vivo";
            document.getElementById("phone-brand").value = "vivo";
            document.getElementById("vivo-filters").style.display = "block";
        }
        
        populateContactList();
        displayStatistics();
        showSuccessMessage(`Successfully loaded ${processedCount} messages from ${Object.keys(smsData).length} contacts${isVivoFormat ? ' (VIVO格式已自动识别)' : ''}`);
        
    } catch (error) {
        console.error("XML parsing error:", error);
        showErrorMessage(`Failed to parse XML file: ${error.message}`);
    } finally {
        showLoadingIndicator(false);
    }
}

// Parse CSV file
function parseCSV(csvString){
    console.log(csvString,typeof(csvString))
}

document.getElementById("contact-search").addEventListener("input", (e) => {
    const searchTerm = e.target.value.toLowerCase();
    const contacts = document.querySelectorAll("#contact-list .list-group-item");

    contacts.forEach((contact) => {
        const contactName = contact.textContent.toLowerCase();
        contact.style.display = contactName.includes(searchTerm) ? "block" : "none";
    });
});

function displayMessages(address) {
    chatWindow.innerHTML = "";

    if (!smsData[address]) return;
    
    // Highlight selected contact
    document.querySelectorAll('#contact-list .list-group-item').forEach(item => {
        item.classList.remove('active');
    });
    
    // Find and highlight the clicked contact
    document.querySelectorAll('#contact-list .list-group-item').forEach(item => {
        if (item.textContent.includes(address)) {
            item.classList.add('active');
        }
    });

    // Use DocumentFragment for better performance
    const fragment = document.createDocumentFragment();
    
    // Filter messages based on VIVO filters if applicable
    let messages = [...smsData[address].messages].filter(passesVivoFilters);
    
    // Show contact info header
    const contactHeader = document.createElement("div");
    contactHeader.className = "text-center mb-3 p-2 bg-light rounded";
    contactHeader.innerHTML = `
        <h6 class="mb-1">${smsData[address].name}</h6>
        <small class="text-muted">${address} • ${messages.length} messages</small>
        ${currentPhoneBrand === "vivo" ? 
            `<br><small class="text-info">VIVO格式 | SIM卡筛选已应用</small>` : ''}
    `;
    fragment.appendChild(contactHeader);

    if (messageAggregationEnabled) {
        // Group messages by sender/brand
        const messageGroups = groupMessagesBySender(messages, smsData[address].name);
        
        messageGroups.forEach(group => {
            const groupDiv = createMessageGroup(group);
            fragment.appendChild(groupDiv);
        });
    } else {
        // Display individual messages
        messages.forEach((msg, index) => {
            const messageDiv = createIndividualMessage(msg, index);
            fragment.appendChild(messageDiv);
        });
    }
    
    chatWindow.appendChild(fragment);
    chatWindow.scrollTop = chatWindow.scrollHeight;
}

// Display aggregated messages from multiple addresses with same contact name
function displayAggregatedMessages(aggregatedData) {
    chatWindow.innerHTML = "";
    
    // Highlight selected contact (remove any previous selection)
    document.querySelectorAll('#contact-list .list-group-item').forEach(item => {
        item.classList.remove('active');
    });
    
    // Find and highlight the current aggregated contact
    document.querySelectorAll('#contact-list .list-group-item').forEach(item => {
        if (item.textContent.includes(aggregatedData.name) && item.textContent.includes('聚合')) {
            item.classList.add('active');
        }
    });

    // Use DocumentFragment for better performance
    const fragment = document.createDocumentFragment();
    
    // Filter messages based on VIVO filters if applicable
    let allMessages = aggregatedData.messages.filter(passesVivoFilters);
    
    // Sort all messages by timestamp
    allMessages.sort((a, b) => {
        return new Date(a.readableDate) - new Date(b.readableDate);
    });
    
    // Show aggregated contact info header
    const contactHeader = document.createElement("div");
    contactHeader.className = "text-center mb-3 p-2 bg-light rounded";
    contactHeader.innerHTML = `
        <h6 class="mb-1">${aggregatedData.name} <small class="text-success">聚合联系人</small></h6>
        <small class="text-muted">${aggregatedData.addresses.length}个号码 • ${allMessages.length} messages</small>
        <br><small class="text-info">${aggregatedData.addresses.join(', ')}</small>
        ${currentPhoneBrand === "vivo" ? 
            `<br><small class="text-info">VIVO格式 | SIM卡筛选已应用</small>` : ''}
    `;
    fragment.appendChild(contactHeader);

    if (messageAggregationEnabled) {
        // Group messages by sender/brand for this aggregated contact
        const messageGroups = groupMessagesBySender(allMessages, aggregatedData.name);
        
        messageGroups.forEach(group => {
            const groupDiv = createMessageGroup(group);
            fragment.appendChild(groupDiv);
        });
    } else {
        // Display individual messages
        allMessages.forEach((msg, index) => {
            const messageDiv = createIndividualMessage(msg, index);
            fragment.appendChild(messageDiv);
        });
    }
    
    chatWindow.appendChild(fragment);
    chatWindow.scrollTop = chatWindow.scrollHeight;
}

// Group messages by sender/brand for aggregation
function groupMessagesBySender(messages, contactName) {
    // First, group all messages by senderKey (not just adjacent ones)
    const messageGroups = {};
    
    messages.forEach((msg, index) => {
        const senderKey = getSenderKey(msg, contactName);
        const senderName = getSenderName(msg, contactName);
        
        if (!messageGroups[senderKey]) {
            messageGroups[senderKey] = {
                senderKey,
                senderName,
                messages: [],
                type: msg.type
            };
        }
        
        messageGroups[senderKey].messages.push(msg);
    });
    
    // Convert to array and sort by first message timestamp if possible
    const groups = Object.values(messageGroups);
    groups.sort((a, b) => {
        // Try to sort by timestamp if available
        const aTime = a.messages[0].readableDate;
        const bTime = b.messages[0].readableDate;
        return aTime.localeCompare(bTime);
    });
    
    return groups;
}

// Get unique sender key for grouping (based on contact name, not message content)
function getSenderKey(msg, contactName) {
    // If contact has a proper name (not "Unknown"), use that as the sender key
    if (contactName && contactName !== "Unknown" && contactName !== "(Unknown)") {
        return `${contactName}_${msg.type}`;
    }
    
    // For unknown contacts, try to extract brand name from message content
    if (msg.body.includes("【") && msg.body.includes("】")) {
        const match = msg.body.match(/【([^】]+)】/);
        if (match) {
            return `${match[1]}_${msg.type}`;
        }
    }
    
    // Fallback: group by message type only
    return `unknown_${msg.type}`;
}

// Get display name for sender
function getSenderName(msg, contactName) {
    // If contact has a proper name, use that
    if (contactName && contactName !== "Unknown" && contactName !== "(Unknown)") {
        return contactName;
    }
    
    // Try to extract brand name from message content
    if (msg.body.includes("【") && msg.body.includes("】")) {
        const match = msg.body.match(/【([^】]+)】/);
        if (match) {
            return match[1];
        }
    }
    
    // Fallback names
    return msg.type === "1" ? "收到的消息" : "发送的消息";
}

// Create aggregated message group
function createMessageGroup(group) {
    const groupDiv = document.createElement("div");
    groupDiv.className = `d-flex ${
        group.type === "1" ? "justify-content-start" : "justify-content-end"
    } mb-3`;

    const card = document.createElement("div");
    card.className = `card ${
        group.type === "1" ? "incoming" : "outgoing"
    } message-group`;
    card.style.maxWidth = "75%";

    const cardHeader = document.createElement("div");
    cardHeader.className = "card-header py-2 d-flex justify-content-between align-items-center";
    cardHeader.innerHTML = `
        <strong>${group.senderName}</strong>
        <span class="badge bg-secondary">${group.messages.length}</span>
    `;

    const cardBody = document.createElement("div");
    cardBody.className = "card-body p-2";
    
    // Create collapsed/expanded view
    const previewDiv = document.createElement("div");
    previewDiv.className = "message-preview";
    previewDiv.innerHTML = `
        <div class="mb-2">${group.messages[0].body}</div>
        ${group.messages.length > 1 ? 
            `<small class="text-muted">... 还有${group.messages.length - 1}条消息</small>` : ''}
    `;
    
    const detailDiv = document.createElement("div");
    detailDiv.className = "message-details" ;
    detailDiv.style.display = "none";
    
    group.messages.forEach((msg, index) => {
        const msgItem = document.createElement("div");
        msgItem.className = "border-bottom pb-2 mb-2";
        msgItem.innerHTML = `
            <div>${msg.body}</div>
            <small class="text-muted d-flex justify-content-between">
                <span>${msg.readableDate}</span>
                ${msg.vivo ? `<span>SIM${msg.vivo.simInfo} ${msg.vivo.verifyCode === "1" ? "验证码" : ""}</span>` : ''}
            </small>
        `;
        detailDiv.appendChild(msgItem);
    });
    
    // Toggle functionality
    cardHeader.style.cursor = "pointer";
    cardHeader.addEventListener("click", () => {
        const isExpanded = detailDiv.style.display === "block";
        previewDiv.style.display = isExpanded ? "block" : "none";
        detailDiv.style.display = isExpanded ? "none" : "block";
    });

    cardBody.appendChild(previewDiv);
    cardBody.appendChild(detailDiv);
    card.appendChild(cardHeader);
    card.appendChild(cardBody);
    groupDiv.appendChild(card);
    
    return groupDiv;
}

// Create individual message
function createIndividualMessage(msg, index) {
    const messageDiv = document.createElement("div");
    messageDiv.className = `d-flex ${
        msg.type === "1" ? "justify-content-start" : "justify-content-end"
    } mb-2`;

    const card = document.createElement("div");
    card.className = `card ${
        msg.type === "1" ? "incoming" : "outgoing"
    }`;
    card.style.maxWidth = "70%";

    const cardBody = document.createElement("div");
    cardBody.className = "card-body p-2";
    cardBody.textContent = msg.body;

    const cardFooter = document.createElement("div");
    cardFooter.className = "card-footer text-muted small p-1";
    
    let footerContent = `
        <i class="fas fa-${msg.type === "1" ? "arrow-down text-success" : "arrow-up text-primary"}"></i>
        ${msg.readableDate}
    `;
    
    // Add VIVO specific info if available
    if (msg.vivo && currentPhoneBrand === "vivo") {
        footerContent += `
            <br><small>SIM${msg.vivo.simInfo} ${msg.vivo.verifyCode === "1" ? "• 验证码" : ""}</small>
        `;
    }
    
    cardFooter.innerHTML = footerContent;

    card.appendChild(cardBody);
    card.appendChild(cardFooter);
    messageDiv.appendChild(card);
    
    return messageDiv;
}


// Populate Contacts in Sidebar
function populateContacts() {
    contactList.innerHTML = "";

    for (const [address, data] of Object.entries(filteredContacts)) {
        const listItem = document.createElement("li");
        listItem.className = "list-group-item list-group-item-action";
        listItem.textContent = `${data.name} (${address})`;
        listItem.addEventListener("click", () => displayMessages(address));
        contactList.appendChild(listItem);
    }
}

function populateContactList() {
    contactList.innerHTML = "";
    
    // Use DocumentFragment for better performance
    const fragment = document.createDocumentFragment();
    
    // First, filter and aggregate contacts by name if aggregation is enabled
    let contactsToDisplay = {};
    
    if (messageAggregationEnabled) {
        // Aggregate contacts by name
        const aggregatedContacts = {};
        
        for (const [address, data] of Object.entries(smsData)) {
            const filteredMessages = data.messages.filter(passesVivoFilters);
            if (filteredMessages.length > 0) {
                const contactName = data.name;
                
                if (!aggregatedContacts[contactName]) {
                    aggregatedContacts[contactName] = {
                        name: contactName,
                        addresses: [],
                        messages: [],
                        filteredCount: 0,
                        totalCount: 0
                    };
                }
                
                aggregatedContacts[contactName].addresses.push(address);
                aggregatedContacts[contactName].messages.push(...filteredMessages);
                aggregatedContacts[contactName].filteredCount += filteredMessages.length;
                aggregatedContacts[contactName].totalCount += smsData[address].messages.length;
            }
        }
        
        // Convert aggregated contacts to display format
        for (const [contactName, aggregatedData] of Object.entries(aggregatedContacts)) {
            const primaryAddress = aggregatedData.addresses[0]; // Use first address as primary
            contactsToDisplay[primaryAddress] = {
                name: contactName,
                addresses: aggregatedData.addresses,
                messages: aggregatedData.messages,
                filteredCount: aggregatedData.filteredCount,
                totalCount: aggregatedData.totalCount,
                isAggregated: aggregatedData.addresses.length > 1
            };
        }
    } else {
        // Normal mode - no aggregation
        for (const [address, data] of Object.entries(smsData)) {
            const filteredMessages = data.messages.filter(passesVivoFilters);
            if (filteredMessages.length > 0) {
                contactsToDisplay[address] = {
                    ...data,
                    addresses: [address],
                    messages: filteredMessages,
                    filteredCount: filteredMessages.length,
                    totalCount: smsData[address].messages.length,
                    isAggregated: false
                };
            }
        }
    }
    
    // Sort contacts by filtered message count (most active first)
    const sortedContacts = Object.entries(contactsToDisplay)
        .sort(([,a], [,b]) => b.filteredCount - a.filteredCount);

    sortedContacts.forEach(([primaryAddress, data]) => {
        const listItem = document.createElement("li");
        listItem.className = "list-group-item d-flex justify-content-between align-items-center";
        
        // Add message count badge with filter info
        const filteredCount = data.filteredCount;
        const totalCount = data.totalCount;
        const badgeText = (currentPhoneBrand === "vivo" && filteredCount !== totalCount) ? 
            `${filteredCount}/${totalCount}` : `${filteredCount}`;
        
        // Display aggregated or single contact info
        const addressInfo = data.isAggregated ? 
            `${data.addresses.length}个号码` : 
            primaryAddress;
        
        listItem.innerHTML = `
            <div>
                <strong>${data.name}</strong>
                ${data.isAggregated ? '<small class="text-success ms-1">聚合</small>' : ''}
                <br>
                <small class="text-muted">${addressInfo}</small>
                ${currentPhoneBrand === "vivo" ? `<br><small class="text-info">VIVO</small>` : ''}
            </div>
            <span class="badge bg-primary rounded-pill">${badgeText}</span>
        `;
        
        // Click handler for aggregated or single contact
        listItem.addEventListener("click", () => {
            if (data.isAggregated) {
                displayAggregatedMessages(data);
            } else {
                displayMessages(primaryAddress);
            }
        });
        
        fragment.appendChild(listItem);
    });
    
    contactList.appendChild(fragment);
}


// Calculate Statistics for all contacts
function calculateStatistics() {
    const stats = [];
    
    for (const [address, data] of Object.entries(smsData)) {
        const messages = data.messages;
        const sentMessages = messages.filter(msg => msg.type === "2").length;
        const receivedMessages = messages.filter(msg => msg.type === "1").length;
        
        // Calculate message lengths
        const messageLengths = messages.map(msg => msg.body.length);
        const longestMessage = messageLengths.length > 0 ? Math.max(...messageLengths) : 0;
        const shortestMessage = messageLengths.length > 0 ? Math.min(...messageLengths) : 0;
        
        stats.push({
            address: address,
            contact: data.name || "Unknown",
            totalMessages: messages.length,
            sentMessages: sentMessages,
            receivedMessages: receivedMessages,
            longestMessage: longestMessage,
            shortestMessage: shortestMessage,
            averageLength: messageLengths.length > 0 ? 
                Math.round(messageLengths.reduce((a, b) => a + b, 0) / messageLengths.length) : 0
        });
    }
    
    return stats.sort((a, b) => b.totalMessages - a.totalMessages);
}

// Calculate Top Contacts based on message count
function calculateTopContacts(stats) {
    return stats.slice(0, 10); // Return top 10 contacts
}

// Display Messages in Chat Window
function displayStatistics() {
    const stats = calculateStatistics();
    console.log("Displaying Statistics:", stats);

    const topContacts = calculateTopContacts(stats);
    console.log("Top Contacts:", topContacts);

    // Statistiken über Nachrichten anzeigen
    const statsContainer = document.getElementById("stats-container");
    if (!statsContainer) {
        console.error("Stats container not found!");
        return;
    }
    statsContainer.innerHTML = stats
        .map(
            (stat) => `
        <div class="stat-item">
            <h5>${stat.contact} (${stat.address})</h5>
            <p>Total Messages: ${stat.totalMessages}</p>
            <p>Sent: ${stat.sentMessages}, Received: ${stat.receivedMessages}</p>
            <p>Longest Message: ${stat.longestMessage} characters</p>
            <p>Shortest Message: ${stat.shortestMessage} characters</p>
        </div>`
        )
        .join("");

    // Top-Kontakte anzeigen
    const topContactsContainer = document.getElementById("top-contacts-container");
    if (!topContactsContainer) {
        console.error("Top contacts container not found!");
        return;
    }
    topContactsContainer.innerHTML = topContacts
        .map(
            (contact) => `
        <div class="top-contact-item">
            <h5>${contact.contact} (${contact.address})</h5>
            <p>Total Messages: ${contact.totalMessages}</p>
        </div>`
        )
        .join("");

}



// Filter Messages in Conversation
function filterMessages() {
    const searchTerm = conversationSearch.value.toLowerCase();
    const messages = document.querySelectorAll("#chat-window .card");

    messages.forEach((msg) => {
        const body = msg.querySelector(".card-body").textContent.toLowerCase();
        msg.style.display = body.includes(searchTerm) ? "block" : "none";
    });
}

// Apply Contact Filter
function applyContactFilter() {
    const filter = contactFilter.value;

    if (filter === "all") {
        filteredContacts = { ...smsData };
    } else if (filter === "named") {
        filteredContacts = Object.fromEntries(
            Object.entries(smsData).filter(([_, data]) => data.name !== "(Unknown)")
        );
    } else if (filter === "unknown") {
        filteredContacts = Object.fromEntries(
            Object.entries(smsData).filter(([_, data]) => data.name === "(Unknown)")
        );
    }

    populateContacts();
}

// Apply VIVO specific filters
function applyVivoFilters() {
    if (currentPhoneBrand !== "vivo") return;
    
    // Re-populate contact list with filtered data
    populateContactList();
}

// Check if message passes VIVO filters
function passesVivoFilters(message) {
    if (currentPhoneBrand !== "vivo" || !message.vivo) return true;
    
    const { smsType, simCard, verifyCode } = vivoFilters;
    const { simInfo, verifyCode: msgVerifyCode } = message.vivo;
    
    // Filter by SMS type
    if (smsType !== "all" && message.type !== smsType) {
        return false;
    }
    
    // Filter by SIM card
    if (simCard !== "all" && simInfo !== simCard) {
        return false;
    }
    
    // Filter by verify code
    if (verifyCode !== "all" && msgVerifyCode !== verifyCode) {
        return false;
    }
    
    return true;
}

// Export Functions
function exportCSV() {
    if (Object.keys(smsData).length === 0) {
        showErrorMessage("No data to export. Please load an SMS file first.");
        return;
    }
    
    try {
        const csvContent = "data:text/csv;charset=utf-8," + generateCSVContent();
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `sms_export_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        showSuccessMessage("CSV file exported successfully!");
    } catch (error) {
        console.error("Error exporting CSV:", error);
        showErrorMessage("Failed to export CSV file.");
    }
}

async function exportPDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    // Finde den ausgewählten Kontakt
    const selectedContact = document.querySelector("#contact-list .list-group-item.active");
    if (!selectedContact) {
        alert("Please select a contact to export messages.");
        return;
    }

    const address = selectedContact.textContent.match(/\((.*?)\)/)?.[1]; // Extrahiere die Nummer
    const contactName = smsData[address]?.name || "Unknown";

    // Setze Titel und Kontaktinformationen
    doc.setFontSize(18);
    doc.text("Message Conversation", 10, 10);
    doc.setFontSize(12);
    doc.text(`Contact: ${contactName}`, 10, 20);
    doc.text(`Number: ${address}`, 10, 30);

    let y = 40;
    doc.setFontSize(10);

    // Exportiere die Nachrichten des ausgewählten Kontakts
    smsData[address].messages.forEach((msg, index) => {
        const messageType = msg.type === "1" ? "Received" : "Sent";
        const sender = messageType === "Received" ? contactName : "You";
        const receiver = messageType === "Received" ? "You" : contactName;

        // Nachrichtentitel
        const messageHeader = `${index + 1}. ${messageType} (${msg.readableDate})`;
        const messageSenderReceiver = `From: ${sender}    To: ${receiver}`;
        const splitMessage = doc.splitTextToSize(msg.body, 180);

        // Füge die Nachricht hinzu
        doc.setTextColor(100);
        doc.text(messageHeader, 10, y);
        y += 6;

        doc.text(messageSenderReceiver, 10, y);
        y += 6;

        doc.setTextColor(50);
        splitMessage.forEach((line) => {
            doc.text(line, 10, y);
            y += 6;
        });

        y += 4;

        if (y > 270) {
            doc.addPage();
            y = 10;
        }
    });

    // Speichere das PDF mit dem Namen des Kontakts oder der Nummer
    const fileName = `Messages_${contactName !== "Unknown" ? contactName : address}.pdf`;
    doc.save(fileName);
}





function exportJSON() {
    if (Object.keys(smsData).length === 0) {
        showErrorMessage("No data to export. Please load an SMS file first.");
        return;
    }
    
    try {
        const exportData = {
            exportDate: new Date().toISOString(),
            totalContacts: Object.keys(smsData).length,
            totalMessages: Object.values(smsData).reduce((total, contact) => total + contact.messages.length, 0),
            data: smsData
        };
        
        const jsonContent = "data:application/json;charset=utf-8," + JSON.stringify(exportData, null, 2);
        const encodedUri = encodeURI(jsonContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `sms_export_${new Date().toISOString().split('T')[0]}.json`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        showSuccessMessage("JSON file exported successfully!");
    } catch (error) {
        console.error("Error exporting JSON:", error);
        showErrorMessage("Failed to export JSON file.");
    }
}

function generateCSVContent() {
    let csv = "Name,Phone,Date,Message\n";
    for (const [address, data] of Object.entries(smsData)) {
        data.messages.forEach((msg) => {
            csv += `${data.name},${address},${msg.readableDate},"${msg.body.replace(
                /"/g,
                '""'
            )}"\n`;
        });
    }
    return csv;
}

// Toggle Dark Mode
function toggleDarkMode() {
    const isDarkMode = document.body.classList.toggle("dark-mode");

    // Load or unload the dark mode CSS file dynamically
    if (isDarkMode) {
        loadDarkModeCSS();
    } else {
        unloadDarkModeCSS();
    }

    darkModeToggle.textContent = isDarkMode ? "☀️ Light Mode" : "🌙 Dark Mode";
    localStorage.setItem("darkMode", isDarkMode);
}

// Load Dark Mode CSS
function loadDarkModeCSS() {
    const darkModeLink = document.createElement("link");
    darkModeLink.rel = "stylesheet";
    darkModeLink.href = "dark-mode.css";
    darkModeLink.id = "dark-mode-styles";
    document.head.appendChild(darkModeLink);
}

// Unload Dark Mode CSS
function unloadDarkModeCSS() {
    const darkModeLink = document.getElementById("dark-mode-styles");
    if (darkModeLink) {
        darkModeLink.remove();
    }
}

// Apply Dark Mode on Load
if (localStorage.getItem("darkMode") === "true") {
    document.body.classList.add("dark-mode");
    loadDarkModeCSS();
    darkModeToggle.textContent = "☀️ Light Mode";
}

// Contact Export Functions
function showContactExportModal() {
    if (Object.keys(smsData).length === 0) {
        showErrorMessage("请先加载SMS文件后再导出联系人列表。");
        return;
    }
    
    const modal = new bootstrap.Modal(document.getElementById('contactExportModal'));
    modal.show();
}

function exportContactList() {
    // 获取用户选择的选项
    const exportOptions = {
        includeName: document.getElementById('export-contact-name').checked,
        includePhone: document.getElementById('export-contact-phone').checked,
        includeCount: document.getElementById('export-contact-count').checked,
        respectAggregation: document.getElementById('export-respect-aggregation').checked,
        format: document.querySelector('input[name="export-format"]:checked').value
    };
    
    // 验证至少选择一个导出内容
    if (!exportOptions.includeName && !exportOptions.includePhone && !exportOptions.includeCount) {
        showErrorMessage("请至少选择一个导出内容。");
        return;
    }
    
    showLoadingIndicator(true);
    
    try {
        // 获取联系人数据
        const contactsData = getContactsData(exportOptions.respectAggregation);
        
        // 根据格式生成内容
        let content = '';
        let fileName = '';
        let mimeType = '';
        
        const timestamp = new Date().toISOString().slice(0, 19).replace(/[:-]/g, '');
        
        switch (exportOptions.format) {
            case 'txt':
                content = generateContactListTXT(contactsData, exportOptions);
                fileName = `contacts_${timestamp}.txt`;
                mimeType = 'text/plain;charset=utf-8';
                break;
            case 'csv':
                content = generateContactListCSV(contactsData, exportOptions);
                fileName = `contacts_${timestamp}.csv`;
                mimeType = 'text/csv;charset=utf-8';
                break;
            case 'json':
                content = generateContactListJSON(contactsData, exportOptions);
                fileName = `contacts_${timestamp}.json`;
                mimeType = 'application/json;charset=utf-8';
                break;
        }
        
        // 创建并下载文件
        downloadFile(content, fileName, mimeType);
        
        // 关闭模态框
        const modal = bootstrap.Modal.getInstance(document.getElementById('contactExportModal'));
        modal.hide();
        
        showSuccessMessage(`联系人列表已成功导出为 ${exportOptions.format.toUpperCase()} 格式。`);
        
    } catch (error) {
        console.error("Export error:", error);
        showErrorMessage("导出联系人列表时发生错误，请重试。");
    } finally {
        showLoadingIndicator(false);
    }
}

function getContactsData(respectAggregation) {
    let contactsToExport = [];
    
    if (respectAggregation && messageAggregationEnabled) {
        // 聚合模式
        const aggregatedContacts = {};
        
        for (const [address, data] of Object.entries(smsData)) {
            const filteredMessages = data.messages.filter(passesVivoFilters);
            if (filteredMessages.length > 0) {
                const contactName = data.name;
                
                if (!aggregatedContacts[contactName]) {
                    aggregatedContacts[contactName] = {
                        name: contactName,
                        addresses: [],
                        messageCount: 0
                    };
                }
                
                aggregatedContacts[contactName].addresses.push(address);
                aggregatedContacts[contactName].messageCount += filteredMessages.length;
            }
        }
        
        contactsToExport = Object.values(aggregatedContacts).map(contact => ({
            name: contact.name,
            phone: contact.addresses.length > 1 ? 
                `${contact.addresses.length}个号码: ${contact.addresses.join(', ')}` : 
                contact.addresses[0],
            messageCount: contact.messageCount,
            isAggregated: contact.addresses.length > 1
        }));
        
    } else {
        // 非聚合模式
        for (const [address, data] of Object.entries(smsData)) {
            const filteredMessages = data.messages.filter(passesVivoFilters);
            if (filteredMessages.length > 0) {
                contactsToExport.push({
                    name: data.name,
                    phone: address,
                    messageCount: filteredMessages.length,
                    isAggregated: false
                });
            }
        }
    }
    
    // 按消息数量排序
    return contactsToExport.sort((a, b) => b.messageCount - a.messageCount);
}

function generateContactListTXT(contactsData, options) {
    let content = '联系人列表\n';
    content += '='.repeat(50) + '\n';
    content += `导出时间: ${new Date().toLocaleString('zh-CN')}\n`;
    content += `总联系人数: ${contactsData.length}\n`;
    content += `聚合模式: ${options.respectAggregation && messageAggregationEnabled ? '是' : '否'}\n\n`;
    
    contactsData.forEach((contact, index) => {
        content += `${index + 1}. `;
        
        const parts = [];
        if (options.includeName) parts.push(`名称: ${contact.name}`);
        if (options.includePhone) parts.push(`号码: ${contact.phone}`);
        if (options.includeCount) parts.push(`消息数: ${contact.messageCount}`);
        
        content += parts.join(' | ') + '\n';
    });
    
    return content;
}

function generateContactListCSV(contactsData, options) {
    const headers = [];
    if (options.includeName) headers.push('联系人名称');
    if (options.includePhone) headers.push('电话号码');
    if (options.includeCount) headers.push('消息数量');
    
    let content = headers.join(',') + '\n';
    
    contactsData.forEach(contact => {
        const row = [];
        if (options.includeName) row.push(`"${contact.name}"`);
        if (options.includePhone) row.push(`"${contact.phone}"`);
        if (options.includeCount) row.push(contact.messageCount);
        
        content += row.join(',') + '\n';
    });
    
    return '\ufeff' + content; // 添加BOM以支持中文
}

function generateContactListJSON(contactsData, options) {
    const exportData = {
        exportInfo: {
            timestamp: new Date().toISOString(),
            totalContacts: contactsData.length,
            aggregationMode: options.respectAggregation && messageAggregationEnabled,
            exportOptions: options
        },
        contacts: contactsData.map(contact => {
            const contactObj = {};
            if (options.includeName) contactObj.name = contact.name;
            if (options.includePhone) contactObj.phone = contact.phone;
            if (options.includeCount) contactObj.messageCount = contact.messageCount;
            if (contact.isAggregated) contactObj.isAggregated = true;
            return contactObj;
        })
    };
    
    return JSON.stringify(exportData, null, 2);
}

function downloadFile(content, fileName, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.style.display = 'none';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // 清理URL对象
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

