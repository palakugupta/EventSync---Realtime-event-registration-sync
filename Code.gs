// Google Apps Script Backend for Event Registration Automation
// Author: Event Registration System
// Version: 1.0

// Global configuration
const CONFIG = {
  SHEET_NAME: "Event Registrations",
  FORM_ID: "YOUR_GOOGLE_FORM_ID", // Replace with actual form ID
  ADMIN_EMAIL: "admin@example.com", // Replace with admin email
  TICKET_PREFIX: "EVT-",
  LOG_SHEET: "System Logs"
};

// Sheet column indices (must match your Google Sheet structure)
const COLUMNS = {
  TIMESTAMP: 0,
  NAME: 1,
  EMAIL: 2,
  EVENT: 3,
  STATUS: 4,
  TICKET_ID: 5,
  APPROVED_DATE: 6,
  EMAIL_SENT: 7
};

/**
 * Main function to handle Google Form submission
 * Trigger: onFormSubmit
 */
function onFormSubmit(e) {
  try {
    const sheet = getSheet();
    const range = e.range;
    const row = range.getRow();
    
    // Get form responses
    const timestamp = e.namedValues && e.namedValues[Timestamp] ? e.namedValues[Timestamp][0] : new Date().toLocaleString();
    const name = e.namedValues && e.namedValues["Name"] ? e.namedValues["Name"][0] : e.values[1];
    const email = e.namedValues && e.namedValues["Email"] ? e.namedValues["Email"][0] : e.values[2];
    const event = e.namedValues && e.namedValues["Event Name"] ? e.namedValues["Event Name"][0] : e.values[3];
    
    // Set initial status and generate ticket ID
    sheet.getRange(row, COLUMNS.STATUS + 1).setValue("Pending");
    sheet.getRange(row, COLUMNS.TICKET_ID + 1).setValue(generateTicketId());
    sheet.getRange(row, COLUMNS.EMAIL_SENT + 1).setValue("No");
    
    // Log the submission
    logActivity("Form Submission", `New registration from ${name} for ${event}`);
    
    // Notify admin about new registration
    notifyAdmin(name, email, event);
    
  } catch (error) {
    logActivity("Error", `Form submission failed: ${error.message}`);
    throw error;
  }
}

/**
 * Handle sheet edit events for approval
 * Trigger: onEdit
 */
function onEdit(e) {
  try {
    const range = e.range;
    const sheet = range.getSheet();
    const row = range.getRow();
    const col = range.getColumn();
    
    // Check if edit is in the Status column
    if (sheet.getName() === CONFIG.SHEET_NAME && col === COLUMNS.STATUS + 1) {
      const status = range.getValue();
      const rowData = sheet.getRange(row, 1, 1, sheet.getLastColumn()).getValues()[0];
      
      if (status === "Approved" && rowData[COLUMNS.EMAIL_SENT] === "No") {
        const name = rowData[COLUMNS.NAME];
        const email = rowData[COLUMNS.EMAIL];
        const event = rowData[COLUMNS.EVENT];
        const ticketId = rowData[COLUMNS.TICKET_ID];
        
        // Send approval email
        sendApprovalEmail(name, email, event, ticketId);
        
        // Update sheet
        sheet.getRange(row, COLUMNS.APPROVED_DATE + 1).setValue(new Date().toLocaleString());
        sheet.getRange(row, COLUMNS.EMAIL_SENT + 1).setValue("Yes");
        
        logActivity("Approval", `Approved registration for ${name} (${email})`);
      }
    }
  } catch (error) {
    logActivity("Error", `Edit handler failed: ${error.message}`);
    throw error;
  }
}

/**
 * Generate unique ticket ID
 */
function generateTicketId() {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substr(2, 5).toUpperCase();
  return CONFIG.TICKET_PREFIX + timestamp + "-" + random;
}

/**
 * Send approval email to user
 */
