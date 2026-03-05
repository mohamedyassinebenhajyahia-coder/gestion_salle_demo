import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import interactionPlugin from '@fullcalendar/interaction'

import { Dialog } from 'primereact/dialog'
import { Dropdown } from 'primereact/dropdown'
import { InputText } from 'primereact/inputtext'
import { Button } from 'primereact/button'
import { bookingsApi } from '../api/bookings.api'
import { customersApi } from '../api/customers.api'
import { roomsApi } from '../api/rooms.api'
import { documentsApi } from '../api/documents.api'
import { Customer, Room, BookingCalendarItem, BookingStatus } from '../types'
import { useRoomsStore } from '../app/stores/roomsStore'



function toLocalDateTimeString(d: Date) {
  const pad = (n: number) => String(n).padStart(2, '0')
  const yyyy = d.getFullYear()
  const mm = pad(d.getMonth() + 1)
  const dd = pad(d.getDate())
  const hh = pad(d.getHours())
  const mi = pad(d.getMinutes())
  const ss = pad(d.getSeconds())
  return `${yyyy}-${mm}-${dd}T${hh}:${mi}:${ss}`
}

type Slot = 'SLOT_15_19' | 'SLOT_21_01'

type CustomerMode = 'EXISTING' | 'NEW'

type CreateForm = {
  roomId: number | null

  customerMode: CustomerMode
  customerId: number | null

  // Nouveau client
  fullName: string
  phone: string
  cin: string
  email: string

  day: Date | null
  slot: Slot
  totalPrice: number
  depositAmount: number
  notes: string
}

function computeStartEnd(day: Date, slot: Slot) {
  const start = new Date(day)
  const end = new Date(day)

  if (slot === 'SLOT_15_19') {
    start.setHours(15, 0, 0, 0)
    end.setHours(19, 0, 0, 0)
  } else {
    start.setHours(21, 0, 0, 0)
    end.setHours(1, 0, 0, 0)
    end.setDate(end.getDate() + 1) // lendemain
  }
  return { start, end }
}

function statusColor(status: BookingStatus) {
  switch (status) {
    case 'CONFIRMED': return '#16a34a' // ✅ vert
    case 'OPTION': return '#f59e0b'    // ✅ orange
    // si tu gardes PAID, tu peux le laisser vert aussi, ou une autre couleur
    case 'PAID': return '#16a34a'
    default: return '#6b7280'
  }
}

function slotLabelFromStartIso(startIso: string) {
  const h = new Date(startIso).getHours()
  return h < 20 ? '15-19' : '21-01'
}



