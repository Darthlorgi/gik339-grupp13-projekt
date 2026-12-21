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
