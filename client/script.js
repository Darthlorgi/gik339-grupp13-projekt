
// Adress till vårt API
const API_URL = "http://localhost:3000/aliens";


// Hämta HTML-element
const alienForm = document.querySelector("#alienForm");
const alienList = document.querySelector("#alienList");

const formTitle = document.querySelector("#formTitle");
const submitButton = document.querySelector("#submitButton");
const cancelButton = document.querySelector("#cancelButton");

const nameInput = document.querySelector("#name");
const originInput = document.querySelector("#origin");
const locationInput = document.querySelector("#location");
const threatInput = document.querySelector("#threatLevel");
const statusInput = document.querySelector("#status");
const descriptionInput = document.querySelector("#description");


// Håller reda på vilken alien som redigeras
let editingId = null;


// Hotnivåer
const threatNames = {
    1: "Low",
    2: "Medium",
    3: "High",
    4: "Critical"
};


// Gemensam funktion för API-anrop
async function apiRequest(url, options = {}) {

    const response = await fetch(url, options);

    if (!response.ok) {

        const error = await response.json().catch(() => ({}));

        throw new Error(
            error.message || `Request failed (${response.status})`
        );
    }

    // DELETE returnerar 204 utan innehåll
    if (response.status === 204) {
        return null;
    }

    return await response.json();
}


// READ - Hämta alla aliens
async function getAliens() {

    const aliens = await apiRequest(API_URL);

    renderAliens(aliens);
    updateStatistics(aliens);
}


// Skapa ett textelement
function createTextElement(tag, text, className = "") {

    const element = document.createElement(tag);

    element.textContent = text;
    element.className = className;

    return element;
}


// Skapa listan dynamiskt
function renderAliens(aliens) {

    alienList.innerHTML = "";

    if (aliens.length === 0) {

        alienList.appendChild(
            createTextElement(
                "p",
                "No extraterrestrial activity detected.",
                "text-secondary"
            )
        );

        return;
    }

    aliens.forEach(alien => {

        const column = document.createElement("div");
        column.className = "col-12 col-md-6";

        const card = document.createElement("article");

        card.className =
            `card alien-card threat-${alien.threatLevel} h-100`;

        const cardBody = document.createElement("div");
        cardBody.className = "card-body d-flex flex-column";

        const title = createTextElement(
            "h3",
            alien.name,
            "h5 card-title"
        );

        const origin = createTextElement(
            "p",
            `Origin: ${alien.origin}`
        );

        const location = createTextElement(
            "p",
            `Location: ${alien.location}`
        );

        const status = createTextElement(
            "p",
            `Status: ${alien.status}`
        );

        const threat = createTextElement(
            "p",
            `Threat: ${threatNames[alien.threatLevel]}`,
            "threat-label"
        );

        const description = createTextElement(
            "p",
            alien.description,
            "text-secondary"
        );


        // Hotmätare
        const progress = document.createElement("div");

        progress.className = "progress mb-3";
        progress.setAttribute("role", "progressbar");
        progress.setAttribute("aria-label", "Threat level");
        progress.setAttribute("aria-valuenow", alien.threatLevel);
        progress.setAttribute("aria-valuemin", "0");
        progress.setAttribute("aria-valuemax", "4");

        const progressBar = document.createElement("div");

        progressBar.className = "progress-bar";
        progressBar.style.width =
            `${alien.threatLevel * 25}%`;

        progress.appendChild(progressBar);


        // Edit-knapp
        const editButton = createTextElement(
            "button",
            "Edit",
            "btn btn-outline-info btn-sm"
        );

        editButton.type = "button";

        editButton.addEventListener("click", () => {
            editAlien(alien.id);
        });


        // Delete-knapp
        const deleteButton = createTextElement(
            "button",
            "Remove",
            "btn btn-outline-danger btn-sm"
        );

        deleteButton.type = "button";

        deleteButton.addEventListener("click", () => {
            deleteAlien(alien.id);
        });


        // Container för knapparna
        const buttons = document.createElement("div");

        buttons.className = "d-flex gap-2 mt-auto";

        buttons.append(editButton, deleteButton);


        // Lägg in allt i kortet
        cardBody.append(
            title,
            origin,
            location,
            status,
            threat,
            progress,
            description,
            buttons
        );

        card.appendChild(cardBody);
        column.appendChild(card);
        alienList.appendChild(column);
    });
}


