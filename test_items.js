fetch("http://127.0.0.1:8000/api/items")
  .then(r => r.json())
  .then(d => console.log(JSON.stringify(d).slice(0, 500)))
  .catch(e => console.error("Error:", e));
