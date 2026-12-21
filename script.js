const url = 'http://localhost:3000/aliens';

const form = document.getElementById('alienForm');

window.addEventListener('load', fetchData);
form.addEventListener('submit', handleSubmit);