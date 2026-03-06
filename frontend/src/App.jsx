import { useState, useEffect } from 'react'
import axios from 'axios'

const API = 'http://localhost:3000'

// ── Estilos globales ──────────────────────────────────────────────
const styles = {
  page: { minHeight: '100vh', background: '#1a1a2e', fontFamily: "'Segoe UI', sans-serif" },
  navbar: {
    background: '#16213e', padding: '0 40px', display: 'flex',
    alignItems: 'center', justifyContent: 'space-between', height: 60,
    borderBottom: '1px solid #0f3460', position: 'sticky', top: 0, zIndex: 100
  },
  navTitle: { color: '#e94560', fontWeight: 700, fontSize: 20, margin: 0 },
  navBtns: { display: 'flex', gap: 8 },
  navBtn: (active) => ({
    padding: '8px 20px', borderRadius: 6, border: 'none', cursor: 'pointer',
    fontWeight: 600, fontSize: 14, transition: 'all 0.2s',
    background: active ? '#e94560' : 'transparent',
    color: active ? '#fff' : '#a0aec0',
  }),
  content: { maxWidth: 1000, margin: '0 auto', padding: '32px 20px' },
  card: {
    background: '#16213e', borderRadius: 12, padding: 28,
    marginBottom: 24, border: '1px solid #0f3460'
  },
  cardTitle: { color: '#fff', fontSize: 18, fontWeight: 700, marginBottom: 20, margin: '0 0 20px' },
  grid2: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 },
  grid3: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 },
  input: {
    padding: '10px 14px', borderRadius: 8, border: '1px solid #0f3460',
    background: '#0f3460', color: '#fff', fontSize: 14, width: '100%',
    boxSizing: 'border-box', outline: 'none'
  },
  select: {
    padding: '10px 14px', borderRadius: 8, border: '1px solid #0f3460',
    background: '#0f3460', color: '#fff', fontSize: 14, width: '100%',
    boxSizing: 'border-box', cursor: 'pointer'
  },
  btnPrimary: {
    padding: '10px 24px', background: '#e94560', color: '#fff',
    border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600, fontSize: 14
  },
  btnSecondary: {
    padding: '10px 24px', background: '#0f3460', color: '#a0aec0',
    border: '1px solid #0f3460', borderRadius: 8, cursor: 'pointer', fontWeight: 600, fontSize: 14
  },
  btnEdit: {
    padding: '6px 14px', background: '#3182ce', color: '#fff',
    border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: 13, marginRight: 6
  },
  btnDelete: {
    padding: '6px 14px', background: '#e53e3e', color: '#fff',
    border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: 13
  },
  btnSuccess: {
    padding: '6px 14px', background: '#38a169', color: '#fff',
    border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: 13, marginRight: 6
  },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { padding: '12px 16px', textAlign: 'left', color: '#a0aec0', fontSize: 13, fontWeight: 600, borderBottom: '1px solid #0f3460' },
  td: { padding: '12px 16px', color: '#e2e8f0', fontSize: 14, borderBottom: '1px solid #0f3460' },
  badge: {
    display: 'inline-block', padding: '3px 10px', borderRadius: 20,
    background: '#0f3460', color: '#63b3ed', fontSize: 12, fontWeight: 600
  },
  error: { color: '#fc8181', fontSize: 13, marginBottom: 12 },
  // Modal
  overlay: {
    position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200
  },
  modal: {
    background: '#16213e', borderRadius: 16, padding: 32, width: '100%',
    maxWidth: 420, border: '1px solid #0f3460', boxShadow: '0 20px 60px rgba(0,0,0,0.5)'
  },
  modalTitle: { color: '#fff', fontSize: 18, fontWeight: 700, marginBottom: 20 },
}

// ── Modal Nueva Categoría ─────────────────────────────────────────
function ModalNuevaCategoria({ onClose, onCreated }) {
  const [nombre, setNombre] = useState('')
  const [error, setError] = useState('')

  const guardar = async () => {
    if (!nombre.trim()) { setError('El nombre es obligatorio'); return }
    try {
      const res = await axios.post(`${API}/categorias`, { nombre })
      onCreated(res.data)
      onClose()
    } catch (e) {
      setError(e.response?.data?.error || 'Error al crear categoría')
    }
  }

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.modal} onClick={e => e.stopPropagation()}>
        <h3 style={styles.modalTitle}>Nueva Categoría</h3>
        {error && <p style={styles.error}>{error}</p>}
        <input
          placeholder="Nombre de la categoría"
          value={nombre}
          onChange={e => setNombre(e.target.value)}
          style={{ ...styles.input, marginBottom: 16 }}
          onKeyDown={e => e.key === 'Enter' && guardar()}
          autoFocus
        />
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <button onClick={onClose} style={styles.btnSecondary}>Cancelar</button>
          <button onClick={guardar} style={styles.btnPrimary}>Guardar</button>
        </div>
      </div>
    </div>
  )
}

