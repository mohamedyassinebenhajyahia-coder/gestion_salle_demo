import { useState } from 'react'
import { Card } from 'primereact/card'
import { InputText } from 'primereact/inputtext'
import { Password } from 'primereact/password'
import { Button } from 'primereact/button'
import { authApi } from '../api/auth.api'
import { authStore } from '../app/stores/authStore'
import { useNavigate } from 'react-router-dom'

export default function LoginPage() {
  const nav = useNavigate()
  const [username, setUsername] = useState('admin')
  const [password, setPassword] = useState('admin')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const onSubmit = async () => {
    setLoading(true); setError(null)
    try {
      const res = await authApi.login(username, password)
      authStore.login(res.token)
      nav('/dashboard')
    } catch (e: any) {
      setError('Login impossible (vérifie le backend).')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card title="Connexion (démo)">
      <div className="flex flex-column gap-3">
        <div>
          <label className="muted">Utilisateur</label>
          <InputText value={username} onChange={(e) => setUsername(e.target.value)} className="w-full" />
        </div>
        <div>
          <label className="muted">Mot de passe</label>
          <Password value={password} onChange={(e) => setPassword(e.target.value)} toggleMask feedback={false} className="w-full" inputClassName="w-full" />
        </div>
        {error && <small style={{ color: 'crimson' }}>{error}</small>}
        <Button label="Se connecter" icon="pi pi-sign-in" loading={loading} onClick={onSubmit} />
        <small className="muted">Astuce: cette démo accepte n'importe quel login/mot de passe non vides.</small>
      </div>
    </Card>
  )
}
