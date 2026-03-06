const express = require('express')
const cors = require('cors')
const Database = require('better-sqlite3')

const db = new Database('./prisma/dev.db')

// Crear tabla si no existe
db.exec(`
  CREATE TABLE IF NOT EXISTS Producto (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    codigo TEXT UNIQUE NOT NULL,
    nombre TEXT NOT NULL,
    descripcion TEXT NOT NULL,
    precio REAL NOT NULL
  )
`)

const app = express()
app.use(cors())
app.use(express.json())

// GET - Todos los productos
app.get('/productos', (req, res) => {
  try {
    const productos = db.prepare('SELECT * FROM Producto').all()
    res.json(productos)
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
})

// GET - Un producto por ID
app.get('/productos/:id', (req, res) => {
  try {
    const producto = db.prepare('SELECT * FROM Producto WHERE id = ?').get(req.params.id)
    res.json(producto)
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
})

// POST - Crear producto
app.post('/productos', (req, res) => {
  try {
    const { codigo, nombre, descripcion, precio } = req.body
    const stmt = db.prepare('INSERT INTO Producto (codigo, nombre, descripcion, precio) VALUES (?, ?, ?, ?)')
    const result = stmt.run(codigo, nombre, descripcion, parseFloat(precio))
    res.json({ id: result.lastInsertRowid, codigo, nombre, descripcion, precio })
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
})

// PUT - Actualizar producto
app.put('/productos/:id', (req, res) => {
  try {
    const { codigo, nombre, descripcion, precio } = req.body
    db.prepare('UPDATE Producto SET codigo=?, nombre=?, descripcion=?, precio=? WHERE id=?')
      .run(codigo, nombre, descripcion, parseFloat(precio), req.params.id)
    res.json({ id: Number(req.params.id), codigo, nombre, descripcion, precio })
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