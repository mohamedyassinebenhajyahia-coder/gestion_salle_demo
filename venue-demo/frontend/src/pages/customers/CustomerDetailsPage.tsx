import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Card } from 'primereact/card'
import { customersApi } from '../../api/customers.api'
import { Customer } from '../../types'

export default function CustomerDetailsPage() {
  const { id } = useParams()
  const customerId = Number(id)
  const [c, setC] = useState<Customer | null>(null)

  useEffect(() => {
    (async () => {
      const data = await customersApi.get(customerId)
      setC(data)
    })()
  }, [customerId])

  if (!c) return <div className="muted">Chargement...</div>

  return (
    <div className="flex flex-column gap-3">
      <h2 style={{ margin: 0 }}>{c.fullName}</h2>
      <Card>
        <div className="grid">
          <div className="col-12 md:col-6">
            <div className="muted">Téléphone</div>
            <div>{c.phone ?? '-'}</div>
          </div>
          <div className="col-12 md:col-6">
            <div className="muted">CIN</div>
            <div>{c.cin ?? '-'}</div>
          </div>
          <div className="col-12 md:col-6">
            <div className="muted">Email</div>
            <div>{c.email ?? '-'}</div>
          </div>
          <div className="col-12">
            <div className="muted">Notes</div>
            <div>{c.notes ?? '-'}</div>
          </div>
        </div>
      </Card>
    </div>
  )
}
