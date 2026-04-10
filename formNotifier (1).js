/**
 * formNotifier.gs
 *
 * A generic Google Apps Script that sends a formatted Google Chat notification
 * whenever ANY Google Form is submitted. Works out of the box for customer feedback,
 * onboarding, support tickets, event registrations, and more — no code changes needed.
 *
 * ─── CONFIGURATION (Script Properties) ───────────────────────────────────────
 *  Required:
 *    CHAT_WEBHOOK_URL    → Your Google Chat space webhook URL
 *
 *  Optional (customize the notification appearance):
 *    NOTIFICATION_EMOJI  → Emoji shown in the header       (default: 🚨)
 *    NOTIFICATION_TITLE  → Override the form title label   (default: uses form title)
 *
 *  Go to: Extensions → Apps Script → Project Settings → Script Properties
 * ─────────────────────────────────────────────────────────────────────────────
 */

// ---------------------------------------------------------------------------
// Main handler — bind this to the "On form submit" trigger
// ---------------------------------------------------------------------------

function postFormResponseToChat(e) {
  if (!e || !e.source) {
    Logger.log("Error: Event object or its source is undefined.");
    return;
  }

  if (!e.response) {
    Logger.log("Error: No response object found in the event.");
    return;
  }

  // Load configuration from Script Properties
  const scriptProperties = PropertiesService.getScriptProperties();
  const webhookUrl = scriptProperties.getProperty("CHAT_WEBHOOK_URL");

  if (!webhookUrl) {
    Logger.log("Error: CHAT_WEBHOOK_URL is not set in Script Properties.");
    return;
  }

  const emoji = scriptProperties.getProperty("NOTIFICATION_EMOJI") || "🚨";
  const formTitle = scriptProperties.getProperty("NOTIFICATION_TITLE") || e.source.getTitle();

  // Build the message
  const formResponses = e.response.getItemResponses();
  let message = `*${emoji} New Response in: ${formTitle}*\n\n`;

  // Capture respondent email if the form collects it
  const respondentEmail = e.response.getRespondentEmail();
  if (respondentEmail) {
    message += `*Email*: ${respondentEmail}\n\n`;
  }

  formResponses.forEach(itemResponse => {
    const question = itemResponse.getItem().getTitle();
    const rawAnswer = itemResponse.getResponse();

    // Handle multi-select (checkbox) answers, which return arrays
    const answer = Array.isArray(rawAnswer)
      ? rawAnswer.join(", ")
      : rawAnswer || "_No answer provided_";

    // Use \n\n between each Q&A for clear line breaks in Google Chat
    message += `*${question}*\n${answer}\n\n`;
  });

  // Append a timestamp
  const timestamp = Utilities.formatDate(
    new Date(),
    Session.getScriptTimeZone(),
    "MMM dd, yyyy 'at' HH:mm z"
  );
  message += `\n_Submitted: ${timestamp}_`;

  // Send to Google Chat
  const payload = { text: message };
  const options = {
    method: "post",
    contentType: "application/json",
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  };

  try {
    const response = UrlFetchApp.fetch(webhookUrl, options);
    const statusCode = response.getResponseCode();

    if (statusCode !== 200) {
      Logger.log(`Warning: Chat webhook returned status ${statusCode}. Response: ${response.getContentText()}`);
    } else {
      Logger.log("✅ Message successfully sent to Google Chat.");
    }
  } catch (error) {
    Logger.log(`Error sending message to Google Chat: ${error.message}`);
  }
}

// ---------------------------------------------------------------------------
// Test function — run manually from the Apps Script editor to verify setup
// ---------------------------------------------------------------------------

function testPostToChat() {
  const mockEvent = {
    source: {
      getTitle: () => "Customer Feedback Form",
      getId: () => "mock_form_id"
    },
    response: {
      getRespondentEmail: () => "jane.doe@example.com", // Simulates email collection
      getItemResponses: () => [
        {
          getItem: () => ({ getTitle: () => "Full Name" }),
          getResponse: () => "Jane Doe"
        },
        {
          getItem: () => ({ getTitle: () => "How satisfied are you?" }),
          getResponse: () => "Very Satisfied"
        },
        {
          getItem: () => ({ getTitle: () => "Which features do you use?" }),
          getResponse: () => ["Dashboard", "Reports", "Alerts"] // Simulates a checkbox question
        },
        {
          getItem: () => ({ getTitle: () => "Additional Comments" }),
          getResponse: () => "" // Simulates an unanswered optional question
        }
      ]
    }
  };

  postFormResponseToChat(mockEvent);
}
