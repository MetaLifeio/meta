function getAdminToken() {
  const token = localStorage.getItem("adminToken");
  if (!token) {
    window.location.href = "/admin-login.html";
    return null;
  }
  return token;
}

const convoList = document.getElementById("conversationList");
const chatBox = () => document.querySelector(".chat");

async function loadConversations() {
  try {
    const token = getAdminToken();
    if (!token) return;

    const res = await fetch("http://localhost:5001/api/support", {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    if (!res.ok) {
      throw new Error("Failed to fetch conversations");
    }

    const data = await res.json();
    convoList.innerHTML = "";

    if (!data || data.length === 0) {
      convoList.innerHTML = `
        <div class="empty">No support conversations yet</div>
      `;
      return;
    }

    data.forEach(convo => {
      const div = document.createElement("div");
      div.className = "conversation-item";
      div.innerHTML = `
        <strong>${convo.bookingId}</strong><br/>
        <small>Status: ${convo.status || "open"}</small>
      `;

      div.onclick = () => openConversation(convo);
      convoList.appendChild(div);
    });

  } catch (err) {
    console.error("Load error:", err);
    convoList.innerHTML = `
      <div class="empty">Failed to load conversations</div>
    `;
  }
}

function openConversation(convo) {
  chatBox().innerHTML = `
    <h3>Booking ID: ${convo.bookingId}</h3>

    <div class="messages">
      ${
        convo.messages.length === 0
          ? `<p class="empty">No messages yet</p>`
          : convo.messages.map(m => `
              <div class="msg ${m.sender}">
                <b>${m.sender === "admin" ? "Admin" : "User"}:</b>
                ${m.text}
              </div>
            `).join("")
      }
    </div>

    <div class="reply">
      <input id="replyText" placeholder="Type reply..." />
      <button onclick="sendReply('${convo.bookingId}')">Send</button>
    </div>
  `;
}

async function sendReply(bookingId) {
  const input = document.getElementById("replyText");
  const text = input.value.trim();

  if (!text) return;

  try {
    const token = getAdminToken();
    if (!token) return;

    const res = await fetch("http://localhost:5001/api/support/reply", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ bookingId, text })
    });

    if (!res.ok) {
      throw new Error("Reply failed");
    }

    input.value = "";
    loadConversations();

  } catch (err) {
    console.error("Reply error:", err);
    alert("Failed to send reply");
  }
}

loadConversations();
