console.log('Testing login...');
fetch('http://localhost:3000/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ login: 'Tonight', pass: '123456' })
})
.then(res => res.json())
.then(console.log)
.catch(console.error);
