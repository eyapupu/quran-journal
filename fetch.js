// ---------------- SURAH SEARCH ----------------
async function searchSurah() {
  const dropdown = document.getElementById("searchInput");
  const searchInput = document.getElementById("searchInput").value.trim().toLowerCase();
  const resultDiv = document.getElementById("result");
  resultDiv.innerHTML = "Searching...";

  if (!searchInput) {
    resultDiv.innerHTML = "Please enter a surah name!";
    return;
  }

  try {
    const res = await fetch("https://api.alquran.cloud/v1/surah");
    const data = await res.json();

    const matches = data.data.filter(surah =>
      surah.englishName.toLowerCase().includes(searchInput) ||
      surah.englishNameTranslation.toLowerCase().includes(searchInput)
    );

    if (matches.length === 0) {
      resultDiv.innerHTML = "No Surah found.";
      return;
    }

    let output = "<h3>Matching Surahs:</h3>";
    matches.forEach(surah => {
      output += `
        <div class="surah-card">
          <b>${surah.englishName}</b> (${surah.englishNameTranslation})<br>
          Surah No: ${surah.number}<br>
          Ayahs: ${surah.numberOfAyahs}<br>
          Type: ${surah.revelationType}<br>
          <button onclick="openJournal('${surah.englishName}')">Add Reflection</button>
        </div>
      `;
    });

    resultDiv.innerHTML = output;
  } catch (error) {
    console.error("Error fetching data:", error);
    resultDiv.innerHTML = "Failed to load surah information.";
  }
}

// ---------------- VIEW ALL SURAHS ----------------
async function viewAllSurahs() {
  const resultDiv = document.getElementById("result");
  resultDiv.innerHTML = "Loading full Surah list...";

  try {
    const res = await fetch("https://api.alquran.cloud/v1/surah");
    const data = await res.json();

    let output = "<h3>All Surahs in the Quran:</h3>";
    data.data.forEach(surah => {
      output += `
        <div class="surah-card">
          <b>${surah.englishName}</b> (${surah.englishNameTranslation})<br>
          Surah No: ${surah.number}<br>
          Ayahs: ${surah.numberOfAyahs}<br>
          Type: ${surah.revelationType}<br>
          <button onclick="openJournal('${surah.englishName}')">Add Reflection</button>
        </div>
      `;
    });

    resultDiv.innerHTML = output;
  } catch (error) {
    console.error("Error loading surah list:", error);
    resultDiv.innerHTML = "Failed to load full Surah list.";
  }
}

// ---------------- NAVIGATION ----------------
function openJournal(name) {
  localStorage.setItem("selectedSurah", name);
  window.location.href = "journal.html";
}

function goBack() {
  window.location.href = "index.html";
}

// ---------------- CRUD NOTES ----------------
function loadNotes() {
  const notesList = document.getElementById("notesList");
  if (!notesList) return;

  const notes = JSON.parse(localStorage.getItem("notes") || "[]");
  notesList.innerHTML = "";

  notes.forEach((note, index) => {
    const div = document.createElement("div");
    div.classList.add("note-card");
    div.innerHTML = `
      <h3>${note.surah}</h3>
      <p>${note.text}</p>
      <button onclick="editNote(${index})">Edit</button>
      <button onclick="deleteNote(${index})">Delete</button>
    `;
    notesList.appendChild(div);
  });
}

function saveNote() {
  const surah = document.getElementById("surahName").value.trim();
  const text = document.getElementById("noteText").value.trim();

  if (!surah || !text) {
    alert("Please fill out both fields!");
    return;
  }

  const notes = JSON.parse(localStorage.getItem("notes") || "[]");
  notes.push({ surah, text });
  localStorage.setItem("notes", JSON.stringify(notes, null, 2));

  alert("Note saved!");
  document.getElementById("noteText").value = "";
  loadNotes();
}

function deleteNote(index) {
  if (!confirm("Are you sure you want to delete this note?")) {
    return;
  }

  let notes = JSON.parse(localStorage.getItem("notes") || "[]");
  notes.splice(index, 1);
  localStorage.setItem("notes", JSON.stringify(notes, null, 2));
  loadNotes();
  showAlert("Note deleted successfully!", "delete");
}

function showAlert(message, type = "save") {
  const alertBox = document.getElementById("alertBox");
  if (!alertBox)
    return;

  alertBox.textContent = message;

  // Set color depending on action
  if (type === "save") {
    alertBox.style.backgroundColor = "#4CAF50"; // green
  } else if (type === "delete") {
    alertBox.style.backgroundColor = "#f44336"; // red
  }

  alertBox.style.display = "block";
  alertBox.style.opacity = "1";

  // Hide smoothly after 2 seconds
  setTimeout(() => {
    alertBox.style.opacity = "0";
    setTimeout(() => {
      alertBox.style.display = "none";
    }, 400);
  }, 2000);
}

function editNote(index) {
  const notes = JSON.parse(localStorage.getItem("notes") || "[]");
  console.log("Editing note at index:", index, notes[index]);
  const note = notes[index];
  if (!note) return;

  const newText = prompt("Edit your reflection:", note.text);
  if (newText !== null && newText.trim() !== "") {
    notes[index].text = newText.trim();
    localStorage.setItem("notes", JSON.stringify(notes, null, 2));
    loadNotes();
  }
}

// ---------------- POPULATE SURAH DROPDOWN ----------------
async function loadSurahDropdown() {
  const dropdown = document.getElementById("searchInput");
  if (!dropdown) return;

  try {
    const res = await fetch("https://api.alquran.cloud/v1/surah");
    const data = await res.json();

    data.data.forEach(surah => {
      const option = document.createElement("option");
      option.value = surah.englishName.toLowerCase();
      option.textContent = `${surah.number}. ${surah.englishName} (${surah.englishNameTranslation})`;
      dropdown.appendChild(option);
    });
  } catch (error) {
    console.error("Error loading Surah dropdown:", error);
  }
}

// ---------------- PAGE LOAD ----------------
document.addEventListener("DOMContentLoaded", () => {
  loadSurahDropdown();
  if (document.getElementById("notesList")) {
    const selected = localStorage.getItem("selectedSurah");
    if (selected) document.getElementById("surahName").value = selected;
    loadNotes();
  }
});
