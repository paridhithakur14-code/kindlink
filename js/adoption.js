const API_BASE = `${window.KINDLINK_API_URL || ""}/api/adoption`;
const animalSearch = document.getElementById("animalSearch");
const locationFilter = document.getElementById("locationFilter");
const animalFilters = document.querySelectorAll(".animal-filter");
const animalGrid = document.getElementById("animalGrid");
const animalCount = document.getElementById("animalCount");
const animalNoResults = document.getElementById("animalNoResults");
const animalModal = document.getElementById("animalModal");
const modalAnimalIcon = document.getElementById("modalAnimalIcon");
const modalAnimalName = document.getElementById("modalAnimalName");
const modalAnimalText = document.getElementById("modalAnimalText");
const modalBreed = document.getElementById("modalBreed");
const modalAge = document.getElementById("modalAge");
const modalGender = document.getElementById("modalGender");
const modalLocation = document.getElementById("modalLocation");
const applicationForm = document.getElementById("adoptionApplicationForm");
const applicationMessage = document.getElementById("adoptionFormMessage");
let selectedAnimalType = "all", animals = [], selectedAnimal = null;
const token = localStorage.getItem("kindlinkToken");
const accountType = localStorage.getItem("kindlinkAccountType");
const iconFor = type => type === "dog" ? "🐕" : type === "cat" ? "🐈" : "🐾";
const labelFor = type => type === "dog" ? "Dog" : type === "cat" ? "Cat" : "Other";
const safe = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

async function loadStats() {
  try { const r = await fetch(`${API_BASE}/stats`); const d = await r.json(); if (!r.ok || !d.success) throw Error(d.message);
    document.getElementById("animalsAvailableStat").textContent = d.stats.available;
    document.getElementById("animalsAdoptedStat").textContent = d.stats.adopted;
    document.getElementById("partnerSheltersStat").textContent = d.stats.shelters;
    document.getElementById("animalsRescuedStat").textContent = d.stats.available + d.stats.adopted;
  } catch (e) { console.error("Adoption stats:", e); }
}
async function loadAnimals() {
  const params = new URLSearchParams();
  if (selectedAnimalType !== "all") params.set("type", selectedAnimalType);
  if (locationFilter?.value && locationFilter.value !== "all") params.set("location", locationFilter.value);
  if (animalSearch?.value.trim()) params.set("search", animalSearch.value.trim());
  animalGrid.innerHTML = `<div class="animal-loading">Loading available animals...</div>`;
  animalNoResults.classList.remove("show");
  try { const r = await fetch(`${API_BASE}?${params}`); const d = await r.json(); if (!r.ok || !d.success) throw Error(d.message);
    animals = d.animals || []; renderAnimals();
  } catch (e) { console.error(e); animals = []; animalGrid.innerHTML = `<div class="animal-loading">Unable to load adoption listings. Please check the server connection.</div>`; animalCount.textContent = "0 animals"; }
}
function renderAnimals() {
  animalCount.textContent = `${animals.length} animal${animals.length === 1 ? "" : "s"}`;
  if (!animals.length) { animalGrid.innerHTML = ""; animalNoResults.classList.add("show"); return; }
  animalNoResults.classList.remove("show");
  animalGrid.innerHTML = animals.map(a => {
    const icon = iconFor(a.type), bg = a.type === "dog" ? "dog-bg" : a.type === "cat" ? "cat-bg" : "other-bg";
    const image = a.image ? `<img src="${safe(a.image)}" alt="${safe(a.name)}" loading="lazy">` : `<span class="animal-picture">${icon}</span>`;
    return `<article class="animal-card"><div class="animal-image ${bg}"><span class="animal-type">${icon} ${labelFor(a.type)}</span>${image}<span class="ready-badge">Available for adoption</span></div><div class="animal-content"><h3>${safe(a.name)}</h3><p class="animal-description">${safe(a.description)}</p><div class="animal-details"><span>🐾 ${safe(a.breed)}</span><span>${safe(a.gender)}</span><span>🎂 ${safe(a.age)}</span><span>📍 ${safe(a.location)}</span></div><button class="adopt-button" type="button" data-animal-id="${safe(a._id)}">Meet ${safe(a.name)} →</button></div></article>`;
  }).join("");
  animalGrid.querySelectorAll("[data-animal-id]").forEach(b => b.addEventListener("click", () => openAnimal(b.dataset.animalId)));
}
function openAnimal(id) {
  const a = animals.find(x => x._id === id); if (!a) return; selectedAnimal = a;
  modalAnimalIcon.textContent = iconFor(a.type); modalAnimalName.textContent = a.name; modalAnimalText.textContent = a.description;
  modalBreed.textContent = a.breed; modalAge.textContent = a.age; modalGender.textContent = a.gender; modalLocation.textContent = a.location;
  applicationForm.hidden = true; applicationMessage.textContent = ""; animalModal.classList.add("show"); document.body.style.overflow = "hidden";
}
function closeAnimal() { animalModal.classList.remove("show"); document.body.style.overflow = ""; }
function applyForAdoption() {
  if (!token || accountType !== "user") { const back = encodeURIComponent("adoption.html"); window.location.href = `login.html?redirect=${back}`; return; }
  applicationForm.hidden = false; applicationForm.scrollIntoView({behavior:"smooth",block:"nearest"});
}
applicationForm?.addEventListener("submit", async e => {
  e.preventDefault(); if (!selectedAnimal) return;
  const submit = applicationForm.querySelector('button[type="submit"]'); submit.disabled = true; applicationMessage.textContent = "Submitting your application...";
  const payload = Object.fromEntries(new FormData(applicationForm).entries()); payload.animalId = selectedAnimal._id;
  try { const r = await fetch(`${API_BASE}/apply`, {method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${token}`},body:JSON.stringify(payload)}); const d = await r.json(); if (!r.ok || !d.success) throw Error(d.message || "Could not submit application");
    applicationMessage.textContent = "Your application has been submitted successfully."; applicationForm.reset(); setTimeout(() => { closeAnimal(); loadAnimals(); loadStats(); }, 1200);
  } catch (err) { applicationMessage.textContent = err.message; } finally { submit.disabled = false; }
});
animalFilters.forEach(b => b.addEventListener("click", () => { animalFilters.forEach(x => x.classList.remove("active")); b.classList.add("active"); selectedAnimalType = b.dataset.type; loadAnimals(); }));
animalSearch?.addEventListener("input", loadAnimals); locationFilter?.addEventListener("change", loadAnimals);
animalModal?.addEventListener("click", e => { if (e.target === animalModal) closeAnimal(); });
document.addEventListener("keydown", e => { if (e.key === "Escape") closeAnimal(); });
loadAnimals(); loadStats(); setInterval(() => { loadAnimals(); loadStats(); }, 30000);
