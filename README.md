# 📬 Google Form → Google Chat Notifier

A lightweight, **plug-and-play** Google Apps Script that sends an instant **Google Chat notification** whenever someone submits a Google Form — with zero code changes required for your specific form.

Works for any form: customer feedback, employee onboarding, support tickets, event registrations, deployment requests, and more.

---

## 📸 Example Notifications

**Customer Feedback Form**
```
🚨 New Response in: Customer Feedback Form

*Email*: jane.doe@example.com

*Full Name*
Jane Doe

*How satisfied are you?*
Very Satisfied

*Which features do you use?*
Dashboard, Reports, Alerts

*Additional Comments*
_No answer provided_

_Submitted: Apr 08, 2026 at 14:32 EAT_
```

**Employee Onboarding Form**
```
👋 New Response in: New Employee Onboarding

*Email*: john.mwangi@company.com

*Employee Name*
John Mwangi

*Department*
Engineering

*Start Date*
2026-05-01

*Equipment Needed*
Laptop, Monitor, Headset

_Submitted: Apr 08, 2026 at 09:15 EAT_
```

**IT Support Ticket**
```
🛠️ New Response in: IT Support Request

*Email*: alice.kamau@company.com

*Your Name*
Alice Kamau

*Issue Type*
Software

*Description*
Cannot access the VPN after password reset

*Priority*
High

_Submitted: Apr 08, 2026 at 11:04 EAT_
```

---

## 🚀 Setup Guide

### 1. Open Apps Script
- Open your Google Form.
- Click **⋮ More options → Script editor** (or go to **Extensions → Apps Script**).

### 2. Add the Script
- Delete any boilerplate code in the editor.
- Paste the contents of `formNotifier.js`.
- Save the project (e.g. name it `Form Chat Notifier`).

### 3. Configure Script Properties
> ⚠️ **Never hardcode your webhook URL in the script.** Use Script Properties to keep credentials secure and out of version control.

Go to **Project Settings → Script Properties** and add:

| Property | Required | Description |
|---|---|---|
| `CHAT_WEBHOOK_URL` | ✅ Yes | Your full Google Chat webhook URL |
| `NOTIFICATION_EMOJI` | ❌ Optional | Emoji for the message header (default: `🚨`) |
| `NOTIFICATION_TITLE` | ❌ Optional | Override the form title in the notification |

**To get a webhook URL:**
1. Open your Google Chat space.
2. Click the space name → **Apps & Integrations → Webhooks**.
3. Click **Add webhook**, give it a name, and copy the generated URL.

### 4. Set Up the Trigger
- In the Apps Script editor, go to **Triggers** (clock icon on the left sidebar).
- Click **+ Add Trigger** and configure:

  | Setting | Value |
  |---|---|
  | Function to run | `postFormResponseToChat` |
  | Event source | From form |
  | Event type | On form submit |

- Click **Save** and authorize the script when prompted.

### 5. Test It
- Run `testPostToChat()` from the editor.
- Check **View → Logs** for a `✅ Message successfully sent` confirmation.

---

## 📁 File Structure

```
├── formNotifier.js   # Main Apps Script source
└── README.md
```

---

## ⚙️ Customization Examples

| Use Case | `NOTIFICATION_EMOJI` | `NOTIFICATION_TITLE` |
|---|---|---|
| Customer Feedback | `⭐` | `Customer Feedback` |
| IT Support | `🛠️` | `New Support Ticket` |
| Onboarding | `👋` | `New Team Member` |
| Event Registration | `🎟️` | `New Event Registration` |
| Deployment Request | `🚀` | `New Deployment Request` |

You only need **one copy of the script** per form — just adjust the Script Properties for each.

---

## 🔒 Security Notes

| Practice | Why it matters |
|---|---|
| Webhook URL stored in Script Properties | Keeps credentials out of source code and version control |
| `muteHttpExceptions: true` | Lets the script catch and log HTTP errors without crashing |
| Response code validation | Alerts you if Chat silently rejects the message |

---

## 🛠️ How It Works

```
Google Form Submission
        │
        ▼
  Apps Script Trigger (On form submit)
        │
        ▼
  postFormResponseToChat(e)
        │
        ├── Validates the event object
        ├── Reads webhook URL + config from Script Properties
        ├── Captures respondent email (if form collects it)
        ├── Reads form title + all question/answer pairs dynamically
        ├── Handles multi-select (checkbox) answers → joins as "A, B, C"
        ├── Handles empty answers → shows "_No answer provided_"
        ├── Appends a formatted timestamp
        └── POSTs formatted message to Google Chat webhook
```

---

## ⚠️ Known Limitations

- **File upload questions** — `getResponse()` returns a Drive file ID, not the filename. Resolving it requires additional Drive API calls.
- **Google Chat webhook rate limit** — 1 message/second per space. Very high-volume forms may occasionally hit this.
- **No response persistence** — The script only forwards responses to Chat. Link a Google Sheet to your form for storage.

---

## 📄 License

MIT — free to use, modify, and distribute.
