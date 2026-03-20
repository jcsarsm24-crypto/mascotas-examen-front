import { useEffect, useMemo, useState } from 'react'
import { mascotasService } from '../api/mascotas.service'
import { clientesService } from '../api/clientes.service'
import { getUserFriendlyError } from '../api/apiError'

const initialForm = {
  idMascota: null,
  idCliente: '',
  nombre: '',
  tipo: '',
  edad: '',
  sexo: '',
  enPeligro: false,
}

function toArray(data) {
  if (Array.isArray(data)) return data
  if (!data) return []
  return [data]
}

function toValidId(value) {
  const id = Number(value)
  if (!Number.isInteger(id) || id <= 0) return null
  return id
}

function buildClienteByMascotaId(clientes) {
  const map = new Map()

  clientes.forEach((cliente) => {
    toArray(cliente?.mascotas).forEach((mascota) => {
      const idMascota = toValidId(mascota?.idMascota)
      if (idMascota) {
        map.set(idMascota, cliente)
      }
    })
  })

  return map
}

export function MascotasRoute() {
  const [mascotas, setMascotas] = useState([])
  const [clientes, setClientes] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState(initialForm)
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  const loadData = async () => {
    try {
      setLoading(true)
      setErrorMessage('')

      const [mascotasData, clientesData] = await Promise.all([
        mascotasService.list(),
        clientesService.list(),
      ])

      setMascotas(toArray(mascotasData))
      setClientes(toArray(clientesData))
    } catch (error) {
      setErrorMessage(getUserFriendlyError(error))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const clientesById = useMemo(() => {
    const map = new Map()
    clientes.forEach((cliente) => {
      const idCliente = toValidId(cliente?.idCliente)
      if (idCliente) {
        map.set(idCliente, cliente)
      }
    })
    return map
  }, [clientes])

  const clienteByMascotaId = useMemo(() => buildClienteByMascotaId(clientes), [clientes])

  const updateField = (event) => {
    const { name, value, type, checked } = event.target
    setForm((previous) => ({
      ...previous,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const resetForm = () => {
    setForm(initialForm)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    const idCliente = toValidId(form.idCliente)
    if (!idCliente) {
      setErrorMessage('Selecciona un cliente valido.')
      return
    }

    try {
      setSaving(true)
      setErrorMessage('')
      setSuccessMessage('')

      const payload = {
        nombre: form.nombre,
        tipo: form.tipo,
        edad: Number(form.edad),
        sexo: form.sexo,
        enPeligro: Boolean(form.enPeligro),
        cliente: { idCliente },
      }

      if (form.idMascota) {
        await mascotasService.update(form.idMascota, payload)
        setSuccessMessage('Mascota actualizada.')
      } else {
        await mascotasService.create(payload)
        setSuccessMessage('Mascota registrada.')
      }

      resetForm()
      await loadData()
    } catch (error) {
      setErrorMessage(getUserFriendlyError(error))
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (mascota) => {
    const ownerFromMap = clienteByMascotaId.get(Number(mascota?.idMascota))
    const idCliente = toValidId(ownerFromMap?.idCliente ?? mascota?.cliente?.idCliente)

    setErrorMessage('')
    setSuccessMessage('')
    setForm({
      idMascota: mascota.idMascota,
      idCliente: idCliente ? String(idCliente) : '',
      nombre: mascota.nombre || '',
      tipo: mascota.tipo || '',
      edad: mascota.edad ?? '',
      sexo: mascota.sexo || '',
      enPeligro: Boolean(mascota.enPeligro),
    })
  }

  const handleDelete = async (mascota) => {
    const confirmed = window.confirm(`Eliminar la mascota ${mascota.nombre}?`)
    if (!confirmed) return

    try {
      setErrorMessage('')
      setSuccessMessage('')
      await mascotasService.remove(mascota.idMascota)
      setSuccessMessage('Mascota eliminada.')
      await loadData()
    } catch (error) {
      setErrorMessage(getUserFriendlyError(error))
    }
  }

  const resolveClienteNombre = (mascota) => {
    const cliente =
      clienteByMascotaId.get(Number(mascota?.idMascota)) ||
      clientesById.get(Number(mascota?.cliente?.idCliente))

    if (!cliente) {
      return `Cliente #${mascota?.cliente?.idCliente || '-'}`
    }

    return `${cliente.nombre} ${cliente.apePaterno || ''} ${cliente.apeMaterno || ''}`.trim()
  }

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold text-slate-900">Mascotas</h2>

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

      <form className="grid gap-3 rounded border border-slate-300 p-4 md:grid-cols-2 lg:grid-cols-3" onSubmit={handleSubmit}>
        <label className="text-sm">
          Cliente
          <select
            className="mt-1 w-full rounded border border-slate-300 px-2 py-2"
            name="idCliente"
            onChange={updateField}
            required
            value={form.idCliente}
          >
            <option value="">Selecciona</option>
            {clientes.map((cliente) => (
              <option key={cliente.idCliente} value={cliente.idCliente}>
                {cliente.nombre} {cliente.apePaterno || ''} {cliente.apeMaterno || ''}
              </option>
            ))}
          </select>
        </label>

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
          Tipo
          <input
            className="mt-1 w-full rounded border border-slate-300 px-2 py-2"
            name="tipo"
            onChange={updateField}
            required
            value={form.tipo}
          />
        </label>

        <label className="text-sm">
          Edad
          <input
            className="mt-1 w-full rounded border border-slate-300 px-2 py-2"
            min="0"
            name="edad"
            onChange={updateField}
            required
            type="number"
            value={form.edad}
          />
        </label>

        <label className="text-sm">
          Sexo
          <select
            className="mt-1 w-full rounded border border-slate-300 px-2 py-2"
            name="sexo"
            onChange={updateField}
            required
            value={form.sexo}
          >
            <option value="">Selecciona</option>
            <option value="M">M</option>
            <option value="F">F</option>
          </select>
        </label>

        <label className="flex items-center gap-2 pt-6 text-sm">
          <input
            checked={form.enPeligro}
            name="enPeligro"
            onChange={updateField}
            type="checkbox"
          />
          En peligro
        </label>

        <div className="flex gap-2 lg:col-span-3">
          <button
            className="rounded bg-slate-900 px-3 py-2 text-sm text-white disabled:opacity-60"
            disabled={saving}
            type="submit"
          >
            {saving ? 'Guardando...' : form.idMascota ? 'Actualizar' : 'Registrar'}
          </button>
          {form.idMascota && (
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
        <p className="text-sm text-slate-600">Cargando mascotas...</p>
      ) : mascotas.length === 0 ? (
        <p className="rounded border border-slate-300 px-3 py-2 text-sm text-slate-600">
          No hay mascotas registradas.
        </p>
      ) : (
        <div className="overflow-x-auto rounded border border-slate-300">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-100 text-left">
              <tr>
                <th className="px-3 py-2">Nombre</th>
                <th className="px-3 py-2">Tipo</th>
                <th className="px-3 py-2">Edad</th>
                <th className="px-3 py-2">Sexo</th>
                <th className="px-3 py-2">Cliente</th>
                <th className="px-3 py-2">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {mascotas.map((mascota) => (
                <tr key={mascota.idMascota} className="border-t border-slate-200">
                  <td className="px-3 py-2">{mascota.nombre}</td>
                  <td className="px-3 py-2">{mascota.tipo}</td>
                  <td className="px-3 py-2">{mascota.edad}</td>
                  <td className="px-3 py-2">{mascota.sexo}</td>
                  <td className="px-3 py-2">{resolveClienteNombre(mascota)}</td>
                  <td className="px-3 py-2">
                    <div className="flex gap-2">
                      <button
                        className="rounded border border-slate-300 px-2 py-1"
                        onClick={() => handleEdit(mascota)}
                        type="button"
                      >
                        Editar
                      </button>
                      <button
                        className="rounded border border-rose-300 px-2 py-1 text-rose-700"
                        onClick={() => handleDelete(mascota)}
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
