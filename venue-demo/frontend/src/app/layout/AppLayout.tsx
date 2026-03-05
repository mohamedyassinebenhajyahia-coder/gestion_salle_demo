import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useEffect } from 'react'
import { Menubar } from 'primereact/menubar'
import { Dropdown } from 'primereact/dropdown'
import { Button } from 'primereact/button'
import { useRoomsStore } from '../stores/roomsStore'
import { authStore } from '../stores/authStore'

export default function AppLayout() {
  const nav = useNavigate()
  const { rooms, selectedRoomId, loadRooms, setSelectedRoomId } = useRoomsStore()

  useEffect(() => { loadRooms() }, [loadRooms])

  const items = [
    { label: 'Dashboard', icon: 'pi pi-chart-line', command: () => nav('/dashboard') },
    { label: 'Calendrier', icon: 'pi pi-calendar', command: () => nav('/calendar') },
    { label: 'Réservations', icon: 'pi pi-book', command: () => nav('/bookings') },
    { label: 'Clients', icon: 'pi pi-users', command: () => nav('/customers') },
    { label: 'Salles', icon: 'pi pi-building', command: () => nav('/rooms') }
  ]

  const start = <div style={{ fontWeight: 700 }}><img
  src="/logo.png"
  alt="Salle Logo"
 style={{ height: "70px" }}
/></div>

  const end = (
    <div>
      <Button icon="pi pi-sign-out" label="Logout" severity="secondary" onClick={() => { authStore.logout(); nav('/login') }} />
    </div>
  )

  return (
    <div>
      <Menubar model={items} start={start} end={end} />
      <div className="container">
        <Outlet />
      </div>
      <div className="container muted" style={{ paddingBottom: 24 }}>
        <small>Démo locale • React + PrimeReact • Spring Boot (H2)</small>
      </div>
    </div>
  )
}
