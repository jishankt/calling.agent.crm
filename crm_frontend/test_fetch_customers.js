import fetch from 'node-fetch';

(async () => {
    const res = await fetch("http://127.0.0.1:8000/api/customers", {
        headers: { "Content-Type": "application/json" }
    });
    const data = await res.json();
    console.log(JSON.stringify(data).substring(0, 500));
})();
