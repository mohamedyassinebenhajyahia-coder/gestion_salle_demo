import { useEffect, useMemo, useState } from 'react'
import { Card } from 'primereact/card'
import { Dropdown } from 'primereact/dropdown'
import { Chart } from 'primereact/chart'
import { dashboardApi } from '../api/dashboard.api'
import { DashboardMode, MonthPoint, Summary } from '../types'
import { useRoomsStore } from '../app/stores/roomsStore'

function monthLabel(m: number) {
  return ['Jan','Fév','Mar','Avr','Mai','Juin','Juil','Août','Sep','Oct','Nov','Déc'][m-1]
}

export default function DashboardPage() {
  const { selectedRoomId } = useRoomsStore()
  const yearNow = new Date().getFullYear()
  const [year, setYear] = useState(yearNow)
  const [mode, setMode] = useState<DashboardMode>('RECEIVED')
  const [summary, setSummary] = useState<Summary | null>(null)
  const [rev, setRev] = useState<MonthPoint[]>([])
  const [occ, setOcc] = useState<MonthPoint[]>([])

  useEffect(() => {
    (async () => {
      const s = await dashboardApi.summary(selectedRoomId, year, null, mode)
      const r = await dashboardApi.revenueByMonth(selectedRoomId, year, mode)
      const o = await dashboardApi.occupancyByMonth(selectedRoomId, year)
      setSummary(s); setRev(r); setOcc(o)
    })()
  }, [selectedRoomId, year, mode])

  const revenueChart = useMemo(() => ({
    labels: rev.map(p => monthLabel(p.month)),
    datasets: [{ label: mode === 'RECEIVED' ? 'Revenus encaissés (TND)' : 'Revenus réservés (TND)', data: rev.map(p => p.value) }]
  }), [rev, mode])

  const occChart = useMemo(() => ({
    labels: occ.map(p => monthLabel(p.month)),
    datasets: [{ label: '% de location', data: occ.map(p => Math.round(((p.rate ?? 0) * 100) * 10) / 10) }]
  }), [occ])

  return (
    <div className="flex flex-column gap-3">
      <div className="flex flex-wrap gap-2 align-items-center">
        <h2 style={{ margin: 0 }}>Dashboard</h2>
        <div className="flex gap-2 ml-auto">
          <Dropdown value={year} options={[yearNow-1, yearNow, yearNow+1].map(y => ({ label: String(y), value: y }))} onChange={(e) => setYear(e.value)} />
          <Dropdown value={mode} options={[
            { label: 'Encaissé', value: 'RECEIVED' },
            { label: 'Réservé', value: 'BOOKED' }
          ]} onChange={(e) => setMode(e.value)} />
        </div>
      </div>

      <div className="grid">
        <div className="col-12 md:col-3">
          <div className="card">
            <div className="muted">Revenu ({mode === 'RECEIVED' ? 'encaissé' : 'réservé'})</div>
            <div style={{ fontSize: 28, fontWeight: 800 }}>{summary?.revenue?.toLocaleString()} TND</div>
          </div>
        </div>
        <div className="col-12 md:col-3">
          <div className="card">
            <div className="muted">Taux d'occupation (année)</div>
            <div style={{ fontSize: 28, fontWeight: 800 }}>{Math.round((summary?.occupancyRate ?? 0) * 100)}%</div>
          </div>
        </div>
        <div className="col-12 md:col-3">
          <div className="card">
            <div className="muted">Réservations</div>
            <div style={{ fontSize: 28, fontWeight: 800 }}>{summary?.bookingsCount ?? 0}</div>
          </div>
        </div>
        <div className="col-12 md:col-3">
          <div className="card">
            <div className="muted">Impayés (reste à payer)</div>
            <div style={{ fontSize: 28, fontWeight: 800 }}>{summary?.unpaidTotal?.toLocaleString()} TND</div>
          </div>
        </div>
      </div>

      <div className="grid">
        <div className="col-12 lg:col-6">
          <Card title="Revenus par mois">
            <Chart type="bar" data={revenueChart} />
          </Card>
        </div>
        <div className="col-12 lg:col-6">
          <Card title="% de location par mois (jours)">
            <Chart type="line" data={occChart} />
          </Card>
        </div>
      </div>

      <div className="muted">
        <small>Note: le taux d’occupation est calculé par jours (MVP).</small>
      </div>
    </div>
  )
}
