import { useEffect, useState } from 'react'
import { Card } from 'primereact/card'
import { DataTable } from 'primereact/datatable'
import { Column } from 'primereact/column'
import { InputText } from 'primereact/inputtext'
import { Dropdown } from 'primereact/dropdown'
import { Button } from 'primereact/button'
import { useNavigate } from 'react-router-dom'
import { bookingsApi } from '../../api/bookings.api'
import { BookingCalendarItem, BookingStatus } from '../../types'
import { useRoomsStore } from '../../app/stores/roomsStore'

export default function BookingListPage() {
  const nav = useNavigate()
  const { selectedRoomId } = useRoomsStore()
  const [items, setItems] = useState<BookingCalendarItem[]>([])
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<BookingStatus | ''>('')

  const load = async () => {
    const data = await bookingsApi.list({
      roomId: selectedRoomId ?? undefined,
      status: status || undefined,
      search: search || undefined
    })
    setItems(data)
  }

  useEffect(() => { load() }, [selectedRoomId]) // eslint-disable-line

  return (
    <div className="flex flex-column gap-3">
      <div className="flex flex-wrap gap-2 align-items-center">
        <h2 style={{ margin: 0 }}>Réservations</h2>
        <div className="ml-auto flex gap-2">
          <Button label=" Réservation" icon="pi pi-plus" onClick={() => nav('/bookings/new')} />
        </div>
      </div>

      <Card>
        <div className="flex flex-wrap gap-2 align-items-center mb-3">
          <span className="p-input-icon-left">
            <i style={{ marginLeft: 5 }} className="pi pi-search" />
            <InputText value={search} onChange={(e) => setSearch(e.target.value)} placeholder="   Rechercher client..." />
          </span>
          <Dropdown value={status} options={[
            { label: 'Tous statuts', value: '' },
            { label: 'Option', value: 'OPTION' },
            { label: 'Confirmée', value: 'CONFIRMED' },
            { label: 'Payée', value: 'PAID' },
            { label: 'Annulée', value: 'CANCELLED' }
          ]} onChange={(e) => setStatus(e.value)} />
          <Button label="Filtrer" icon="pi pi-filter" onClick={load} severity="secondary" />
        </div>

        <DataTable value={items} paginator rows={10} responsiveLayout="scroll" onRowClick={(e) => nav(`/bookings/${(e.data as any).id}`)}>
          <Column field="customerName" header="Client" />
          <Column field="roomName" header="Salle" />
          <Column header="Début" body={(r) => new Date(r.start).toLocaleString('fr-FR')} />
          <Column header="Statut" body={(r) => r.status} />
          <Column header="Total" body={(r) => `${r.totalPrice.toLocaleString()} TND`} />
          <Column header="Reste" body={(r) => `${r.remainingAmount.toLocaleString()} TND`} />
        </DataTable>
      </Card>
    </div>
  )
}
