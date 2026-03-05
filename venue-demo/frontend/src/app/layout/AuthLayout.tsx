import { Outlet } from 'react-router-dom'

export default function AuthLayout() {
  return (
    <div className="container" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center' }}>
      <div style={{ width: '100%', maxWidth: 420, margin: '0 auto' }}>
        <Outlet />
      </div>
    </div>
  )
}
