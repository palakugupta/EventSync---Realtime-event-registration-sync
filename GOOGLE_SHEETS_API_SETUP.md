# 📊 Real Google Sheets API Setup - Complete Guide

## 🎯 **Your Google Sheet ID is Ready!**

The system is now configured with your **actual Google Sheet ID** for real-time API integration.

### 🔧 **What You Need to Do:**

#### **Step 1: Get Google Cloud Credentials**
1. Go to: https://console.cloud.google.com/
2. Create a **Service Account** (not regular Gmail)
3. Enable **Google Sheets API**
4. Download **JSON credentials** file
5. Copy **Service Account Email** and **Private Key**

#### **Step 2: Update Server Configuration**
In `server.js`, update these lines:
```javascript
const GOOGLE_CLIENT_EMAIL = 'your-service-account@gserviceaccount.com'; // Replace with your service account
const GOOGLE_PRIVATE_KEY = `-----BEGIN PRIVATE KEY-----\nYOUR_ACTUAL_PRIVATE_KEY\n-----END PRIVATE KEY-----\n`; // Replace with your key
```

#### **Step 3: Restart Server**
```bash
cd "/Users/palakgupta/Desktop/april task cloobot"
node server.js
```

### 🚀 **What Happens After Setup:**

✅ **Real API Integration** - Data writes directly to your Google Sheet
✅ **No Import Needed** - Data appears instantly in your sheet
✅ **Automatic Updates** - When users register/approve
✅ **Error Handling** - Continues even if API fails
✅ **Live Sync** - Local ↔ Google Sheet always in sync

### 📊 **Current System Features:**

1. **Registration Form** - `http://localhost:3001`
2. **Admin Dashboard** - `http://localhost:3001/admin`
3. **Live Google Sheet** - Opens your actual sheet with data
4. **Real Gmail Emails** - Automatic ticket delivery
5. **Real-time Updates** - Instant sync to your Google Sheet

### 🎯 **Your Google Sheet ID:**

```
1_hPPspvMNL8542pfAbdNcJHsAmRKY4a7PFyjw8LrbO4
```

### 🔒 **Security Notes:**

- Keep your **Private Key** secure
- Use **Service Account** (not personal Gmail)
- **Share your Google Sheet** with the service account email
- **Monitor API usage** in Google Cloud Console

### 🎉 **Perfect Integration:**

**Once you set up the Google Sheets API credentials, your system will have complete real-time integration with your actual Google Sheet!**

**Your Google Sheet will update automatically whenever:**
- New users register
- Admin approves/rejects registrations
- Email status changes
- Any registration data changes

**The system is ready for real Google Sheets API integration!** 📊✨
