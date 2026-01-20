document.addEventListener("DOMContentLoaded", () => {

 const API = "http://localhost:5001/api/chat/chat";

  const fab = document.getElementById("chat-fab");
  const panel = document.getElementById("chat-panel");
  const closeBtn = document.getElementById("chat-close");

  const chatBody = document.getElementById("chat-body");
  const inputBox = document.getElementById("chat-input");
  const sendBtn = document.getElementById("chat-send");

  // Safety check
  if (!fab || !panel || !chatBody || !inputBox || !sendBtn) {
    console.warn("Chatbot not initialized on this page");
    return;
  }

  let bookingId = null;
  let chatEnded = false;
  let mode = null; // "BOOKING" | "EMAIL"

  /* ================= OPEN / CLOSE ================= */
  fab.onclick = () => {
    panel.style.display = "flex";
    inputBox.focus();

    if (chatBody.children.length === 0) {
      botMessage(`
        <strong>Welcome to MetaLife AI 🤖✨</strong><br><br>
        To assist you quickly, choose an option:<br><br>
        1️⃣ Booking ID<br>
        2️⃣ Email (if you don't have a booking)
      `);

      showOptions([
        { label: "Booking ID", value: "BOOKING" },
        { label: "Email", value: "EMAIL" }
      ]);
    }
  };

  closeBtn.onclick = () => {
    panel.style.display = "none";
  };

  sendBtn.onclick = () => sendMessage();
  inputBox.addEventListener("keypress", e => {
    if (e.key === "Enter") sendMessage();
  });

  /* ================= UI HELPERS ================= */
  function addMessage(text, sender) {
    const msg = document.createElement("div");
    msg.className = `chat-msg ${sender}`;
    msg.innerHTML = text;
    chatBody.appendChild(msg);
    chatBody.scrollTop = chatBody.scrollHeight;
  }

  function botMessage(text) {
    addMessage(text, "bot");
  }

  function userMessage(text) {
    addMessage(text, "user");
  }

  function clearOptions() {
    document.querySelectorAll(".chat-options").forEach(el => el.remove());
  }

  function showOptions(options) {
    clearOptions();

    const wrap = document.createElement("div");
    wrap.className = "chat-options";

    options.forEach(opt => {
      const btn = document.createElement("button");
      btn.className = "chat-option";
      btn.textContent = opt.label;

      btn.onclick = () => {
        userMessage(opt.label);

        // ✅ SET MODE CORRECTLY
        if (opt.value === "BOOKING" || opt.value === "EMAIL") {
          mode = opt.value;
          bookingId = null;
        }

        sendMessage(opt.value, true);
      };

      wrap.appendChild(btn);
    });

    chatBody.appendChild(wrap);
    chatBody.scrollTop = chatBody.scrollHeight;
  }

  /* ================= SEND MESSAGE ================= */
  async function sendMessage(customText = null, isOption = false) {
    if (chatEnded) return;

    const text = customText || inputBox.value.trim();
    if (!text) return;

    if (!isOption) {
      userMessage(text);
    }

    inputBox.value = "";

    // ✅ Capture booking ID ONLY in booking mode
    if (mode === "BOOKING" && !bookingId) {
      const match = text.match(/CRYPTO-\w+/i);
      if (match) {
        bookingId = match[0].toUpperCase();
      }
    }

    try {
      const payload = { message: text };

      // ✅ Send bookingId ONLY if it exists
      if (bookingId) {
        payload.bookingId = bookingId;
      }

      const res = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      botMessage(data.reply);

      if (data.options) {
        showOptions(data.options);
      }

      if (data.end) {
        chatEnded = true;
        clearOptions();
        inputBox.disabled = true;
        sendBtn.disabled = true;
        inputBox.placeholder = "Support will reply here…";
      }

    } catch (err) {
      botMessage("⚠️ Unable to connect to support. Please try again later.");
    }
  }

});
