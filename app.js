const express = require('express');
const crypto = require('node:crypto');
const movies = require('./movies.json');
const { validateMovie, validatePartialMovie } = require('./schemes/movies.js');

const app = express();
app.use(express.json());
app.disable('x-powered-by');

const ACCEPTED_ORIGINS = [
  'http://localhost:3000',
  'https://movies.com',
  'http://localhost:1234',
  'http://localhost:5500',
  'http://127.0.0.1:5500',
  'http://127.0.0.1:5500/3er%20video/web/'
];

// 🔧 Middleware manual global para CORS
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (ACCEPTED_ORIGINS.includes(origin) || !origin) {
    res.header('Access-Control-Allow-Origin', origin);
    res.header('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type');
  }

  if (req.method === 'OPTIONS') {
    return res.sendStatus(200); // respuesta corta para preflight
  }

  next();
});

// 🔽 ENDPOINTS
app.get('/movies', (req, res) => {
  res.json(movies);
});

app.get('/movies/:id', (req, res) => {
  const { id } = req.params;
  const movie = movies.find(m => m.id === id);
  if (!movie) {
    return res.status(404).json({ error: 'Película no encontrada' });
  }
  res.json(movie);
});

app.post('/movies', (req, res) => {
  const result = validateMovie(req.body);
  if (result.error) {
    return res.status(400).json({ error: JSON.parse(result.error.message) });
  }

  const newMovie = {
    id: crypto.randomUUID(),
    ...result.data
  };

  movies.push(newMovie);
  res.status(201).json(newMovie);
});

app.patch('/movies/:id', (req, res) => {
  const result = validatePartialMovie(req.body);
  if (result.error) {
    return res.status(400).json({ error: JSON.parse(result.error.message) });
  }

  const { id } = req.params;
  const index = movies.findIndex(m => m.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'Película no encontrada' });
  }

  movies[index] = {
    ...movies[index],
    ...result.data
  };

  res.json(movies[index]);
});

app.delete('/movies/:id', (req, res) => {
  const { id } = req.params;
  const index = movies.findIndex(m => m.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'Película no encontrada' });
  }

  movies.splice(index, 1);
  res.json({ message: 'Película eliminada correctamente' });
});

const PORT = process.env.PORT ?? 1234;
app.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});
