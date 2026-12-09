const STORAGE_KEY = "smartNotes_exam_v1";
const DEFAULT_FOLDERS = ["Personal", "College", "Work"];

let notes = [];
let folders = [...DEFAULT_FOLDERS];
let currentView = "all";
let currentFolder = "";
let editingId = null;

const $ = (id) => document.getElementById(id);
const notesGrid = $("notesGrid");
const modal = $("noteModal");

function loadData() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && Array.isArray(saved.notes)) {
      notes = saved.notes;
      folders = Array.isArray(saved.folders) && saved.folders.length ? saved.folders : [...DEFAULT_FOLDERS];
    } else {
      notes = [];
    }
  } catch (error) {
    notes = [];
  }
}
function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ notes, folders }));
  updateCounts();
}
function updateCounts() {
  $("allCount").textContent = notes.length;
  $("pinnedCount").textContent = notes.filter(n => n.pinned).length;
}
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
}
function formatDate(value) {
  return new Date(value).toLocaleDateString(undefined, { day:"numeric", month:"short", year:"numeric" });
}
function renderFolders() {
  $("folderList").innerHTML = folders.map(folder => `
    <button class="folder-item ${currentView === "folder" && currentFolder === folder ? "active" : ""}" data-folder="${escapeHTML(folder)}">▱ ${escapeHTML(folder)}</button>
  `).join("");
  $("noteFolder").innerHTML = folders.map(folder => `<option value="${escapeHTML(folder)}">${escapeHTML(folder)}</option>`).join("");
}
function getVisibleNotes() {
  let list = [...notes];
  if (currentView === "pinned") list = list.filter(n => n.pinned);
  if (currentView === "folder") list = list.filter(n => n.folder === currentFolder);
  const query = $("searchInput").value.trim().toLowerCase();
  if (query) list = list.filter(n => n.title.toLowerCase().includes(query) || n.content.toLowerCase().includes(query) || n.tags.join(" ").toLowerCase().includes(query));
  const sort = $("sortSelect").value;
  if (sort === "title") list.sort((a,b) => a.title.localeCompare(b.title));
  else if (sort === "created") list.sort((a,b) => b.createdAt - a.createdAt);
  else list.sort((a,b) => b.updatedAt - a.updatedAt);
  return list;
}
function render() {
  updateCounts();
  renderFolders();
  const visible = getVisibleNotes();
  $("pageTitle").textContent = currentView === "pinned" ? "Pinned notes" : currentView === "folder" ? currentFolder : "All notes";
  $("notesSubtitle").textContent = `${visible.length} ${visible.length === 1 ? "note" : "notes"} · Your thoughts, neatly organized.`;
  notesGrid.innerHTML = visible.map(note => `
    <article class="note-card" data-open="${note.id}">
      <div class="note-card-top"><span class="folder-pill">${escapeHTML(note.folder)}</span>${note.pinned ? '<span class="pin-mark" title="Pinned">★</span>' : ''}</div>
      <h3>${escapeHTML(note.title || "Untitled note")}</h3>
      <p class="note-preview">${escapeHTML(note.content || "No additional text.")}</p>
      ${note.tags.length ? `<div class="tags-row">${note.tags.map(tag => `<span class="tag">#${escapeHTML(tag)}</span>`).join("")}</div>` : ""}
      <div class="note-card-bottom"><span class="note-date">Updated ${formatDate(note.updatedAt)}</span><div class="card-actions"><button data-pin="${note.id}" title="Pin or unpin">${note.pinned ? "Unpin" : "Pin"}</button><button data-edit="${note.id}">Edit</button><button data-delete="${note.id}">Delete</button></div></div>
    </article>`).join("");
  const empty = visible.length === 0;
  $("emptyState").hidden = !empty;
  notesGrid.hidden = empty;
  $("emptyTitle").textContent = $("searchInput").value.trim() ? "No matching notes" : currentView === "pinned" ? "No pinned notes" : "Nothing here yet";
  $("emptyText").textContent = $("searchInput").value.trim() ? "Try a different search word." : "Create your first note and it will appear here.";
}
function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2200);
}
function openModal(note = null) {
  editingId = note ? note.id : null;
  $("modalTitle").textContent = note ? "Edit note" : "Create a note";
  $("noteTitle").value = note ? note.title : "";
  $("noteContent").value = note ? note.content : "";
  $("noteTags").value = note ? note.tags.join(", ") : "";
  $("noteFolder").value = note ? note.folder : (folders.includes("Personal") ? "Personal" : folders[0]);
  $("saveNoteBtn").textContent = note ? "Update note" : "Save note";
  modal.hidden = false;
  $("noteTitle").focus();
}
function closeModal() { modal.hidden = true; editingId = null; }
function saveNote() {
  const title = $("noteTitle").value.trim();
  const content = $("noteContent").value.trim();
  if (!title && !content) { showToast("Please enter a title or some note text."); return; }
  const now = Date.now();
  const tags = $("noteTags").value.split(",").map(t => t.trim().replace(/^#/, "")).filter(Boolean);
  if (editingId) {
    const note = notes.find(n => n.id === editingId);
    if (!note) return;
    Object.assign(note, { title: title || "Untitled note", content, folder: $("noteFolder").value, tags, updatedAt: now });
    showToast("Note updated successfully.");
  } else {
    notes.unshift({ id: (crypto.randomUUID ? crypto.randomUUID() : String(now + Math.random())), title: title || "Untitled note", content, folder: $("noteFolder").value, tags, pinned: false, createdAt: now, updatedAt: now });
    showToast("Note saved successfully.");
  }
  saveData(); closeModal(); render();
}
function deleteNote(id) {
  const note = notes.find(n => n.id === id);
  if (!note) return;
  if (!confirm(`Delete "${note.title}"? This cannot be undone.`)) return;
  notes = notes.filter(n => n.id !== id);
  saveData(); render(); showToast("Note deleted.");
}
function togglePin(id) {
  const note = notes.find(n => n.id === id);
  if (!note) return;
  note.pinned = !note.pinned;
  note.updatedAt = Date.now();
  saveData(); render(); showToast(note.pinned ? "Note pinned." : "Note unpinned.");
}
function addFolder() {
  const name = prompt("Enter a folder name:");
  if (!name) return;
  const clean = name.trim();
  if (!clean) return;
  if (folders.some(f => f.toLowerCase() === clean.toLowerCase())) { showToast("That folder already exists."); return; }
  folders.push(clean); saveData(); render(); showToast("Folder created.");
}

$("newNoteBtn").addEventListener("click", () => openModal());
$("mobileNewBtn").addEventListener("click", () => openModal());
$("emptyCreateBtn").addEventListener("click", () => openModal());
$("addFolderBtn").addEventListener("click", addFolder);
$("saveNoteBtn").addEventListener("click", saveNote);
$("closeModalBtn").addEventListener("click", closeModal);
$("cancelBtn").addEventListener("click", closeModal);
$("searchInput").addEventListener("input", render);
$("sortSelect").addEventListener("change", render);
document.querySelectorAll(".nav-item").forEach(button => button.addEventListener("click", () => {
  currentView = button.dataset.view; currentFolder = "";
  document.querySelectorAll(".nav-item").forEach(b => b.classList.toggle("active", b === button));
  render();
}));
$("folderList").addEventListener("click", event => {
  const button = event.target.closest("[data-folder]");
  if (!button) return;
  currentView = "folder"; currentFolder = button.dataset.folder;
  document.querySelectorAll(".nav-item").forEach(b => b.classList.remove("active"));
  render();
});
notesGrid.addEventListener("click", event => {
  const pin = event.target.closest("[data-pin]");
  const edit = event.target.closest("[data-edit]");
  const del = event.target.closest("[data-delete]");
  if (pin) { event.stopPropagation(); togglePin(pin.dataset.pin); return; }
  if (edit) { event.stopPropagation(); const note = notes.find(n => n.id === edit.dataset.edit); if (note) openModal(note); return; }
  if (del) { event.stopPropagation(); deleteNote(del.dataset.delete); return; }
  const card = event.target.closest("[data-open]");
  if (card) { const note = notes.find(n => n.id === card.dataset.open); if (note) openModal(note); }
});
modal.addEventListener("click", event => { if (event.target === modal) closeModal(); });
document.addEventListener("keydown", event => { if (event.key === "Escape" && !modal.hidden) closeModal(); if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "n") { event.preventDefault(); openModal(); } });
loadData();
render();
