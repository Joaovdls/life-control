const express = require('express');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json());

let data = [
  { id: 1, name: "Item 1" },
  { id: 2, name: "Item 2" }
];

// GET
app.get('/items', (req, res) => {
  res.json(data);
});

// GET por ID
app.get('/items/:id', (req, res) => {
  const item = data.find(i => i.id == req.params.id);
  res.json(item);
});

// POST
app.post('/items', (req, res) => {
  const newItem = {
    id: Date.now(),
    ...req.body
  };
  data.push(newItem);
  res.json(newItem);
});

// PUT
app.put('/items/:id', (req, res) => {
  const index = data.findIndex(i => i.id == req.params.id);
  data[index] = { ...data[index], ...req.body };
  res.json(data[index]);
});

// DELETE
app.delete('/items/:id', (req, res) => {
  data = data.filter(i => i.id != req.params.id);
  res.json({ success: true });
});

app.listen(3000, () => {
  console.log('API rodando em http://localhost:3000');
});