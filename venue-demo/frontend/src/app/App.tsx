import { Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from './layout/AppLayout'
import AuthLayout from './layout/AuthLayout'
import RequireAuth from './guards/RequireAuth'
import LoginPage from '../pages/LoginPage'
import DashboardPage from '../pages/DashboardPage'
import CalendarPage from '../pages/CalendarPage'
import BookingListPage from '../pages/bookings/BookingListPage'
import BookingCreatePage from '../pages/bookings/BookingCreatePage'
import BookingDetailsPage from '../pages/bookings/BookingDetailsPage'
import CustomerListPage from '../pages/customers/CustomerListPage'
import CustomerDetailsPage from '../pages/customers/CustomerDetailsPage'
import RoomListPage from '../pages/rooms/RoomListPage'

export default function App() {
  return (
    <Routes>
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
      </Route>

      <Route element={<RequireAuth><AppLayout /></RequireAuth>}>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/calendar" element={<CalendarPage />} />
        <Route path="/bookings" element={<BookingListPage />} />
        <Route path="/bookings/new" element={<BookingCreatePage />} />
        <Route path="/bookings/:id" element={<BookingDetailsPage />} />
        <Route path="/customers" element={<CustomerListPage />} />
        <Route path="/customers/:id" element={<CustomerDetailsPage />} />
        <Route path="/rooms" element={<RoomListPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}
