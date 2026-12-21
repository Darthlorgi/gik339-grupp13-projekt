const url = "http://localhost:3000/aliens";

const form = document.getElementById("alienForm");

const alienList = document.getElementById("alienList");

window.addEventListener("load", fetchData);
form.addEventListener("submit", handleSubmit);

// hämtar alla aliens och visar dem
function fetchData() {
  fetch(url)
    .then((result) => result.json())
    .then((aliens) => {
      alienList.innerHTML = "";

      aliens.forEach((alien) => {
        // färgen/hotnivå
        let color = "success";
        if (alien.threatLevel == 2) {
          color = "info";
        } else if (alien.threatLevel == 3) {
          color = "warning";
        } else if (alien.threatLevel == 4) {
          color = "danger";
        }

        alienList.innerHTML += `
          <div class="col-sm-6 mb-3">
            <div class="card border-${color} border-2">
              <div class="card-body">
                <h5>${alien.name}</h5>
                <span class="badge text-bg-${color}">Threat level ${alien.threatLevel}</span>
                <p class="mt-2">Origin: ${alien.origin}<br>Status: ${alien.status}</p>
                <button class="btn btn-sm btn-secondary" onclick="setCurrentAlien(${alien.id})">Edit</button>
                <button class="btn btn-sm btn-danger" onclick="deleteAlien(${alien.id})">Delete</button>
              </div>
            </div>
          </div>`;
      });

      if (aliens.length == 0) {
        alienList.innerHTML = "<p>No extraterrestrial activity detected.</p>";
      }
    });
}

// fyller formuläret med en alien som ska ändras
function setCurrentAlien(id) {
  fetch(url + "/" + id)
    .then((result) => result.json())
    .then((alien) => {
      document.getElementById("id").value = alien.id;
      document.getElementById("name").value = alien.name;
      document.getElementById("origin").value = alien.origin;
      document.getElementById("threatLevel").value = alien.threatLevel;
      document.getElementById("status").value = alien.status;
    });
}

// tar bort en alien
function deleteAlien(id) {
  fetch(url + "/" + id, { method: "DELETE" })
    .then((result) => result.json())
    .then((data) => {
      showMessage(data.message);
      fetchData();
    });
}

// skapar ny alien och/eller uppdaterar
function handleSubmit(e) {
  e.preventDefault();

  const alien = {
    name: document.getElementById("name").value.trim(),
    origin: document.getElementById("origin").value.trim(),
    threatLevel: document.getElementById("threatLevel").value,
    status: document.getElementById("status").value,
  };

  const id = document.getElementById("id").value;
  const endpoint = id ? `${url}/${id}` : url;
  const method = id ? "PUT" : "POST";

  fetch(endpoint, {
    method: method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(alien),
  })
    .then(async (result) => {
      const data = await result.json();
      showMessage(data.message);
      if (result.ok) {
        clearForm();
        fetchData();
      }
    })
    .catch(() => showMessage("Could not reach server."));
}

function deleteAlien(id) {
  fetch(`${url}/${id}`, { method: "DELETE" })
    .then(async (result) => {
      const data = await result.json();
      showMessage(data.message);
      if (result.ok) {
        fetchData();
      }
    })
    .catch(() => showMessage("Could not reach server."));
}
