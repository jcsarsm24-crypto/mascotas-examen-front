import { useEffect, useState } from 'react'
import { clientesService } from '../api/clientes.service'
import { getUserFriendlyError } from '../api/apiError'

const initialForm = {
  idCliente: null,
  nombre: '',
  apePaterno: '',
  apeMaterno: '',
  email: '',
  calle: '',
  numero: '',
}

function toArray(data) {
  if (Array.isArray(data)) return data
  if (!data) return []
  return [data]
}

function toForm(cliente) {
  return {
    idCliente: cliente?.idCliente || null,
    nombre: cliente?.nombre || '',
    apePaterno: cliente?.apePaterno || '',
    apeMaterno: cliente?.apeMaterno || '',
    email: cliente?.email || '',
    calle: cliente?.direccion?.calle || '',
    numero: cliente?.direccion?.numero || '',
  }
}

function toPayload(form) {
  return {
    nombre: form.nombre,
    apePaterno: form.apePaterno,
    apeMaterno: form.apeMaterno,
    email: form.email,
    direccion: {
      calle: form.calle,
      numero: form.numero,
    },
  }
}

export function ClientesDireccionesRoute() {
  const [clientes, setClientes] = useState([])
  const [form, setForm] = useState(initialForm)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  const loadClientes = async () => {
    try {
      setLoading(true)
      setErrorMessage('')
      const data = await clientesService.list()
      setClientes(toArray(data))
    } catch (error) {
      setErrorMessage(getUserFriendlyError(error))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadClientes()
  }, [])

  const updateField = (event) => {
    const { name, value } = event.target
    setForm((previous) => ({ ...previous, [name]: value }))
  }

  const resetForm = () => {
    setForm(initialForm)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    try {
      setSaving(true)
      setErrorMessage('')
      setSuccessMessage('')

      const payload = toPayload(form)

      if (form.idCliente) {
        await clientesService.update(form.idCliente, payload)
        setSuccessMessage('Cliente actualizado.')
      } else {
        await clientesService.create(payload)
        setSuccessMessage('Cliente registrado.')
      }

      resetForm()
      await loadClientes()
    } catch (error) {
      setErrorMessage(getUserFriendlyError(error))
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (cliente) => {
    setErrorMessage('')
    setSuccessMessage('')
    setForm(toForm(cliente))
  }

  const handleDelete = async (cliente) => {
    const confirmed = window.confirm(`Eliminar al cliente ${cliente.nombre}?`)
    if (!confirmed) return

    try {
      setErrorMessage('')
      setSuccessMessage('')
      await clientesService.remove(cliente.idCliente)
      setSuccessMessage('Cliente eliminado.')
      if (form.idCliente === cliente.idCliente) {
        resetForm()
      }
      await loadClientes()
    } catch (error) {
      setErrorMessage(getUserFriendlyError(error))
    }
  }

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold text-slate-900">Clientes y direcciones</h2>

      {errorMessage && (
        <p className="rounded border border-rose-300 bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {errorMessage}
        </p>
      )}
      {successMessage && (
        <p className="rounded border border-emerald-300 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
          {successMessage}
        </p>
      )}

      <form className="grid gap-3 rounded border border-slate-300 p-4 md:grid-cols-2" onSubmit={handleSubmit}>
        <label className="text-sm">
          Nombre
          <input
            className="mt-1 w-full rounded border border-slate-300 px-2 py-2"
            name="nombre"
            onChange={updateField}
            required
            value={form.nombre}
          />
        </label>

        <label className="text-sm">
          Apellido paterno
          <input
            className="mt-1 w-full rounded border border-slate-300 px-2 py-2"
            name="apePaterno"
            onChange={updateField}
            required
            value={form.apePaterno}
          />
        </label>

        <label className="text-sm">
          Apellido materno
          <input
            className="mt-1 w-full rounded border border-slate-300 px-2 py-2"
            name="apeMaterno"
            onChange={updateField}
            required
            value={form.apeMaterno}
          />
        </label>

        <label className="text-sm">
          Email
          <input
            className="mt-1 w-full rounded border border-slate-300 px-2 py-2"
            name="email"
            onChange={updateField}
            required
            type="email"
            value={form.email}
          />
        </label>

        <label className="text-sm">
          Calle
          <input
            className="mt-1 w-full rounded border border-slate-300 px-2 py-2"
            name="calle"
            onChange={updateField}
            required
            value={form.calle}
          />
        </label>

        <label className="text-sm">
          Numero
          <input
            className="mt-1 w-full rounded border border-slate-300 px-2 py-2"
            name="numero"
            onChange={updateField}
            required
            value={form.numero}
          />
        </label>

        <div className="flex gap-2 md:col-span-2">
          <button
            className="rounded bg-slate-900 px-3 py-2 text-sm text-white disabled:opacity-60"
            disabled={saving}
            type="submit"
          >
            {saving ? 'Guardando...' : form.idCliente ? 'Actualizar' : 'Registrar'}
          </button>
          {form.idCliente && (
            <button
              className="rounded border border-slate-300 px-3 py-2 text-sm"
              onClick={resetForm}
              type="button"
            >
              Cancelar
            </button>
          )}
        </div>
      </form>

      {loading ? (
        <p className="text-sm text-slate-600">Cargando clientes...</p>
      ) : clientes.length === 0 ? (
        <p className="rounded border border-slate-300 px-3 py-2 text-sm text-slate-600">
          No hay clientes registrados.
        </p>
      ) : (
        <div className="overflow-x-auto rounded border border-slate-300">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-100 text-left">
              <tr>
                <th className="px-3 py-2">Nombre</th>
                <th className="px-3 py-2">Email</th>
                <th className="px-3 py-2">Direccion</th>
                <th className="px-3 py-2">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {clientes.map((cliente) => (
                <tr key={cliente.idCliente} className="border-t border-slate-200">
                  <td className="px-3 py-2">
                    {cliente.nombre} {cliente.apePaterno || ''} {cliente.apeMaterno || ''}
                  </td>
                  <td className="px-3 py-2">{cliente.email}</td>
                  <td className="px-3 py-2">
                    {cliente?.direccion?.calle || '-'} #{cliente?.direccion?.numero || '-'}
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex gap-2">
                      <button
                        className="rounded border border-slate-300 px-2 py-1"
                        onClick={() => handleEdit(cliente)}
                        type="button"
                      >
                        Editar
                      </button>
                      <button
                        className="rounded border border-rose-300 px-2 py-1 text-rose-700"
                        onClick={() => handleDelete(cliente)}
                        type="button"
                      >
                        Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
