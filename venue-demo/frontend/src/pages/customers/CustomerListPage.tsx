import { useEffect, useState } from 'react'
import { Card } from 'primereact/card'
import { DataTable } from 'primereact/datatable'
import { Column } from 'primereact/column'
import { InputText } from 'primereact/inputtext'
import { Button } from 'primereact/button'
import { useNavigate } from 'react-router-dom'
import { customersApi } from '../../api/customers.api'
import { Customer } from '../../types'

export default function CustomerListPage() {
  const nav = useNavigate()
  const [items, setItems] = useState<Customer[]>([])
  const [search, setSearch] = useState('')

  const load = async () => {
    const data = await customersApi.list(search || undefined)
    setItems(data)
  }

  useEffect(() => { load() }, []) // eslint-disable-line

  return (
    <div className="flex flex-column gap-3">
      <div className="flex flex-wrap gap-2 align-items-center">
        <h2 style={{ margin: 0 }}>Clients</h2>
      </div>

      <Card>
        <div className="flex gap-2 align-items-center mb-3">
          <span className="p-input-icon-left">
            <i className="pi pi-search" />
            <InputText value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Rechercher..." />
          </span>
          <Button label="Filtrer" icon="pi pi-filter" severity="secondary" onClick={load} />
        </div>

        <DataTable value={items} paginator rows={10} responsiveLayout="scroll" onRowClick={(e) => nav(`/customers/${(e.data as any).id}`)}>
          <Column field="fullName" header="Nom" />
          <Column field="phone" header="Téléphone" />
          <Column field="cin" header="CIN" />
          <Column field="email" header="Email" />
        </DataTable>
      </Card>
    </div>
  )
}
