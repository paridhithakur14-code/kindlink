// ==========================================
// KINDLINK ORGANISATIONS - LIVE DATA
// ==========================================

const API_URL = window.KINDLINK_API_URL || "http://localhost:5000";
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const locationFilter = document.getElementById("locationFilter");
const organisationGrid = document.getElementById("organisationGrid");
const resultCount = document.getElementById("resultCount");
const emptyState = document.getElementById("emptyState");
const clearFilters = document.getElementById("clearFilters");
let organisations = [];

function escapeHTML(value) {
    return String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}

function initials(name) {
    return String(name || "Organisation")
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map(part => part[0])
        .join("")
        .toUpperCase();
}

function renderOrganisations() {
    const search = (searchInput?.value || "").trim().toLowerCase();
    const category = categoryFilter?.value || "all";
    const location = (locationFilter?.value || "all").toLowerCase();

    const filtered = organisations.filter(org => {
        const name = (org.organisationName || "").toLowerCase();
        const type = (org.organisationType || "").toLowerCase();
        const causes = (org.causes || []).join(" ").toLowerCase();
        const city = (org.location?.city || "").toLowerCase();
        const state = (org.location?.state || "").toLowerCase();
        return name.includes(search) &&
            (category === "all" || type === category || causes.includes(category)) &&
            (location === "all" || city === location || state === location);
    });

    if (resultCount) {
        resultCount.textContent = `Showing ${filtered.length} organisation${filtered.length === 1 ? "" : "s"}`;
    }

    if (!organisationGrid) return;

    if (!filtered.length) {
        organisationGrid.innerHTML = "";
        if (emptyState) emptyState.classList.add("show");
        return;
    }

    if (emptyState) emptyState.classList.remove("show");

    organisationGrid.innerHTML = filtered.map(org => {
        const city = org.location?.city || "";
        const state = org.location?.state || "";
        const locationText = [city, state].filter(Boolean).join(", ") || "Location not provided";
        const tags = (org.causes || []).slice(0, 3).map(cause => `<span>${escapeHTML(cause)}</span>`).join("");
        return `
            <article class="organisation-card" data-name="${escapeHTML(org.organisationName)}" data-category="${escapeHTML(org.organisationType)}" data-location="${escapeHTML(city.toLowerCase())}">
                <div class="org-cover education-cover">
                    <div class="org-logo">${escapeHTML(initials(org.organisationName))}</div>
                    <span class="verified-badge"><i class="fa-solid fa-circle-check"></i> Verified</span>
                </div>
                <div class="org-content">
                    <div class="org-title">
                        <div>
                            <h3>${escapeHTML(org.organisationName)}</h3>
                            <p><i class="fa-solid fa-location-dot"></i> ${escapeHTML(locationText)}</p>
                        </div>
                    </div>
                    <p class="org-description">${escapeHTML(org.description || "No description provided.")}</p>
                    <div class="org-tags">${tags}</div>
                    <div class="org-numbers">
                        <div><strong>Live</strong><span>Status</span></div>
                        <div><strong>${escapeHTML(org.organisationType || "—")}</strong><span>Type</span></div>
                        <div><strong>✓</strong><span>Verified</span></div>
                    </div>
                    <a href="organisation-details.html?id=${encodeURIComponent(org._id)}" class="view-btn">View Organisation <i class="fa-solid fa-arrow-right"></i></a>
                </div>
            </article>`;
    }).join("");
}

async function loadOrganisations() {
    try {
        const response = await fetch(`${API_URL}/api/public/organisations`);
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Unable to load organisations");
        organisations = Array.isArray(data.organisations) ? data.organisations : [];
        renderOrganisations();
    } catch (error) {
        console.error(error);
        if (organisationGrid) organisationGrid.innerHTML = `<div class="loading-state">Unable to load organisations. Please make sure the KindLink server is running.</div>`;
    }
}

[searchInput, categoryFilter, locationFilter].forEach(element => {
    if (element) element.addEventListener("input", renderOrganisations);
    if (element && element.tagName === "SELECT") element.addEventListener("change", renderOrganisations);
});

if (clearFilters) {
    clearFilters.addEventListener("click", () => {
        if (searchInput) searchInput.value = "";
        if (categoryFilter) categoryFilter.value = "all";
        if (locationFilter) locationFilter.value = "all";
        renderOrganisations();
    });
}

loadOrganisations();
setInterval(loadOrganisations, 30000);
