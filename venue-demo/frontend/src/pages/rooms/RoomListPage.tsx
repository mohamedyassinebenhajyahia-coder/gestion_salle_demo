import { useEffect, useState } from 'react'
import { Card } from 'primereact/card'
import { DataTable } from 'primereact/datatable'
import { Column } from 'primereact/column'
import { roomsApi } from '../../api/rooms.api'
import { Room } from '../../types'

export default function RoomListPage() {
  const [rooms, setRooms] = useState<Room[]>([])

  useEffect(() => {
    (async () => setRooms(await roomsApi.list()))()
  }, [])

  return (
    <div className="flex flex-column gap-3">
      <h2 style={{ margin: 0 }}>Salles</h2>
      <Card>
        <DataTable value={rooms} responsiveLayout="scroll">
          <Column field="name" header="Nom" />
          <Column field="address" header="Adresse" />
          <Column field="capacity" header="Capacité" />
          <Column header="Prix base" body={(r) => `${r.basePrice.toLocaleString()} TND`} />
          <Column header="Caution" body={(r) => `${r.depositDefault.toLocaleString()} TND`} />
          <Column header="Active" body={(r) => (r.active ? 'Oui' : 'Non')} />
        </DataTable>
      </Card>
    </div>
  )
}