function sendApprovalEmail(name, email, event, ticketId) {
  try {
    const subject = "🎉 Your Registration is Approved!";
    
    const htmlBody = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
          <h1 style="margin: 0; font-size: 28px;">🎫 Event Registration Approved!</h1>
          <p style="margin: 10px 0 0 0; opacity: 0.9;">Your ticket is ready</p>
        </div>
        
        <div style="background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px; border: 1px solid #e9ecef;">
          <h2 style="color: #333; margin-bottom: 20px;">Hello ${name},</h2>
          <p style="color: #666; line-height: 1.6; margin-bottom: 25px;">
            Congratulations! Your registration for <strong>${event}</strong> has been approved. 
            Your ticket details are below. Please save this email for your records.
          </p>
          
          <div style="background: white; padding: 25px; border-radius: 8px; border: 2px solid #667eea; margin: 20px 0;">
            <h3 style="color: #667eea; margin-top: 0;">🎫 Ticket Details</h3>
            <div style="display: grid; grid-template-columns: 120px 1fr; gap: 10px; margin: 15px 0;">
              <strong style="color: #333;">Event:</strong>
              <span style="color: #666;">${event}</span>
              <strong style="color: #333;">Name:</strong>
              <span style="color: #666;">${name}</span>
              <strong style="color: #333;">Ticket ID:</strong>
              <span style="color: #666; font-family: monospace; font-size: 16px; background: #f0f0f0; padding: 4px 8px; border-radius: 4px;">${ticketId}</span>
              <strong style="color: #333;">Date:</strong>
              <span style="color: #666;">${new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
            </div>
          </div>
          
          <div style="background: #e8f5e8; padding: 20px; border-radius: 8px; border-left: 4px solid #4caf50; margin: 20px 0;">
            <h4 style="color: #2e7d32; margin-top: 0;">📍 Important Information</h4>
            <ul style="color: #666; line-height: 1.6; margin: 10px 0;">
              <li>Please present this ticket at the event entrance</li>
              <li>Bring a valid ID for verification</li>
              <li>Arrive 30 minutes before the event starts</li>
            </ul>
          </div>
          
          <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e9ecef;">
            <p style="color: #999; font-size: 14px; margin: 0;">
              Best regards,<br>
              Event Registration Team
            </p>
          </div>
        </div>
      </div>
    `;
    
    MailApp.sendEmail({
      to: email,
      subject: subject,
      htmlBody: htmlBody,
      replyTo: CONFIG.ADMIN_EMAIL
    });
    
    logActivity("Email Sent", `Approval email sent to ${email}`);
    
  } catch (error) {
    logActivity("Error", `Email sending failed: ${error.message}`);
    throw error;
  }
}

/**
 * Notify admin about new registration
 */
function notifyAdmin(name, email, event) {
  try {
    const subject = "📋 New Event Registration";
    const body = `
      New registration received:
      
      Name: ${name}
      Email: ${email}
      Event: ${event}
      Time: ${new Date().toLocaleString()}
      
      Please review and approve if appropriate.
      Sheet: ${SpreadsheetApp.getActiveSpreadsheet().getUrl()}
    `;
    
    MailApp.sendEmail({
      to: CONFIG.ADMIN_EMAIL,
      subject: subject,
      body: body
    });
    
  } catch (error) {
    logActivity("Error", `Admin notification failed: ${error.message}`);
  }
}

/**
 * Play button simulation function
 * Creates mock data and simulates the complete flow
 */
function simulateFlow() {
  try {
    const sheet = getSheet();
    
    // Mock data for simulation
    const mockData = [
      ["John Doe", "john.doe@example.com", "Tech Summit 2024"],
      ["Jane Smith", "jane.smith@example.com", "AI Workshop"],
      ["Mike Johnson", "mike.j@example.com", "Startup Meetup"]
    ];
    
    // Add mock registrations
    mockData.forEach((data, index) => {
      const timestamp = new Date().toLocaleString();
      const ticketId = generateTicketId();
      
      sheet.appendRow([
        timestamp,
        data[0], // Name
        data[1], // Email
        data[2], // Event
        "Pending", // Status
        ticketId, // Ticket ID
        "", // Approved Date
        "No" // Email Sent
      ]);
      
      logActivity("Simulation", `Added mock registration: ${data[0]}`);
    });
    
    // Auto-approve first registration after 2 seconds
    const lastRow = sheet.getLastRow();
    SpreadsheetApp.flush(); // Ensure data is written
    
    // Approve the first mock registration
    sheet.getRange(lastRow - mockData.length + 1, COLUMNS.STATUS + 1).setValue("Approved");
    
    logActivity("Simulation", "Auto-approved first mock registration");
    
    return {
      success: true,
      message: `Simulation complete! Added ${mockData.length} registrations and approved the first one.`
    };
    
  } catch (error) {
    logActivity("Error", `Simulation failed: ${error.message}`);
    return {
      success: false,
      message: `Simulation failed: ${error.message}`
    };
  }
}

/**
 * Get all registrations for dashboard
 */
function getRegistrations() {
  try {
    const sheet = getSheet();
    const data = sheet.getDataRange().getValues();
    
    // Convert to array of objects
    const registrations = [];
    for (let i = 1; i < data.length; i++) { // Skip header row
      registrations.push({
        row: i + 1,
        timestamp: data[i][COLUMNS.TIMESTAMP],
        name: data[i][COLUMNS.NAME],
        email: data[i][COLUMNS.EMAIL],
        event: data[i][COLUMNS.EVENT],
        status: data[i][COLUMNS.STATUS],
        ticketId: data[i][COLUMNS.TICKET_ID],
        approvedDate: data[i][COLUMNS.APPROVED_DATE],
        emailSent: data[i][COLUMNS.EMAIL_SENT]
      });
    }
    
    return registrations;
    
  } catch (error) {
    logActivity("Error", `Failed to get registrations: ${error.message}`);
    return [];
  }
}

/**
 * Approve registration via web app
 */
function approveRegistration(rowNumber) {
  try {
    const sheet = getSheet();
    sheet.getRange(rowNumber, COLUMNS.STATUS + 1).setValue("Approved");
    
    const rowData = sheet.getRange(rowNumber, 1, 1, sheet.getLastColumn()).getValues()[0];
    const name = rowData[COLUMNS.NAME];
    const email = rowData[COLUMNS.EMAIL];
    const event = rowData[COLUMNS.EVENT];
    const ticketId = rowData[COLUMNS.TICKET_ID];
    
    // Send email
    sendApprovalEmail(name, email, event, ticketId);
    
    // Update sheet
    sheet.getRange(rowNumber, COLUMNS.APPROVED_DATE + 1).setValue(new Date().toLocaleString());
    sheet.getRange(rowNumber, COLUMNS.EMAIL_SENT + 1).setValue("Yes");
    
    logActivity("Web Approval", `Approved registration for ${name} via web app`);
    
    return { success: true, message: `Registration approved for ${name}` };
    
  } catch (error) {
    logActivity("Error", `Web approval failed: ${error.message}`);
    return { success: false, message: error.message };
  }
}

/**
 * Get system statistics
 */
function getStatistics() {
  try {
    const registrations = getRegistrations();
    const stats = {
      total: registrations.length,
      pending: registrations.filter(r => r.status === "Pending").length,
      approved: registrations.filter(r => r.status === "Approved").length,
      rejected: registrations.filter(r => r.status === "Rejected").length,
      emailsSent: registrations.filter(r => r.emailSent === "Yes").length
    };
    
    return stats;
    
  } catch (error) {
    logActivity("Error", `Failed to get statistics: ${error.message}`);
    return { total: 0, pending: 0, approved: 0, rejected: 0, emailsSent: 0 };
  }
}

/**
 * Log system activities
 */
function logActivity(type, message) {
  try {
    const logSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CONFIG.LOG_SHEET);
    if (!logSheet) {
      // Create log sheet if it doesn't exist
      SpreadsheetApp.getActiveSpreadsheet().insertSheet(CONFIG.LOG_SHEET);
      const newLogSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CONFIG.LOG_SHEET);
      newLogSheet.appendRow(["Timestamp", "Type", "Message"]);
      newLogSheet.getRange("A1:C1").setFontWeight("bold");
    }
    
    const logSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CONFIG.LOG_SHEET);
    logSheet.appendRow([
      new Date().toLocaleString(),
      type,
      message
    ]);
    
  } catch (error) {
    // Can't log if logging fails, but don't throw
    console.error(`Logging failed: ${error.message}`);
  }
}

/**
 * Helper function to get the main sheet
 */
function getSheet() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CONFIG.SHEET_NAME);
  if (!sheet) {
    throw new Error(`Sheet "${CONFIG.SHEET_NAME}" not found. Please create it first.`);
  }
  return sheet;
}

/**
 * Setup function to create sheets and configure triggers
 */
function setup() {
  try {
    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    
    // Create main registration sheet if it doesn't exist
    let sheet = spreadsheet.getSheetByName(CONFIG.SHEET_NAME);
    if (!sheet) {
      sheet = spreadsheet.insertSheet(CONFIG.SHEET_NAME);
      
      // Add headers
      const headers = [
        "Timestamp",
        "Name", 
        "Email", 
        "Event Name",
        "Status",
        "Ticket ID",
        "Approved Date",
        "Email Sent"
      ];
      
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
      sheet.getRange("A1:H1").setFontWeight("bold");
      sheet.autoResizeColumn(1, 8);
      
      // Add data validation for Status column
      const statusRule = SpreadsheetApp.newDataValidation()
        .requireValueInList(["Pending", "Approved", "Rejected"])
        .build();
      sheet.getRange(2, COLUMNS.STATUS + 1, 1000).setDataValidation(statusRule);
    }
    
    // Create log sheet if it doesn't exist
    let logSheet = spreadsheet.getSheetByName(CONFIG.LOG_SHEET);
    if (!logSheet) {
      logSheet = spreadsheet.insertSheet(CONFIG.LOG_SHEET);
      logSheet.appendRow(["Timestamp", "Type", "Message"]);
      logSheet.getRange("A1:C1").setFontWeight("bold");
    }
    
    // Create custom menu
    const menu = SpreadsheetApp.getUi().createMenu("Event Registration");
    menu.addItem("Run Simulation", "simulateFlow");
    menu.addItem("View Statistics", "showStatistics");
    menu.addItem("Open Dashboard", "openDashboard");
    menu.addToUi();
    
    logActivity("Setup", "System initialized successfully");
    
    SpreadsheetApp.getUi().alert("Event Registration System setup complete! Check the custom menu for options.");
    
  } catch (error) {
    SpreadsheetApp.getUi().alert(`Setup failed: ${error.message}`);
    throw error;
  }
}

/**
 * Show statistics in a dialog
 */
function showStatistics() {
  const stats = getStatistics();
  const message = `
    Event Registration Statistics:
    
    Total Registrations: ${stats.total}
    Pending: ${stats.pending}
    Approved: ${stats.approved}
    Rejected: ${stats.rejected}
    Emails Sent: ${stats.emailsSent}
  `;
  
  SpreadsheetApp.getUi().alert(message);
}

/**
 * Open web app dashboard
 */
function openDashboard() {
  const url = ScriptApp.getService().getUrl();
  SpreadsheetApp.getUi().alert(`Dashboard URL: ${url}`);
}

/**
 * Web app doGet function
 */
function doGet(e) {
  return HtmlService.createHtmlOutputFromFile('Dashboard')
    .setTitle("Event Registration Dashboard")
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
