import { useEffect, useState } from 'react'
import { Card } from 'primereact/card'
import { Dropdown } from 'primereact/dropdown'
import { InputText } from 'primereact/inputtext'
import { Calendar } from 'primereact/calendar'
import { Button } from 'primereact/button'
import { useNavigate } from 'react-router-dom'
import { roomsApi } from '../../api/rooms.api'
import { customersApi } from '../../api/customers.api'
import { bookingsApi } from '../../api/bookings.api'
import { Customer, Room } from '../../types'

export default function BookingCreatePage() {
  const nav = useNavigate()
  const [rooms, setRooms] = useState<Room[]>([])
  const [customers, setCustomers] = useState<Customer[]>([])
  const [roomId, setRoomId] = useState<number | null>(null)
  const [customerId, setCustomerId] = useState<number | null>(null)
  const [start, setStart] = useState<Date | null>(new Date())
  const [end, setEnd] = useState<Date | null>(new Date(Date.now() + 6 * 60 * 60 * 1000))
  const [totalPrice, setTotalPrice] = useState<number>(0)
  const [depositAmount, setDepositAmount] = useState<number>(0)
  const [notes, setNotes] = useState<string>('')

  useEffect(() => {
    (async () => {
      const r = await roomsApi.list()
      const c = await customersApi.list()
      setRooms(r); setCustomers(c)
      if (r[0]) { setRoomId(r[0].id); setTotalPrice(r[0].basePrice); setDepositAmount(r[0].depositDefault) }
      if (c[0]) setCustomerId(c[0].id)
    })()
  }, [])

  const onRoomChange = (id: number) => {
    setRoomId(id)
    const r = rooms.find(x => x.id === id)
    if (r) { setTotalPrice(r.basePrice); setDepositAmount(r.depositDefault) }
  }

  const save = async () => {
    if (!roomId || !customerId || !start || !end) return
    const created = await bookingsApi.create({
      roomId, customerId,
      start: toLocalDateTimeString(start),
      end: toLocalDateTimeString(end),
      status: 'OPTION',
      totalPrice,
      depositAmount,
      notes
    })
    nav(`/bookings/${created.id}`)
  }

  return (
    <div className="flex flex-column gap-3">
      <h2 style={{ margin: 0 }}>Nouvelle réservation</h2>
      <Card>
        <div className="grid">
          <div className="col-12 md:col-6">
            <label className="muted">Salle</label>
            <Dropdown value={roomId} options={rooms.map(r => ({ label: r.name, value: r.id }))} onChange={(e) => onRoomChange(e.value)} className="w-full" />
          </div>
          <div className="col-12 md:col-6">
            <label className="muted">Client</label>
            <Dropdown value={customerId} options={customers.map(c => ({ label: `${c.fullName} (${c.phone ?? ''})`, value: c.id }))} onChange={(e) => setCustomerId(e.value)} className="w-full" />
          </div>
          <div className="col-12 md:col-6">
            <label className="muted">Début</label>
            <Calendar value={start} onChange={(e) => setStart(e.value as any)} showTime hourFormat="24" className="w-full" />
          </div>
          <div className="col-12 md:col-6">
            <label className="muted">Fin</label>
            <Calendar value={end} onChange={(e) => setEnd(e.value as any)} showTime hourFormat="24" className="w-full" />
          </div>
          <div className="col-12 md:col-4">
            <label className="muted">Total (TND)</label>
            <InputText value={String(totalPrice)} onChange={(e) => setTotalPrice(Number(e.target.value))} className="w-full" />
          </div>
          <div className="col-12 md:col-4">
            <label className="muted">Caution (TND)</label>
            <InputText value={String(depositAmount)} onChange={(e) => setDepositAmount(Number(e.target.value))} className="w-full" />
          </div>
          <div className="col-12 md:col-4">
            <label className="muted">Notes</label>
            <InputText value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full" />
          </div>
        </div>
        <div className="flex justify-content-end gap-2 mt-3">
          <Button label="Annuler" severity="secondary" onClick={() => nav('/bookings')} />
          <Button label="Créer" icon="pi pi-check" onClick={save} />
        </div>
      </Card>
    </div>
  )
}
function toLocalDateTimeString(end: Date) {
  throw new Error('Function not implemented.')
}

