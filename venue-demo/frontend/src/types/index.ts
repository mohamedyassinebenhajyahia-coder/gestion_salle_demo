export type Room = {
  id: number
  name: string
  address?: string
  capacity: number
  basePrice: number
  depositDefault: number
  active: boolean
}

export type Customer = {
  id: number
  fullName: string
  phone?: string
  cin?: string
  email?: string
  notes?: string
}

export type BookingStatus = 'OPTION' | 'CONFIRMED' | 'PAID' | 'CANCELLED'

export type BookingCalendarItem = {
  id: number
  title: string
  start: string
  end: string
  status: BookingStatus
  customerName: string
  roomName: string
  totalPrice: number
  remainingAmount: number
}

export type BookingDetails = {
  id: number
  room: { id: number; name: string }
  customer: { id: number; fullName: string; phone?: string }
  start: string
  end: string
  status: BookingStatus
  totalPrice: number
  depositAmount: number
  paidAmount: number
  remainingAmount: number
  notes?: string
}

export type PaymentType = 'DEPOSIT' | 'BALANCE' | 'DEPOSIT_GUARANTEE' | 'REFUND_GUARANTEE'
export type PaymentMethod = 'CASH' | 'TRANSFER' | 'CHECK' | 'CARD'

export type Payment = {
  id: number
  paidAt: string
  amount: number
  method: PaymentMethod
  paymentType: PaymentType
  reference?: string
}

export type DocItem = {
  id: number
  docType: 'QUOTE' | 'CONTRACT'
  fileName: string
  createdAt: string
}

export type ReminderLog = {
  id: number
  channel: 'WHATSAPP' | 'SMS' | 'EMAIL'
  template: 'CONFIRMATION' | 'PAYMENT_REMINDER' | 'D_MINUS_2'
  sentAt: string
  messagePreview?: string
}

export type DashboardMode = 'RECEIVED' | 'BOOKED'

export type Summary = {
  revenue: number
  occupancyRate: number
  bookingsCount: number
  unpaidTotal: number
  guaranteesToRefund: number
}

export type MonthPoint = {
  month: number
  value: number
  rate?: number
}