// CREATE och UPDATE
alienForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const alien = {
        name: nameInput.value.trim(),
        origin: originInput.value.trim(),
        location: locationInput.value.trim(),
        threatLevel: Number(threatInput.value),
        status: statusInput.value,
        description: descriptionInput.value.trim()
    };

    let method = "POST";
    let url = API_URL;

    // Om vi redigerar en befintlig alien
    if (editingId !== null) {

        method = "PUT";
        url = `${API_URL}/${editingId}`;
    }

    submitButton.disabled = true;

    try {

        await apiRequest(url, {

            method: method,

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(alien)
        });

        if (editingId === null) {
            showMessage("New extraterrestrial species registered.");
        } else {
            showMessage("Classified intelligence updated.");
        }

        resetForm();

        await refreshAliens();

    } catch (error) {

        showMessage(error.message, true);

    } finally {

        submitButton.disabled = false;
    }
});


// Fyll formuläret vid redigering
async function editAlien(id) {

    try {

        const alien = await apiRequest(`${API_URL}/${id}`);

        editingId = alien.id;

        nameInput.value = alien.name;
        originInput.value = alien.origin;
        locationInput.value = alien.location;
        threatInput.value = alien.threatLevel;
        statusInput.value = alien.status;
        descriptionInput.value = alien.description;

        formTitle.textContent = "Update classified record";

        submitButton.textContent = "Save changes";

        cancelButton.classList.remove("d-none");

        nameInput.focus();

    } catch (error) {

        showMessage(error.message, true);
    }
}


// DELETE - Ta bort en alien
async function deleteAlien(id) {

    const confirmed = confirm(
        "Remove this species from the Earth registry?"
    );

    if (!confirmed) {
        return;
    }

    try {

        await apiRequest(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        if (editingId === id) {
            resetForm();
        }

        showMessage("Species removed from Earth registry.");

        await refreshAliens();

    } catch (error) {

        showMessage(error.message, true);
    }
}


// Återställ formuläret
function resetForm() {

    alienForm.reset();

    editingId = null;

    formTitle.textContent = "Register new species";

    submitButton.textContent = "Register species";

    cancelButton.classList.add("d-none");
}


// Avbryt redigering
cancelButton.addEventListener("click", resetForm);


// Visa meddelande
function showMessage(message, isError = false) {

    const toastElement = document.querySelector("#messageToast");

    const toastMessage = document.querySelector("#toastMessage");

    toastMessage.textContent = message;

    toastElement.classList.remove(
        "text-bg-success",
        "text-bg-danger"
    );

    if (isError) {

        toastElement.classList.add("text-bg-danger");

    } else {

        toastElement.classList.add("text-bg-success");
    }

    const toast = bootstrap.Toast.getOrCreateInstance(
        toastElement,
        { delay: 5000 }
    );

    toast.show();
}


// Uppdatera statistik
function updateStatistics(aliens) {

    document.querySelector("#totalAliens").textContent =
        aliens.length;

    document.querySelector("#atLarge").textContent =
        aliens.filter(alien =>
            alien.status === "At large"
        ).length;

    document.querySelector("#criticalThreats").textContent =
        aliens.filter(alien =>
            alien.threatLevel === 4
        ).length;
}


// Hämta aktuell lista och hantera eventuella fel
async function refreshAliens() {

    try {

        await getAliens();

    } catch (error) {

        showMessage(
            `Could not refresh species records: ${error.message}`,
            true
        );
    }
}


// Hämta alla aliens när sidan laddas
refreshAliens();
