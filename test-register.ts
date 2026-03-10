const obj = {
  login: "testnew",
  pass: "123456",
  First_name: "Test",
  Last_name: "User",
  Surname: "",
  Phone: "+79998887766",
  Email: "testnew@mail.ru",
  id_cours: 4
};

fetch('http://localhost:3000/api/register', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(obj)
})
.then(res => res.json())
.then(data => console.log(data))
.catch(err => console.error(err));
