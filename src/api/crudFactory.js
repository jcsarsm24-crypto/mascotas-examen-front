import { http } from './http'

function ensureArray(data) {
  if (Array.isArray(data)) {
    return data
  }

  if (data === null || data === undefined) {
    return []
  }

  return [data]
}

export function createCrudService(resource) {
  return {
    list(params) {
      return http
        .get(resource, { params })
        .then((response) => ensureArray(response.data))
    },
    getById(id) {
      return http.get(`${resource}/${id}`).then((response) => response.data)
    },
    create(payload) {
      return http.post(resource, payload).then((response) => response.data)
    },
    update(id, payload) {
      return http.put(`${resource}/${id}`, payload).then((response) => response.data)
    },
    remove(id) {
      return http.delete(`${resource}/${id}`).then((response) => response.data)
    },
  }
}
