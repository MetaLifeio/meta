

// exports.chatbotReply = async (req, res) => {
//   let { message, bookingId } = req.body;

//   if (!message) {
//     return res.status(400).json({ reply: "Message is required" });
//   }

//   const msg = message.trim().toUpperCase();

//   // Detect booking ID
//   const match = msg.match(/CRYPTO-\w+/);
//   if (match) bookingId = match[0];

//   // 1️⃣ Booking ID step
//   if (!bookingId) {
//     return res.json({
//       reply: "👋 Welcome! Please enter your Booking ID to continue."
//     });
//   }

//   // 2️⃣ After booking ID → show options
//   if (bookingId && msg === bookingId) {
//     return res.json({
//       reply: `✅ Booking ID verified: ${bookingId}\n\nWhat would you like to do?`,
//       options: [
//         { label: "🔍 Check Booking Status", value: "CHECK_STATUS" },
//         { label: "🧑‍💻 Talk to Support", value: "SUPPORT" },
//         { label: "❌ Exit", value: "EXIT" }
//       ]
//     });
//   }

//   // 3️⃣ Option handling
//   if (msg === "CHECK_STATUS") {
//     return res.json({
//       reply: `📌 Booking Status for ${bookingId}: CONFIRMED ✅`,
//       options: [
//         { label: "🔁 Check Again", value: "CHECK_STATUS" },
//         { label: "🧑‍💻 Talk to Support", value: "SUPPORT" },
//         { label: "❌ Exit", value: "EXIT" }
//       ]
//     });
//   }

//   if (msg === "SUPPORT") {
//     return res.json({
//       reply:
//         "🧑‍💻 A support executive will contact you shortly.\n📧 support@metacoins.ai"
//     });
//   }

//   if (msg === "EXIT") {
//     return res.json({
//       reply: "👋 Thank you for contacting MetaCoins AI. Have a great day!"
//     });
//   }

//   // fallback
//   res.json({
//     reply: "Please choose an option from above."
//   });
// };


exports.chatbotReply = async (req, res) => {
  const { message } = req.body;

  // Normalize message
  const msg = message?.trim().toUpperCase();

  /* ===============================
     STEP 0: Initial welcome handled by frontend
  =============================== */

  /* ===============================
     STEP 1: Option selection
  =============================== */
  if (msg === "BOOKING") {
    return res.json({
      reply: "🔐 Please enter your Booking ID (example: CRYPTO-XXXXXX)"
    });
  }

  if (msg === "EMAIL") {
    return res.json({
      reply:
        "📧 Please enter your Email address.\nOur support team will contact you shortly.",
      end: true
    });
  }

  /* ===============================
     STEP 2: Detect Booking ID
  =============================== */
  const match = msg?.match(/CRYPTO-\w+/);
  if (match) {
    const bookingId = match[0];

    return res.json({
      reply: `✅ Booking ID verified: ${bookingId}\n\nWhat would you like to do?`,
      options: [
        { label: "🔍 Check Booking Status", value: "CHECK_STATUS" },
        { label: "🧑‍💻 Talk to Support", value: "SUPPORT" }
      ]
    });
  }

  /* ===============================
     STEP 3: Final actions
  =============================== */
  if (msg === "CHECK_STATUS" || msg === "SUPPORT") {
    return res.json({
      reply:
        "📨 Your request has been sent to our support team.\n⏳ We’ll update you shortly.",
      end: true
    });
  }

  /* ===============================
     FALLBACK
  =============================== */
  return res.json({
    reply: "Please select one of the options above."
  });
};
