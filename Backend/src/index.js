const express = require('express')
const cors = require('cors')
const Database = require('better-sqlite3')

const db = new Database('./prisma/dev.db')
db.pragma('foreign_keys = ON')
// Crear tablas si no existen
db.exec(`
  CREATE TABLE IF NOT EXISTS Categoria (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT UNIQUE NOT NULL,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS Producto (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    codigo TEXT UNIQUE NOT NULL,
    nombre TEXT NOT NULL,
    descripcion TEXT NOT NULL,
    precio REAL NOT NULL,
    categoria_id INTEGER,
    FOREIGN KEY (categoria_id) REFERENCES Categoria(id)
  );
`)


const app = express()
app.use(cors())
app.use(express.json())

// ─────────────────────────────────────────
// CATEGORIAS
// ─────────────────────────────────────────

// GET - Todas las categorías
app.get('/categorias', (req, res) => {
  try {
    const categorias = db.prepare('SELECT * FROM Categoria ORDER BY nombre').all()
    res.json(categorias)
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
})

// GET - Una categoría por ID
app.get('/categorias/:id', (req, res) => {
  try {
    const categoria = db.prepare('SELECT * FROM Categoria WHERE id = ?').get(req.params.id)
    res.json(categoria)
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
})

// POST - Crear categoría
app.post('/categorias', (req, res) => {
  try {
    const { nombre } = req.body
    const result = db.prepare('INSERT INTO Categoria (nombre) VALUES (?)').run(nombre)
    res.json({ id: result.lastInsertRowid, nombre })
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
})

// PUT - Actualizar categoría
app.put('/categorias/:id', (req, res) => {
  try {
    const { nombre } = req.body
    db.prepare("UPDATE Categoria SET nombre=?, updated_at=datetime('now') WHERE id=?").run(nombre, req.params.id)
    res.json({ id: Number(req.params.id), nombre })
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
})

// DELETE - Eliminar categoría
app.delete('/categorias/:id', (req, res) => {
  try {
    // Primero desasociar productos de esta categoría
    db.prepare('UPDATE Producto SET categoria_id = NULL WHERE categoria_id = ?').run(req.params.id)
    // Luego eliminar la categoría
    db.prepare('DELETE FROM Categoria WHERE id = ?').run(req.params.id)
    res.json({ mensaje: 'Categoría eliminada' })
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
})

// ─────────────────────────────────────────
// PRODUCTOS
// ─────────────────────────────────────────

// GET - Todos los productos (con nombre de categoría)
app.get('/productos', (req, res) => {
  try {
    const productos = db.prepare(`
      SELECT p.*, c.nombre as categoria_nombre
      FROM Producto p
      LEFT JOIN Categoria c ON p.categoria_id = c.id
      ORDER BY p.id
    `).all()
    res.json(productos)
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
})

// GET - Un producto por ID
app.get('/productos/:id', (req, res) => {
  try {
    const producto = db.prepare(`
      SELECT p.*, c.nombre as categoria_nombre
      FROM Producto p
      LEFT JOIN Categoria c ON p.categoria_id = c.id
      WHERE p.id = ?
    `).get(req.params.id)
    res.json(producto)
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
})

// POST - Crear producto
app.post('/productos', (req, res) => {
  try {
    const { codigo, nombre, descripcion, precio, categoria_id } = req.body
    const result = db.prepare(
      'INSERT INTO Producto (codigo, nombre, descripcion, precio, categoria_id) VALUES (?, ?, ?, ?, ?)'
    ).run(codigo, nombre, descripcion, parseFloat(precio), categoria_id || null)
    res.json({ id: result.lastInsertRowid, codigo, nombre, descripcion, precio, categoria_id })
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
})

// PUT - Actualizar producto
app.put('/productos/:id', (req, res) => {
  try {
    const { codigo, nombre, descripcion, precio, categoria_id } = req.body
    db.prepare(
      'UPDATE Producto SET codigo=?, nombre=?, descripcion=?, precio=?, categoria_id=? WHERE id=?'
    ).run(codigo, nombre, descripcion, parseFloat(precio), categoria_id || null, req.params.id)
    res.json({ id: Number(req.params.id), codigo, nombre, descripcion, precio, categoria_id })
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
})

// DELETE - Eliminar producto
app.delete('/productos/:id', (req, res) => {
  try {
    db.prepare('DELETE FROM Producto WHERE id = ?').run(req.params.id)
    res.json({ mensaje: 'Producto eliminado' })
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
})

app.listen(3000, () => {
  console.log('✅ Servidor corriendo en http://localhost:3000')
})