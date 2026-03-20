export function getUserFriendlyError(error) {
  if (!error) {
    return 'Error inesperado.'
  }

  if (error.message) {
    return error.message
  }

  if (error.status === 404) {
    return 'No se encontro la informacion solicitada.'
  }

  if (error.status >= 500) {
    return 'El servidor tuvo un problema. Intenta nuevamente en unos segundos.'
  }

  return error.message || 'No fue posible completar la operacion.'
}
