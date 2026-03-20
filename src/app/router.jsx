import { Navigate, createBrowserRouter } from 'react-router-dom'
import { AppLayout } from './AppLayout'
import { MascotasRoute } from '../routes/MascotasRoute'
import { ClientesDireccionesRoute } from '../routes/ClientesDireccionesRoute'
import { ServiciosMascotasServiciosRoute } from '../routes/ServiciosMascotasServiciosRoute'

export const appRouter = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <Navigate replace to="/mascotas" /> },
      { path: 'mascotas', element: <MascotasRoute /> },
      { path: 'clientes/direcciones', element: <ClientesDireccionesRoute /> },
      {
        path: 'servicios/mascotas-servicios',
        element: <ServiciosMascotasServiciosRoute />,
      },
      { path: '*', element: <Navigate replace to="/mascotas" /> },
    ],
  },
])
