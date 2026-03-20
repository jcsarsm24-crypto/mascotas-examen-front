import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useClienteStore = create(
  persist(
    (set) => ({
      clienteSeleccionado: null,
      setClienteSeleccionado: (cliente) =>
        set({ clienteSeleccionado: cliente || null }),
      clearClienteSeleccionado: () => set({ clienteSeleccionado: null }),
    }),
    {
      name: 'cliente-seleccionado-storage',
    },
  ),
)
