import { createCrudService } from './crudFactory'

const baseService = createCrudService('/mascotas')

function normalizeSexo(value) {
  if (value === 'Macho') return 'M'
  if (value === 'Hembra') return 'F'
  return value
}

function normalizeMascotaPayload(payload) {
  const clienteId = Number(payload?.cliente?.idCliente ?? payload.idCliente)

  return {
    nombre: payload.nombre,
    tipo: payload.tipo,
    edad: Number(payload.edad),
    sexo: normalizeSexo(payload.sexo),
    enPeligro: Boolean(payload.enPeligro),
    cliente: {
      idCliente: clienteId,
    },
  }
}

export const mascotasService = {
  ...baseService,
  create(payload) {
    return baseService.create(normalizeMascotaPayload(payload))
  },
  update(id, payload) {
    return baseService.update(id, normalizeMascotaPayload(payload))
  },
}