export default function CalendarPage() {
  const nav = useNavigate()
  //const { selectedRoomId } = useRoomsStore()
  const [range, setRange] = useState<{ from: string; to: string } | null>(null)
  const [rooms, setRooms] = useState<Room[]>([])
  const [selectedRoomId, setSelectedRoomId] = useState<number | null>(null)
  const [customers, setCustomers] = useState<Customer[]>([])
  const [items, setItems] = useState<BookingCalendarItem[]>([])

  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [form, setForm] = useState<CreateForm>({
    roomId: null,
  
    customerMode: 'EXISTING',
    customerId: null,
  
    fullName: '',
    phone: '',
    cin: '',
    email: '',
  
    day: null,
    slot: 'SLOT_15_19',
    totalPrice: 0,
    depositAmount: 0,
    notes: ''
  })

  useEffect(() => {
    const loadRooms = async () => {
      const data = await roomsApi.list()
      setRooms(data)
      if (!selectedRoomId && data.length) setSelectedRoomId(data[0].id)
    }
    loadRooms()
  }, [])
  useEffect(() => {
    if (selectedRoomId && range) {
      loadRange(range.from, range.to)
    }
  }, [selectedRoomId])
  const events = useMemo(() => {
    return items
      .filter(i => i.status !== 'CANCELLED') // supprimé du calendrier
      .map((i) => {
        const bg = statusColor(i.status)
  
        const start = new Date(i.start)
  
        // ⚠️ IMPORTANT : Pour l'affichage, on force un "end" sur le même jour que start
        // pour éviter l'affichage multi-jours dans dayGridMonth
        let end = new Date(i.end)
  
        const sameDay = start.toDateString() === end.toDateString()
        if (!sameDay) {
          // on "coupe" à 23:59 du même jour pour l'affichage
          end = new Date(start)
          end.setHours(23, 59, 0, 0)
        }
  
        return {
          id: String(i.id),
          title: `${i.customerName ?? ''} • ${i.roomName ?? ''} `,
          start,
          end,
          allDay: false,
          backgroundColor: bg,
          borderColor: bg,
          textColor: '#fff',
          extendedProps: {
            status: i.status,
            // on garde les vrais horaires en props (utile popup)
            realStart: i.start,
            realEnd: i.end,
          },
        }
      })
  }, [items])

  const loadRange = async (fromIso: string, toIso: string) => {
    if (!selectedRoomId) return
    const data = await bookingsApi.calendar(selectedRoomId, fromIso, toIso)
    setItems(data.filter(x => x.status !== 'CANCELLED'))
  }

  const onDateClick = (arg: any) => {
    setError(null)
    const day = new Date(arg.date)
    day.setHours(0, 0, 0, 0)

    const roomFallback =
      rooms.find(r => r.id === (selectedRoomId ?? r.id)) ?? rooms[0]

    const roomId = selectedRoomId ?? (roomFallback?.id ?? null)
    const customerId = customers[0]?.id ?? null

    const slot: Slot = 'SLOT_15_19'

    setForm({
      roomId,
      customerMode: 'NEW',              // ✅ par défaut on saisit le client
      customerId: customerId,
    
      fullName: '',
      phone: '',
      cin: '',
      email: '',
    
      day,
      slot,
      totalPrice: roomFallback?.basePrice ?? 0,
      depositAmount: roomFallback?.depositDefault ?? 0,
      notes: ''
    })
    setOpen(true)
  }

  const onEventClick = (arg: any) => {
    nav(`/bookings/${arg.event.id}`)
  }

  const onRoomChange = (id: number) => {
    const r = rooms.find(x => x.id === id)
    setForm(f => ({
      ...f,
      roomId: id,
      totalPrice: r?.basePrice ?? f.totalPrice,
      depositAmount: r?.depositDefault ?? f.depositAmount
    }))
  }

  const onSlotChange = (slot: Slot) => {
    setForm(f => ({ ...f, slot }))
  }

  const saveAndGenerateContract = async () => {
    setError(null)
    if (!form.roomId || !form.day) return
  
    // validation client
    if (form.customerMode === 'EXISTING') {
      if (!form.customerId) {
        setError('Choisis un client existant.')
        return
      }
    } else {
      if (!form.fullName.trim()) {
        setError('Nom du client obligatoire.')
        return
      }
      if (!form.phone.trim()) {
        setError('Téléphone obligatoire.')
        return
      }
    }
  
    setSaving(true)
  
    try {
      const { start, end } = computeStartEnd(form.day, form.slot)
  
      // 1) récupérer / créer client
      let customerId = form.customerId
  
      if (form.customerMode === 'NEW') {
        const createdCustomer = await customersApi.create({
          fullName: form.fullName.trim(),
          phone: form.phone.trim(),
          cin: form.cin.trim() || undefined,
          email: form.email.trim() || undefined,
          notes: ''
        })
        customerId = createdCustomer.id
      }
  
      if (!customerId) {
        setError('Client invalide.')
        return
      }
  
      // 2) créer réservation CONFIRMED
      const created = await bookingsApi.create({
        roomId: form.roomId,
        customerId,
        start: toLocalDateTimeString(start),
        end: toLocalDateTimeString(end),
        status: 'CONFIRMED',
        totalPrice: form.totalPrice,
        depositAmount: form.depositAmount,
        notes: form.notes
      })
  
      // 3) générer contrat PDF auto
      const doc = await documentsApi.generateContract(created.id)
  
      // 4) fermer popup
      setOpen(false)
  
      // 5) ouvrir PDF prêt à imprimer
      window.open(documentsApi.downloadUrl(doc.id), '_blank')
  
      // 6) rafraîchir mois courant
      const now = new Date()
      const from = new Date(now.getFullYear(), now.getMonth(), 1).toISOString()
      const to = new Date(now.getFullYear(), now.getMonth() + 1, 1).toISOString()
      await loadRange(from, to)
    } catch (e: any) {
      const msg = e?.response?.data?.message || 'Erreur lors de l’enregistrement.'
      setError(msg)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="flex flex-column gap-3">
      <div className="flex align-items-center justify-content-between">
        <h2 style={{ margin: 0 }}>Calendrier</h2>
        <div className="muted">
          <small>Clique sur un jour → popup réservation (15-19 ou 21-01). Clique sur un événement → détail.</small>
        </div>
      </div>

      <div className="card">
      <div className="flex justify-content-end mb-2">
  <Dropdown
    value={selectedRoomId}
    options={rooms.map(r => ({ label: r.name, value: r.id }))}
    onChange={(e) => setSelectedRoomId(e.value)}
    placeholder="Choisir une salle"
    className="w-20rem"
  />
</div>
        <FullCalendar
          plugins={[dayGridPlugin, interactionPlugin]}
          initialView="dayGridMonth"
          height="auto"
          locale="fr"
          firstDay={1}
          nextDayThreshold="02:00:00" 
          dateClick={onDateClick}
          eventClick={onEventClick}
          events={events}
          datesSet={(info) => {
            const from = toLocalDateTimeString(info.start)
            const to = toLocalDateTimeString(info.end)
            setRange({ from, to })
            loadRange(from, to)
          }}
        />
      </div>

      <Dialog
        header="Nouvelle réservation (CONFIRMED + Contrat)"
        visible={open}
        onHide={() => setOpen(false)}
        style={{ width: 'min(760px, 95vw)' }}
      >
        <div className="grid">
          <div className="col-12 md:col-6">
            <label className="muted">Salle</label>
            <Dropdown
              value={form.roomId}
              options={rooms.map(r => ({ label: r.name, value: r.id }))}
              onChange={(e) => onRoomChange(e.value)}
              className="w-full"
              placeholder="Choisir une salle"
            />
          </div>

          <div className="col-12 md:col-6">
  <label className="muted">Client</label>
  <Dropdown
    value={form.customerMode}
    options={[
      { label: 'Saisir nouveau client', value: 'NEW' },
      { label: 'Choisir client existant', value: 'EXISTING' }
    ]}
    onChange={(e) => setForm(f => ({ ...f, customerMode: e.value }))}
    className="w-full"
  />
</div>

{form.customerMode === 'EXISTING' ? (
  <div className="col-12 md:col-6">
    <label className="muted">Client existant</label>
    <Dropdown
      value={form.customerId}
      options={customers.map(c => ({ label: `${c.fullName} (${c.phone ?? ''})`, value: c.id }))}
      onChange={(e) => setForm(f => ({ ...f, customerId: e.value }))}
      className="w-full"
      filter
      placeholder="Choisir un client"
    />
  </div>
) : (
  <>
    <div className="col-12 md:col-6">
      <label className="muted">Nom & Prénom *</label>
      <InputText value={form.fullName} onChange={(e) => setForm(f => ({ ...f, fullName: e.target.value }))} className="w-full" />
    </div>
    <div className="col-12 md:col-6">
      <label className="muted">Téléphone *</label>
      <InputText value={form.phone} onChange={(e) => setForm(f => ({ ...f, phone: e.target.value }))} className="w-full" placeholder="ex: 22000000" />
    </div>
    <div className="col-12 md:col-6">
      <label className="muted">CIN</label>
      <InputText value={form.cin} onChange={(e) => setForm(f => ({ ...f, cin: e.target.value }))} className="w-full" />
    </div>
    <div className="col-12 md:col-6">
      <label className="muted">Email</label>
      <InputText value={form.email} onChange={(e) => setForm(f => ({ ...f, email: e.target.value }))} className="w-full" />
    </div>
  </>
)}

          <div className="col-12 md:col-6">
            <label className="muted">Jour</label>
            <InputText
              value={form.day ? form.day.toLocaleDateString('fr-FR') : ''}
              readOnly
              className="w-full"
            />
          </div>

          <div className="col-12 md:col-6">
            <label className="muted">Créneau</label>
            <Dropdown
              value={form.slot}
              options={[
                { label: '15:00 → 19:00', value: 'SLOT_15_19' },
                { label: '21:00 → 01:00', value: 'SLOT_21_01' }
              ]}
              onChange={(e) => onSlotChange(e.value)}
              className="w-full"
            />
          </div>

          <div className="col-12 md:col-4">
            <label className="muted">Total (TND)</label>
            <InputText
              value={String(form.totalPrice)}
              onChange={(e) => setForm(f => ({ ...f, totalPrice: Number(e.target.value) }))}
              className="w-full"
            />
          </div>

          <div className="col-12 md:col-4">
            <label className="muted">Avance / Caution (TND)</label>
            <InputText
              value={String(form.depositAmount)}
              onChange={(e) => setForm(f => ({ ...f, depositAmount: Number(e.target.value) }))}
              className="w-full"
            />
          </div>

          <div className="col-12 md:col-4">
            <label className="muted">Note</label>
            <InputText
              value={form.notes}
              onChange={(e) => setForm(f => ({ ...f, notes: e.target.value }))}
              className="w-full"
            />
          </div>

          {error && (
            <div className="col-12">
              <small style={{ color: 'crimson' }}>{error}</small>
            </div>
          )}
        </div>

        <div className="flex justify-content-end gap-2 mt-3">
          <Button label="Annuler" severity="secondary" onClick={() => setOpen(false)} />
          <Button
            label="Enregistrer + Contrat PDF"
            icon="pi pi-file"
            loading={saving}
            onClick={saveAndGenerateContract}
          />
        </div>
      </Dialog>
    </div>
  )
}