// ── Vista Productos ───────────────────────────────────────────────
function Productos() {
  const [productos, setProductos] = useState([])
  const [categorias, setCategorias] = useState([])
  const [form, setForm] = useState({ codigo: '', nombre: '', descripcion: '', precio: '', categoria_id: '' })
  const [editId, setEditId] = useState(null)
  const [error, setError] = useState('')
  const [showModal, setShowModal] = useState(false)

  useEffect(() => { cargar(); cargarCategorias() }, [])

  const cargar = async () => {
    const res = await axios.get(`${API}/productos`)
    setProductos(res.data)
  }

  const cargarCategorias = async () => {
    const res = await axios.get(`${API}/categorias`)
    setCategorias(res.data)
  }

  const guardar = async () => {
    if (!form.codigo || !form.nombre || !form.descripcion || !form.precio) {
      setError('Código, nombre, descripción y precio son obligatorios'); return
    }
    try {
      if (editId) {
        await axios.put(`${API}/productos/${editId}`, form)
        setEditId(null)
      } else {
        await axios.post(`${API}/productos`, form)
      }
      setForm({ codigo: '', nombre: '', descripcion: '', precio: '', categoria_id: '' })
      setError('')
      cargar()
    } catch (e) {
      setError(e.response?.data?.error || 'Error al guardar')
    }
  }

  const editar = (p) => {
    setForm({ codigo: p.codigo, nombre: p.nombre, descripcion: p.descripcion, precio: p.precio, categoria_id: p.categoria_id || '' })
    setEditId(p.id)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const cancelar = () => {
    setForm({ codigo: '', nombre: '', descripcion: '', precio: '', categoria_id: '' })
    setEditId(null); setError('')
  }

  const eliminar = async (id) => {
    if (!confirm('¿Eliminar este producto?')) return
    await axios.delete(`${API}/productos/${id}`)
    cargar()
  }

  const onCategoriaCreada = (nueva) => {
    setCategorias(prev => [...prev, nueva])
    setForm(prev => ({ ...prev, categoria_id: nueva.id }))
  }

  return (
    <>
      {showModal && <ModalNuevaCategoria onClose={() => setShowModal(false)} onCreated={onCategoriaCreada} />}

      {/* Formulario */}
      <div style={styles.card}>
        <h2 style={styles.cardTitle}>{editId ? 'Editar Producto' : 'Nuevo Producto'}</h2>
        {error && <p style={styles.error}>{error}</p>}
        <div style={styles.grid2}>
          <input placeholder="Código" value={form.codigo} onChange={e => setForm({ ...form, codigo: e.target.value })} style={styles.input} />
          <input placeholder="Nombre" value={form.nombre} onChange={e => setForm({ ...form, nombre: e.target.value })} style={styles.input} />
          <input placeholder="Descripción" value={form.descripcion} onChange={e => setForm({ ...form, descripcion: e.target.value })} style={styles.input} />
          <input placeholder="Precio" type="number" value={form.precio} onChange={e => setForm({ ...form, precio: e.target.value })} style={styles.input} />
        </div>

        {/* Selector de categoría */}
        <div style={{ display: 'flex', gap: 8, marginTop: 12, alignItems: 'center' }}>
          <select
            value={form.categoria_id}
            onChange={e => setForm({ ...form, categoria_id: e.target.value })}
            style={{ ...styles.select, flex: 1 }}
          >
            <option value="">Sin categoría</option>
            {categorias.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
          </select>
          <button onClick={() => setShowModal(true)} style={styles.btnSecondary}>+ Nueva categoría</button>
        </div>

        <div style={{ marginTop: 16, display: 'flex', gap: 8 }}>
          <button onClick={guardar} style={styles.btnPrimary}>{editId ? 'Actualizar' : 'Agregar'}</button>
          {editId && <button onClick={cancelar} style={styles.btnSecondary}>Cancelar</button>}
        </div>
      </div>

      {/* Tabla */}
      <div style={styles.card}>
        <h2 style={styles.cardTitle}>Lista de Productos</h2>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>Código</th>
              <th style={styles.th}>Nombre</th>
              <th style={styles.th}>Descripción</th>
              <th style={styles.th}>Precio</th>
              <th style={styles.th}>Categoría</th>
              <th style={styles.th}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {productos.length === 0 ? (
              <tr><td colSpan="6" style={{ ...styles.td, textAlign: 'center', color: '#4a5568' }}>No hay productos registrados</td></tr>
            ) : productos.map(p => (
              <tr key={p.id}>
                <td style={styles.td}>{p.codigo}</td>
                <td style={styles.td}>{p.nombre}</td>
                <td style={styles.td}>{p.descripcion}</td>
                <td style={styles.td}>${Number(p.precio).toFixed(2)}</td>
                <td style={styles.td}>
                  {p.categoria_nombre
                    ? <span style={styles.badge}>{p.categoria_nombre}</span>
                    : <span style={{ color: '#4a5568', fontSize: 13 }}>—</span>}
                </td>
                <td style={styles.td}>
                  <button onClick={() => editar(p)} style={styles.btnEdit}>Editar</button>
                  <button onClick={() => eliminar(p.id)} style={styles.btnDelete}>Eliminar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}

// ── Vista Categorías ──────────────────────────────────────────────
function Categorias() {
  const [categorias, setCategorias] = useState([])
  const [form, setForm] = useState({ nombre: '' })
  const [editId, setEditId] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => { cargar() }, [])

  const cargar = async () => {
    const res = await axios.get(`${API}/categorias`)
    setCategorias(res.data)
  }

  const guardar = async () => {
    if (!form.nombre.trim()) { setError('El nombre es obligatorio'); return }
    try {
      if (editId) {
        await axios.put(`${API}/categorias/${editId}`, form)
        setEditId(null)
      } else {
        await axios.post(`${API}/categorias`, form)
      }
      setForm({ nombre: '' }); setError(''); cargar()
    } catch (e) {
      setError(e.response?.data?.error || 'Error al guardar')
    }
  }

  const editar = (c) => { setForm({ nombre: c.nombre }); setEditId(c.id) }
  const cancelar = () => { setForm({ nombre: '' }); setEditId(null); setError('') }

  const eliminar = async (id) => {
    if (!confirm('¿Eliminar esta categoría? Los productos asociados quedarán sin categoría.')) return
    await axios.delete(`${API}/categorias/${id}`)
    cargar()
  }

  return (
    <>
      <div style={styles.card}>
        <h2 style={styles.cardTitle}>{editId ? 'Editar Categoría' : 'Nueva Categoría'}</h2>
        {error && <p style={styles.error}>{error}</p>}
        <div style={{ display: 'flex', gap: 12 }}>
          <input
            placeholder="Nombre de la categoría"
            value={form.nombre}
            onChange={e => setForm({ nombre: e.target.value })}
            style={{ ...styles.input, flex: 1 }}
            onKeyDown={e => e.key === 'Enter' && guardar()}
          />
          <button onClick={guardar} style={styles.btnPrimary}>{editId ? 'Actualizar' : 'Agregar'}</button>
          {editId && <button onClick={cancelar} style={styles.btnSecondary}>Cancelar</button>}
        </div>
      </div>

      <div style={styles.card}>
        <h2 style={styles.cardTitle}>Lista de Categorías</h2>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>ID</th>
              <th style={styles.th}>Nombre</th>
              <th style={styles.th}>Creada</th>
              <th style={styles.th}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {categorias.length === 0 ? (
              <tr><td colSpan="4" style={{ ...styles.td, textAlign: 'center', color: '#4a5568' }}>No hay categorías registradas</td></tr>
            ) : categorias.map(c => (
              <tr key={c.id}>
                <td style={styles.td}>{c.id}</td>
                <td style={styles.td}>{c.nombre}</td>
                <td style={styles.td}>{c.created_at ? c.created_at.slice(0, 10) : '—'}</td>
                <td style={styles.td}>
                  <button onClick={() => editar(c)} style={styles.btnEdit}>Editar</button>
                  <button onClick={() => eliminar(c.id)} style={styles.btnDelete}>Eliminar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}

// ── App principal ─────────────────────────────────────────────────
export default function App() {
  const [vista, setVista] = useState('productos')

  return (
    <div style={styles.page}>
      <nav style={styles.navbar}>
        <h1 style={styles.navTitle}>CRUD Productos</h1>
        <div style={styles.navBtns}>
          <button style={styles.navBtn(vista === 'productos')} onClick={() => setVista('productos')}>Productos</button>
          <button style={styles.navBtn(vista === 'categorias')} onClick={() => setVista('categorias')}>Categorías</button>
        </div>
      </nav>
      <div style={styles.content}>
        {vista === 'productos' ? <Productos /> : <Categorias />}
      </div>
    </div>
  )
}