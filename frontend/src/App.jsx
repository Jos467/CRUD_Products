import { useState, useEffect } from 'react'
import axios from 'axios'

const API = 'http://localhost:3000/productos'

function App() {
  const [productos, setProductos] = useState([])
  const [form, setForm] = useState({ codigo: '', nombre: '', descripcion: '', precio: '' })
  const [editId, setEditId] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => { cargar() }, [])

  const cargar = async () => {
    const res = await axios.get(API)
    setProductos(res.data)
  }

  const guardar = async () => {
    if (!form.codigo || !form.nombre || !form.descripcion || !form.precio) {
      setError('Todos los campos son obligatorios')
      return
    }
    try {
      if (editId) {
        await axios.put(`${API}/${editId}`, form)
        setEditId(null)
      } else {
        await axios.post(API, form)
      }
      setForm({ codigo: '', nombre: '', descripcion: '', precio: '' })
      setError('')
      cargar()
    } catch (e) {
      setError(e.response?.data?.error || 'Error al guardar')
    }
  }

  const editar = (p) => {
    setForm({ codigo: p.codigo, nombre: p.nombre, descripcion: p.descripcion, precio: p.precio })
    setEditId(p.id)
  }

  const cancelar = () => {
    setForm({ codigo: '', nombre: '', descripcion: '', precio: '' })
    setEditId(null)
    setError('')
  }

  const eliminar = async (id) => {
    if (!confirm('¿Seguro que deseas eliminar este producto?')) return
    await axios.delete(`${API}/${id}`)
    cargar()
  }

  return (
    <div style={{ minHeight: '100vh', background: '#1a1a2e', padding: '40px 20px', fontFamily: 'Arial, sans-serif', display: 'flex', justifyContent: 'center', alignItems: 'flex-start' }}>
      <div style={{ width: '100%', maxWidth: 900 }}>

        <h1 style={{ textAlign: 'center', color: '#ffffff', marginBottom: 32, fontSize: 32 }}>
          CRUD de Productos
        </h1>

        {/* FORMULARIO */}
        <div style={{ background: '#f5f5f5', padding: 24, borderRadius: 8, marginBottom: 32, width: '100%', boxSizing: 'border-box' }}>
          <h2 style={{ marginTop: 0, color: '#000000' }}>
            {editId ? 'Editar Producto' : 'Nuevo Producto'}
          </h2>

          {error && <p style={{ color: 'red', margin: '0 0 12px' }}>{error}</p>}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <input
              placeholder="Código"
              value={form.codigo}
              onChange={e => setForm({ ...form, codigo: e.target.value })}
              style={inputStyle}
            />
            <input
              placeholder="Nombre"
              value={form.nombre}
              onChange={e => setForm({ ...form, nombre: e.target.value })}
              style={inputStyle}
            />
            <input
              placeholder="Descripción"
              value={form.descripcion}
              onChange={e => setForm({ ...form, descripcion: e.target.value })}
              style={inputStyle}
            />
            <input
              placeholder="Precio"
              type="number"
              value={form.precio}
              onChange={e => setForm({ ...form, precio: e.target.value })}
              style={inputStyle}
            />
          </div>

          <div style={{ marginTop: 12, display: 'flex', gap: 8 }}>
            <button onClick={guardar} style={btnPrimary}>
              {editId ? 'Actualizar' : 'Agregar'}
            </button>
            {editId && (
              <button onClick={cancelar} style={btnSecondary}>Cancelar</button>
            )}
          </div>
        </div>

        {/* TABLA */}
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#333', color: 'white' }}>
              <th style={th}>Código</th>
              <th style={th}>Nombre</th>
              <th style={th}>Descripción</th>
              <th style={th}>Precio</th>
              <th style={th}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {productos.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center', padding: 20, color: '#999', background: '#fff' }}>
                  No hay productos registrados
                </td>
              </tr>
            ) : (
              productos.map((p, i) => (
                <tr key={p.id} style={{ background: i % 2 === 0 ? '#fff' : '#f9f9f9' }}>
                  <td style={td}>{p.codigo}</td>
                  <td style={td}>{p.nombre}</td>
                  <td style={td}>{p.descripcion}</td>
                  <td style={td}>${Number(p.precio).toFixed(2)}</td>
                  <td style={td}>
                    <button onClick={() => editar(p)} style={btnEdit}>Editar</button>
                    <button onClick={() => eliminar(p.id)} style={btnDelete}>Eliminar</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

      </div>
    </div>
  )
}

const inputStyle = { padding: '10px', borderRadius: 4, border: '1px solid #ccc', fontSize: 14, width: '100%', boxSizing: 'border-box', background: '#fff', color: '#000' }
const btnPrimary = { padding: '10px 20px', background: '#4CAF50', color: 'white', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 14 }
const btnSecondary = { padding: '10px 20px', background: '#999', color: 'white', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 14 }
const btnEdit = { padding: '6px 12px', background: '#2196F3', color: 'white', border: 'none', borderRadius: 4, cursor: 'pointer', marginRight: 6 }
const btnDelete = { padding: '6px 12px', background: '#f44336', color: 'white', border: 'none', borderRadius: 4, cursor: 'pointer' }
const th = { padding: '12px 16px', textAlign: 'left' }
const td = { padding: '10px 16px', borderBottom: '1px solid #eee' }

export default App
