import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Card } from 'primereact/card'
import { Dropdown } from 'primereact/dropdown'
import { Button } from 'primereact/button'
import { TabView, TabPanel } from 'primereact/tabview'
import { DataTable } from 'primereact/datatable'
import { Column } from 'primereact/column'
import { Dialog } from 'primereact/dialog'
import { InputText } from 'primereact/inputtext'
import { Calendar } from 'primereact/calendar'
import { bookingsApi } from '../../api/bookings.api'
import { paymentsApi } from '../../api/payments.api'
import { documentsApi } from '../../api/documents.api'
import { remindersApi } from '../../api/reminders.api'
import {
  BookingDetails,
  BookingStatus,
  DocItem,
  Payment,
  PaymentMethod,
  PaymentType,
  ReminderLog
} from '../../types'

export default function BookingDetailsPage() {
  const { id } = useParams()
  const bookingId = Number(id)
  const nav = useNavigate()

  const [booking, setBooking] = useState<BookingDetails | null>(null)
  const [payments, setPayments] = useState<Payment[]>([])
  const [docs, setDocs] = useState<DocItem[]>([])
  const [reminders, setReminders] = useState<ReminderLog[]>([])

  const [payOpen, setPayOpen] = useState(false)

  // Draft statut
  const [statusDraft, setStatusDraft] = useState<BookingStatus | null>(null)

  // Draft paiement (non enregistré tant que Enregistrer n'est pas cliqué)
  const [pendingPayment, setPendingPayment] = useState(false)
  const [payAmount, setPayAmount] = useState<number>(0)
  const [payType, setPayType] = useState<PaymentType>('DEPOSIT')
  const [payMethod, setPayMethod] = useState<PaymentMethod>('CASH')
  const [payDate, setPayDate] = useState<Date>(new Date())

  const loadAll = async () => {
    const b = await bookingsApi.get(bookingId)
    setBooking(b)
    setStatusDraft(b.status)
    setPayAmount(Math.max(0, b.remainingAmount))

    const p = await paymentsApi.list(bookingId)
    setPayments(p)

    const d = await documentsApi.list(bookingId)
    setDocs(d)

    const r = await remindersApi.list(bookingId)
    setReminders(r)
  }

  useEffect(() => {
    loadAll()
  }, [bookingId]) // eslint-disable-line

  const openPaymentDialog = () => {
    if (!booking) return
    setPayAmount(Math.max(0, booking.remainingAmount))
    setPayType('DEPOSIT')
    setPayMethod('CASH')
    setPayDate(new Date())
    setPendingPayment(false)
    setPayOpen(true)
  }

  // Ici on ne sauvegarde pas encore en base
  const validatePaymentDraft = () => {
    if (!payAmount || payAmount <= 0) {
      alert('Veuillez saisir un montant valide.')
      return
    }

    setPendingPayment(true)
    setPayOpen(false)
  }

  const cancelPendingPayment = () => {
    setPendingPayment(false)
    if (booking) {
      setPayAmount(Math.max(0, booking.remainingAmount))
    }
    setPayType('DEPOSIT')
    setPayMethod('CASH')
    setPayDate(new Date())
  }

  const saveChanges = async () => {
    if (!booking) return

    try {
      // 1. Sauvegarde du statut si modifié
      if (statusDraft && statusDraft !== booking.status) {
        await bookingsApi.patchStatus(bookingId, statusDraft)
      }

      // 2. Sauvegarde du paiement seulement après clic sur Enregistrer
      if (pendingPayment) {
        await paymentsApi.create(bookingId, {
          paidAt: toLocalDateTimeString(payDate),
          amount: payAmount,
          method: payMethod,
          paymentType: payType,
          reference: ''
        })
      }

      setPendingPayment(false)
      await loadAll()
    } catch (error) {
      console.error('Erreur lors de l’enregistrement :', error)
      alert('Une erreur est survenue pendant l’enregistrement.')
    }
  }

  const genQuote = async () => {
    await documentsApi.generateQuote(bookingId)
    await loadAll()
  }

  const genContract = async () => {
    await documentsApi.generateContract(bookingId)
    await loadAll()
  }

  const sendReminder = async (template: any) => {
    await remindersApi.send(bookingId, { template, channel: 'WHATSAPP' })
    await loadAll()
  }

  if (!booking) return <div className="muted">Chargement...</div>

  return (
    <div className="flex flex-column gap-3">
      <div className="flex flex-wrap align-items-center gap-2">
        <h2 style={{ margin: 0 }}>Réservation #{booking.id}</h2>
        <div className="ml-auto flex gap-2">
          <Button
            label="Retour"
            icon="pi pi-arrow-left"
            severity="secondary"
            onClick={() => nav('/bookings')}
          />
          <Button
            label="Enregistrer"
            icon="pi pi-save"
            onClick={saveChanges}
          />
        </div>
      </div>

      <Card>
        <div className="grid">
          <div className="col-12 md:col-4">
            <div className="muted">Salle</div>
            <div style={{ fontWeight: 700 }}>{booking.room.name}</div>
          </div>

          <div className="col-12 md:col-4">
            <div className="muted">Client</div>
            <div style={{ fontWeight: 700 }}>
              {booking.customer.fullName}{' '}
              <span className="muted">({booking.customer.phone ?? ''})</span>
            </div>
          </div>

          <div className="col-12 md:col-4">
            <div className="muted">Statut</div>
            <Dropdown
              value={statusDraft}
              options={[
                { label: 'Option', value: 'OPTION' },
                { label: 'Confirmée', value: 'CONFIRMED' },
                { label: 'Payée', value: 'PAID' },
                { label: 'Annulée', value: 'CANCELLED' }
              ]}
              onChange={(e) => setStatusDraft(e.value)}
            />
          </div>

          <div className="col-12 md:col-6">
            <div className="muted">Début</div>
            <div>{new Date(booking.start).toLocaleString('fr-FR')}</div>
          </div>

          <div className="col-12 md:col-6">
            <div className="muted">Fin</div>
            <div>{new Date(booking.end).toLocaleString('fr-FR')}</div>
          </div>

          <div className="col-12 md:col-3">
            <div className="muted">Total</div>
            <div style={{ fontWeight: 800, fontSize: 20 }}>
              {booking.totalPrice.toLocaleString()} TND
            </div>
          </div>

          <div className="col-12 md:col-3">
            <div className="muted">Payé</div>
            <div style={{ fontWeight: 800, fontSize: 20 }}>
              {booking.paidAmount.toLocaleString()} TND
            </div>
          </div>

          <div className="col-12 md:col-3">
            <div className="muted">Reste</div>
            <div style={{ fontWeight: 800, fontSize: 20 }}>
              {booking.remainingAmount.toLocaleString()} TND
            </div>
          </div>

          <div className="col-12 md:col-3 flex align-items-end justify-content-end gap-2">
            <Button
              label="Encaisser"
              icon="pi pi-wallet"
              onClick={openPaymentDialog}
            />
          </div>

          {pendingPayment && (
            <div className="col-12">
              <div
                style={{
                  background: '#fff8e1',
                  border: '1px solid #f0d98c',
                  borderRadius: '8px',
                  padding: '12px',
                  marginTop: '12px'
                }}
              >
                <div style={{ fontWeight: 700, marginBottom: 6 }}>
                  Paiement en attente d’enregistrement
                </div>
                <div>
                  {payAmount.toLocaleString()} TND - {payType} - {payMethod} -{' '}
                  {new Date(payDate).toLocaleString('fr-FR')}
                </div>
                <div className="mt-2">
                  <Button
                    label="Annuler le paiement préparé"
                    severity="danger"
                    outlined
                    onClick={cancelPendingPayment}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </Card>

      <TabView>
        <TabPanel header="Paiements">
          <Card>
            <DataTable value={payments} responsiveLayout="scroll">
              <Column
                header="Date"
                body={(p) => new Date(p.paidAt).toLocaleString('fr-FR')}
              />
              <Column field="paymentType" header="Type" />
              <Column field="method" header="Méthode" />
              <Column
                header="Montant"
                body={(p) => `${p.amount.toLocaleString()} TND`}
              />
            </DataTable>
          </Card>
        </TabPanel>

        <TabPanel header="Documents">
          <Card>
            <div className="flex flex-wrap gap-2 mb-3">
              <Button label="Générer devis" icon="pi pi-file" onClick={genQuote} />
              <Button
                label="Générer contrat"
                icon="pi pi-file-edit"
                onClick={genContract}
                severity="secondary"
              />
            </div>

            <DataTable value={docs} responsiveLayout="scroll">
              <Column field="docType" header="Type" />
              <Column
                header="Date"
                body={(d) => new Date(d.createdAt).toLocaleString('fr-FR')}
              />
              <Column
                header="Action"
                body={(d) => (
                  <a
                    href={documentsApi.downloadUrl(d.id)}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Télécharger
                  </a>
                )}
              />
            </DataTable>
          </Card>
        </TabPanel>

        <TabPanel header="Rappels">
          <Card>
            <div className="flex flex-wrap gap-2 mb-3">
              <Button
                label="Confirmation"
                icon="pi pi-send"
                onClick={() => sendReminder('CONFIRMATION')}
              />
              <Button
                label="Rappel paiement"
                icon="pi pi-send"
                severity="secondary"
                onClick={() => sendReminder('PAYMENT_REMINDER')}
              />
              <Button
                label="Rappel J-2"
                icon="pi pi-send"
                severity="help"
                onClick={() => sendReminder('D_MINUS_2')}
              />
            </div>

            <DataTable value={reminders} responsiveLayout="scroll">
              <Column
                header="Date"
                body={(r) => new Date(r.sentAt).toLocaleString('fr-FR')}
              />
              <Column field="channel" header="Canal" />
              <Column field="template" header="Template" />
              <Column field="messagePreview" header="Note" />
            </DataTable>
          </Card>
        </TabPanel>
      </TabView>

      <Dialog
        header="Encaisser paiement"
        visible={payOpen}
        onHide={() => setPayOpen(false)}
        style={{ width: 'min(520px, 95vw)' }}
      >
        <div className="flex flex-column gap-3">
          <div className="grid">
            <div className="col-12 md:col-6">
              <label className="muted">Type</label>
              <Dropdown
                value={payType}
                options={[
                  { label: 'Acompte', value: 'DEPOSIT' },
                  { label: 'Solde', value: 'BALANCE' },
                  { label: 'Caution', value: 'DEPOSIT_GUARANTEE' }
                ]}
                onChange={(e) => setPayType(e.value)}
                className="w-full"
              />
            </div>

            <div className="col-12 md:col-6">
              <label className="muted">Méthode</label>
              <Dropdown
                value={payMethod}
                options={[
                  { label: 'Espèces', value: 'CASH' },
                  { label: 'Virement', value: 'TRANSFER' },
                  { label: 'Chèque', value: 'CHECK' },
                  { label: 'Carte', value: 'CARD' }
                ]}
                onChange={(e) => setPayMethod(e.value)}
                className="w-full"
              />
            </div>

            <div className="col-12 md:col-6">
              <label className="muted">Date</label>
              <Calendar
                value={payDate}
                onChange={(e) => setPayDate(e.value as Date)}
                showTime
                hourFormat="24"
                className="w-full"
              />
            </div>

            <div className="col-12 md:col-6">
              <label className="muted">Montant (TND)</label>
              <InputText
                value={String(payAmount)}
                onChange={(e) => setPayAmount(Number(e.target.value))}
                className="w-full"
              />
            </div>
          </div>

          <div className="flex justify-content-end gap-2">
            <Button
              label="Annuler"
              severity="secondary"
              onClick={() => setPayOpen(false)}
            />
            <Button
              label="Valider"
              icon="pi pi-check"
              onClick={validatePaymentDraft}
            />
          </div>
        </div>
      </Dialog>
    </div>
  )
}

function toLocalDateTimeString(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  const seconds = String(date.getSeconds()).padStart(2, '0')

  return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`
}