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
