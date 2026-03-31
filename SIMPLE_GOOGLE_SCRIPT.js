// Simple Google Apps Script for adding data to sheet
function doGet() {
  return HtmlService.createHtmlOutput('<h1>Google Apps Script Working</h1><p>Use POST to add data</p>');
}

function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    
    // Add headers if first row is empty
    if (sheet.getRange(1, 1).getValue() === "") {
      sheet.appendRow(["Timestamp", "Name", "Email", "Event", "Status", "Ticket ID", "Approved Date", "Email Sent"]);
    }
    
    // Add the data
    sheet.appendRow([
      data.timestamp || "",
      data.name || "",
      data.email || "",
      data.event || "",
      data.status || "",
      data.ticketId || "",
      data.approvedDate || "",
      data.emailSent || ""
    ]);
    
    return ContentService.createTextOutput("Success");
  } catch (error) {
    return ContentService.createTextOutput("Error: " + error.toString());
  }
}

// Manual function to add test data
function addTestData() {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  
  // Add headers
  sheet.appendRow(["Timestamp", "Name", "Email", "Event", "Status", "Ticket ID", "Approved Date", "Email Sent"]);
  
  // Add sample data
  sheet.appendRow(["3/31/2026, 9:03:52 PM", "Palak Gupta", "palakugupta@gmail.com", "Tech Summit 2024", "Approved", "TKT-MNES1K7O-P56BX", "3/31/2026, 9:04:02 PM", "Yes"]);
  sheet.appendRow(["3/31/2026, 9:06:55 PM", "Palak Gupta", "palak.ec22@bmsce.ac.in", "Developer Conference", "Approved", "TKT-MNES5HG6-KAD8H", "3/31/2026, 9:07:03 PM", "Yes"]);
  sheet.appendRow(["3/31/2026, 9:21:31 PM", "Ruchika Todi", "ruchikatodi.is23@bmsce.ac.in", "Startup Meetup", "Approved", "TKT-MNESO9QM-TC2AE", "3/31/2026, 9:21:39 PM", "Yes"]);
  sheet.appendRow(["3/31/2026, 9:25:12 PM", "Chandra BV", "palakugupta@gmail.com", "Design Thinking Seminar", "Pending", "TKT-MNEST07P-KPJ3Z", "", "No"]);
  sheet.appendRow(["3/31/2026, 9:45:49 PM", "Neha Sharma", "palakugupta@gmail.com", "AI Workshop", "Approved", "TKT-MNETJIBA-0KEEG", "3/31/2026, 10:06:50 PM", "Yes"]);
  sheet.appendRow(["3/31/2026, 10:25:56 PM", "Vidhi Mahajan", "palakugupta@gmail.com", "AI Workshop", "Pending", "TKT-MNEUZ415-EU40R", "", "No"]);
}

// Manual function to clear sheet
function clearSheet() {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  sheet.clear();
}
