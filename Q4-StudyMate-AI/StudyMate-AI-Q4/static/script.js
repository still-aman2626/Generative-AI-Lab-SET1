const form = document.getElementById("chatForm");
const input = document.getElementById("userInput");
const messages = document.getElementById("messages");
const welcome = document.getElementById("welcome");
const sendBtn = document.getElementById("sendBtn");
let history = [];

function addMessage(role, text) {
  const row = document.createElement("div");
  row.className = `message ${role}`;
  const avatar = document.createElement("div");
  avatar.className = "avatar";
  avatar.textContent = role === "user" ? "You" : "✦";
  const bubble = document.createElement("div");
  bubble.className = "bubble";
  bubble.textContent = text;
  row.append(avatar, bubble);
  messages.appendChild(row);
  row.scrollIntoView({behavior:"smooth", block:"end"});
}
async function sendMessage(message) {
  if (!message.trim() || sendBtn.disabled) return;
  welcome.style.display = "none";
  addMessage("user", message);
  const oldHistory = [...history];
  history.push({role:"user", text:message});
  input.value = "";
  sendBtn.disabled = true;
  sendBtn.textContent = "Thinking...";
  const typing = document.createElement("div");
  typing.className = "typing";
  typing.textContent = "StudyMate is preparing an answer...";
  messages.appendChild(typing);
  try {
    const response = await fetch("/chat", {
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({message, history:oldHistory})
    });
    const data = await response.json();
    typing.remove();
    if (!response.ok) throw new Error(data.error || "Something went wrong.");
    addMessage("assistant", data.answer);
    history.push({role:"assistant", text:data.answer});
  } catch (error) {
    typing.remove();
    addMessage("assistant", "Sorry, I couldn't get a response. " + error.message);
    history = oldHistory;
  } finally {
    sendBtn.disabled = false;
    sendBtn.textContent = "Send ↑";
    input.focus();
  }
}
form.addEventListener("submit", event => {
  event.preventDefault();
  sendMessage(input.value);
});
document.querySelectorAll(".suggestion").forEach(button => {
  button.addEventListener("click", () => sendMessage(button.dataset.prompt));
});
document.getElementById("newChat").addEventListener("click", () => {
  history = [];
  messages.innerHTML = "";
  welcome.style.display = "";
  input.value = "";
  input.focus();
});
input.addEventListener("keydown", event => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    form.requestSubmit();
  }
});
