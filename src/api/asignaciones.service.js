import { http } from './http'

function isNotImplementedError(error) {
  return error?.status === 404 || error?.status === 405
}

async function runCandidateRequests(candidates, unavailableMessage) {
  let lastError = null
  let onlyMissingEndpoints = true

  for (const request of candidates) {
    try {
      return await request()
    } catch (error) {
      lastError = error
      if (isNotImplementedError(error)) {
        continue
      }

      onlyMissingEndpoints = false
      throw error
    }
  }

  if (onlyMissingEndpoints) {
    throw {
      status: 501,
      message:
        unavailableMessage ||
        'El backend actual no expone endpoints para gestionar servicios de mascotas.',
    }
  }

  throw (
    lastError || {
      status: 501,
      message:
        'El backend actual no expone endpoints para gestionar servicios de mascotas.',
    }
  )
}

function ensureArray(data) {
  if (Array.isArray(data)) {
    return data
  }

  if (data === null || data === undefined) {
    return []
  }

  return [data]
}

export const asignacionesService = {
  async listAsignaciones() {
    return runCandidateRequests(
      [
        () =>
          http
            .get('/mascotas-servicio')
            .then((response) => ensureArray(response.data)),
      ],
      'No se pudo listar asignaciones de servicios para mascotas.',
    )
  },

  async asignarServicio(idMascota, idServicio, nota = '') {
    return runCandidateRequests(
      [
        () =>
          http
            .post('/mascotas-servicio/asignar', null, {
              params: {
                mascotaId: idMascota,
                servicioId: idServicio,
                nota: nota || undefined,
              },
            })
            .then((response) => response.data),
        () =>
          http
            .post(`/mascotas/${idMascota}/servicios`, {
              idsServicios: [idServicio],
            })
            .then((response) => response.data),
      ],
      'No se pudo asignar el servicio: el backend no tiene endpoint de asignacion para mascotas.',
    )
  },

  async asignarServicios(idMascota, idsServicios) {
    const ids = [...new Set((idsServicios || []).map((id) => Number(id)).filter((id) => id > 0))]
    if (ids.length === 0) {
      return []
    }

    const results = []
    for (const idServicio of ids) {
      const result = await asignacionesService.asignarServicio(idMascota, idServicio)
      results.push(result)
    }

    return results
  },

  async removerServicio(idMascota, idServicio, idsServiciosResultantes = null) {
    return runCandidateRequests(
      [
        () =>
          http
            .get('/mascotas-servicio')
            .then((response) => ensureArray(response.data))
            .then((rows) => {
              const match = rows.find((row) => {
                const rowMascotaId = Number(
                  row?.mascota?.idMascota ?? row?.mascotaId ?? row?.idMascota,
                )
                const rowServicioId = Number(
                  row?.servicio?.idServicio ?? row?.servicioId ?? row?.idServicio,
                )

                return rowMascotaId === Number(idMascota) && rowServicioId === Number(idServicio)
              })

              const relationId = Number(
                match?.idMascotaServicio ?? match?.id ?? match?.idRelacion,
              )

              if (!Number.isInteger(relationId) || relationId <= 0) {
                throw { status: 404 }
              }

              return http
                .delete(`/mascotas-servicio/${relationId}`)
                .then((deleteResponse) => deleteResponse.data)
            }),
        () =>
          http
            .delete(`/mascotas-servicio/${idServicio}`)
            .then((response) => response.data),
        () =>
          http
            .delete(`/mascotas/${idMascota}/servicios/${idServicio}`)
            .then((response) => response.data),
        () =>
          http
            .post(`/mascotas/${idMascota}/servicios/remover`, {
              idServicio,
            })
            .then((response) => response.data),
        () =>
          http
            .delete('/mascota-servicio', {
              data: {
                idMascota,
                idServicio,
              },
            })
            .then((response) => response.data),
        () => {
          if (!Array.isArray(idsServiciosResultantes)) {
            throw { status: 405 }
          }

          return asignacionesService.asignarServicios(idMascota, idsServiciosResultantes)
        },
      ],
      'No se pudo eliminar el servicio: el backend no tiene endpoint para quitar servicios de mascotas.',
    )
  },

  async removerAsignacion(idMascotaServicio) {
    return runCandidateRequests(
      [
        () =>
          http
            .delete(`/mascotas-servicio/${idMascotaServicio}`)
            .then((response) => response.data),
      ],
      'No se pudo eliminar la asignacion seleccionada.',
    )
  },
}
