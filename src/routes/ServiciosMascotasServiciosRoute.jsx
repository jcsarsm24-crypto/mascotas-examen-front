import { useEffect, useMemo, useState } from 'react'
import { serviciosService } from '../api/servicios.service'
import { mascotasService } from '../api/mascotas.service'
import { asignacionesService } from '../api/asignaciones.service'
import { getUserFriendlyError } from '../api/apiError'
import { formatCurrency } from '../utils/formatters'

const initialServiceForm = {
  idServicio: null,
  descripcion: '',
  precio: '',
}

const initialAsignacionForm = {
  idMascota: '',
  idServicio: '',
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

function normalizeAsignacion(item, mascotasById, serviciosById) {
  const idMascotaServicio = toValidId(
    item?.idMascotaServicio ?? item?.id ?? item?.idRelacion,
  )
  const idMascota = toValidId(
    item?.mascota?.idMascota ?? item?.mascotaId ?? item?.idMascota,
  )
  const idServicio = toValidId(
    item?.servicio?.idServicio ?? item?.servicioId ?? item?.idServicio,
  )

  if (!idMascota || !idServicio) {
    return null
  }

  const mascota = mascotasById.get(idMascota)
  const servicio = item?.servicio || serviciosById.get(idServicio)

  return {
    idMascotaServicio,
    idMascota,
    idServicio,
    mascotaNombre: mascota?.nombre || `Mascota #${idMascota}`,
    servicioDescripcion: servicio?.descripcion || `Servicio #${idServicio}`,
    precio: Number(servicio?.precio ?? item?.precio ?? 0),
  }
}

export function ServiciosMascotasServiciosRoute() {
  const [servicios, setServicios] = useState([])
  const [mascotas, setMascotas] = useState([])
  const [asignaciones, setAsignaciones] = useState([])
  const [loading, setLoading] = useState(true)
  const [savingServicio, setSavingServicio] = useState(false)
  const [savingAsignacion, setSavingAsignacion] = useState(false)
  const [removingId, setRemovingId] = useState('')
  const [serviceForm, setServiceForm] = useState(initialServiceForm)
  const [asignacionForm, setAsignacionForm] = useState(initialAsignacionForm)
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [warningMessage, setWarningMessage] = useState('')

  const mascotasById = useMemo(() => {
    const map = new Map()
    mascotas.forEach((mascota) => {
      const idMascota = toValidId(mascota?.idMascota)
      if (idMascota) {
        map.set(idMascota, mascota)
      }
    })
    return map
  }, [mascotas])

  const serviciosById = useMemo(() => {
    const map = new Map()
    servicios.forEach((servicio) => {
      const idServicio = toValidId(servicio?.idServicio)
      if (idServicio) {
        map.set(idServicio, servicio)
      }
    })
    return map
  }, [servicios])

  const loadData = async () => {
    try {
      setLoading(true)
      setErrorMessage('')

      const [serviciosData, mascotasData] = await Promise.all([
        serviciosService.list(),
        mascotasService.list(),
      ])

      const serviciosArray = toArray(serviciosData)
      const mascotasArray = toArray(mascotasData)
      setServicios(serviciosArray)
      setMascotas(mascotasArray)

      const mascotasMap = new Map()
      mascotasArray.forEach((mascota) => {
        const idMascota = toValidId(mascota?.idMascota)
        if (idMascota) {
          mascotasMap.set(idMascota, mascota)
        }
      })

      const serviciosMap = new Map()
      serviciosArray.forEach((servicio) => {
        const idServicio = toValidId(servicio?.idServicio)
        if (idServicio) {
          serviciosMap.set(idServicio, servicio)
        }
      })

      try {
        const asignacionesData = await asignacionesService.listAsignaciones()
        const normalized = toArray(asignacionesData)
          .map((item) => normalizeAsignacion(item, mascotasMap, serviciosMap))
          .filter(Boolean)
        setAsignaciones(normalized)
        setWarningMessage('')
      } catch (error) {
        setAsignaciones([])
        setWarningMessage(getUserFriendlyError(error))
      }
    } catch (error) {
      setErrorMessage(getUserFriendlyError(error))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleServiceField = (event) => {
    const { name, value } = event.target
    setServiceForm((previous) => ({ ...previous, [name]: value }))
  }

  const handleAsignacionField = (event) => {
    const { name, value } = event.target
    setAsignacionForm((previous) => ({ ...previous, [name]: value }))
  }

  const resetServicioForm = () => {
    setServiceForm(initialServiceForm)
  }

  const handleSubmitServicio = async (event) => {
    event.preventDefault()

    try {
      setSavingServicio(true)
      setErrorMessage('')
      setSuccessMessage('')

      const payload = {
        descripcion: serviceForm.descripcion,
        precio: Number(serviceForm.precio),
      }

      if (serviceForm.idServicio) {
        await serviciosService.update(serviceForm.idServicio, payload)
        setSuccessMessage('Servicio actualizado.')
      } else {
        await serviciosService.create(payload)
        setSuccessMessage('Servicio creado.')
      }

      resetServicioForm()
      await loadData()
    } catch (error) {
      setErrorMessage(getUserFriendlyError(error))
    } finally {
      setSavingServicio(false)
    }
  }

  const handleEditServicio = (servicio) => {
    setServiceForm({
      idServicio: servicio.idServicio,
      descripcion: servicio.descripcion || '',
      precio: servicio.precio ?? '',
    })
  }

  const handleDeleteServicio = async (servicio) => {
    const confirmed = window.confirm(`Eliminar servicio ${servicio.descripcion}?`)
    if (!confirmed) return

    try {
      setErrorMessage('')
      setSuccessMessage('')
      await serviciosService.remove(servicio.idServicio)
      setSuccessMessage('Servicio eliminado.')
      await loadData()
    } catch (error) {
      setErrorMessage(getUserFriendlyError(error))
    }
  }

  const handleAsignar = async (event) => {
    event.preventDefault()

    const idMascota = toValidId(asignacionForm.idMascota)
    const idServicio = toValidId(asignacionForm.idServicio)

    if (!idMascota || !idServicio) {
      setErrorMessage('Selecciona mascota y servicio.')
      return
    }

    try {
      setSavingAsignacion(true)
      setErrorMessage('')
      setSuccessMessage('')
      await asignacionesService.asignarServicio(idMascota, idServicio)
      setAsignacionForm(initialAsignacionForm)
      setSuccessMessage('Asignacion creada.')
      await loadData()
    } catch (error) {
      setErrorMessage(getUserFriendlyError(error))
    } finally {
      setSavingAsignacion(false)
    }
  }

  const handleDeleteAsignacion = async (asignacion) => {
    const key = `${asignacion.idMascota}-${asignacion.idServicio}-${asignacion.idMascotaServicio || 'x'}`

    try {
      setRemovingId(key)
      setErrorMessage('')
      setSuccessMessage('')

      if (asignacion.idMascotaServicio) {
        await asignacionesService.removerAsignacion(asignacion.idMascotaServicio)
      } else {
        await asignacionesService.removerServicio(asignacion.idMascota, asignacion.idServicio)
      }

      setSuccessMessage('Asignacion eliminada.')
      await loadData()
    } catch (error) {
      setErrorMessage(getUserFriendlyError(error))
    } finally {
      setRemovingId('')
    }
  }

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold text-slate-900">Servicios y mascotas-servicios</h2>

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
      {warningMessage && (
        <p className="rounded border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-700">
          Aviso: {warningMessage}
        </p>
      )}

      <form className="grid gap-3 rounded border border-slate-300 p-4 md:grid-cols-3" onSubmit={handleSubmitServicio}>
        <label className="text-sm md:col-span-2">
          Descripcion
          <input
            className="mt-1 w-full rounded border border-slate-300 px-2 py-2"
            name="descripcion"
            onChange={handleServiceField}
            required
            value={serviceForm.descripcion}
          />
        </label>

        <label className="text-sm">
          Precio
          <input
            className="mt-1 w-full rounded border border-slate-300 px-2 py-2"
            min="0"
            name="precio"
            onChange={handleServiceField}
            required
            step="0.01"
            type="number"
            value={serviceForm.precio}
          />
        </label>

        <div className="flex gap-2 md:col-span-3">
          <button
            className="rounded bg-slate-900 px-3 py-2 text-sm text-white disabled:opacity-60"
            disabled={savingServicio}
            type="submit"
          >
            {savingServicio ? 'Guardando...' : serviceForm.idServicio ? 'Actualizar' : 'Crear'}
          </button>
          {serviceForm.idServicio && (
            <button
              className="rounded border border-slate-300 px-3 py-2 text-sm"
              onClick={resetServicioForm}
              type="button"
            >
              Cancelar
            </button>
          )}
        </div>
      </form>

      {loading ? (
        <p className="text-sm text-slate-600">Cargando servicios y asignaciones...</p>
      ) : (
        <>
          <div className="overflow-x-auto rounded border border-slate-300">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-100 text-left">
                <tr>
                  <th className="px-3 py-2">Servicio</th>
                  <th className="px-3 py-2">Precio</th>
                  <th className="px-3 py-2">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {servicios.length === 0 ? (
                  <tr>
                    <td className="px-3 py-2 text-slate-600" colSpan={3}>
                      No hay servicios registrados.
                    </td>
                  </tr>
                ) : (
                  servicios.map((servicio) => (
                    <tr key={servicio.idServicio} className="border-t border-slate-200">
                      <td className="px-3 py-2">{servicio.descripcion}</td>
                      <td className="px-3 py-2">{formatCurrency(servicio.precio)}</td>
                      <td className="px-3 py-2">
                        <div className="flex gap-2">
                          <button
                            className="rounded border border-slate-300 px-2 py-1"
                            onClick={() => handleEditServicio(servicio)}
                            type="button"
                          >
                            Editar
                          </button>
                          <button
                            className="rounded border border-rose-300 px-2 py-1 text-rose-700"
                            onClick={() => handleDeleteServicio(servicio)}
                            type="button"
                          >
                            Eliminar
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <form className="grid gap-3 rounded border border-slate-300 p-4 md:grid-cols-3" onSubmit={handleAsignar}>
            <label className="text-sm">
              Mascota
              <select
                className="mt-1 w-full rounded border border-slate-300 px-2 py-2"
                name="idMascota"
                onChange={handleAsignacionField}
                required
                value={asignacionForm.idMascota}
              >
                <option value="">Selecciona</option>
                {mascotas.map((mascota) => (
                  <option key={mascota.idMascota} value={mascota.idMascota}>
                    {mascota.nombre}
                  </option>
                ))}
              </select>
            </label>

            <label className="text-sm md:col-span-2">
              Servicio
              <select
                className="mt-1 w-full rounded border border-slate-300 px-2 py-2"
                name="idServicio"
                onChange={handleAsignacionField}
                required
                value={asignacionForm.idServicio}
              >
                <option value="">Selecciona</option>
                {servicios.map((servicio) => (
                  <option key={servicio.idServicio} value={servicio.idServicio}>
                    {servicio.descripcion}
                  </option>
                ))}
              </select>
            </label>

            <div className="md:col-span-3">
              <button
                className="rounded bg-slate-900 px-3 py-2 text-sm text-white disabled:opacity-60"
                disabled={savingAsignacion || Boolean(warningMessage)}
                type="submit"
              >
                {savingAsignacion ? 'Guardando...' : 'Asignar servicio'}
              </button>
            </div>
          </form>

          <div className="overflow-x-auto rounded border border-slate-300">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-100 text-left">
                <tr>
                  <th className="px-3 py-2">Mascota</th>
                  <th className="px-3 py-2">Servicio</th>
                  <th className="px-3 py-2">Precio</th>
                  <th className="px-3 py-2">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {asignaciones.length === 0 ? (
                  <tr>
                    <td className="px-3 py-2 text-slate-600" colSpan={4}>
                      Sin asignaciones registradas.
                    </td>
                  </tr>
                ) : (
                  asignaciones.map((asignacion) => {
                    const key = `${asignacion.idMascota}-${asignacion.idServicio}-${asignacion.idMascotaServicio || 'x'}`
                    return (
                      <tr key={key} className="border-t border-slate-200">
                        <td className="px-3 py-2">{asignacion.mascotaNombre}</td>
                        <td className="px-3 py-2">{asignacion.servicioDescripcion}</td>
                        <td className="px-3 py-2">{formatCurrency(asignacion.precio)}</td>
                        <td className="px-3 py-2">
                          <button
                            className="rounded border border-rose-300 px-2 py-1 text-rose-700"
                            disabled={removingId === key}
                            onClick={() => handleDeleteAsignacion(asignacion)}
                            type="button"
                          >
                            {removingId === key ? 'Eliminando...' : 'Eliminar'}
                          </button>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  )
}
