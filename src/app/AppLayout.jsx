import { NavLink, Outlet } from 'react-router-dom'

const NAV_ITEMS = [
  { label: 'Mascotas', to: '/mascotas' },
  { label: 'Clientes/Direcciones', to: '/clientes/direcciones' },
  { label: 'Servicios/Mascotas-Servicios', to: '/servicios/mascotas-servicios' },
]

export function AppLayout() {
  return (
    <div className="mx-auto min-h-screen w-full max-w-6xl px-4 py-6">
      <header className="rounded border border-slate-300 bg-white p-4">
        <h1 className="text-2xl font-semibold text-slate-900">Mascotas Examen</h1>
        <nav className="mt-3 flex flex-wrap gap-2">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `rounded px-3 py-2 text-sm ${
                  isActive
                    ? 'bg-slate-900 text-white'
                    : 'border border-slate-300 text-slate-700 hover:bg-slate-100'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </header>

      <main className="mt-4 rounded border border-slate-300 bg-white p-4">
        <Outlet />
      </main>
    </div>
  )
}
