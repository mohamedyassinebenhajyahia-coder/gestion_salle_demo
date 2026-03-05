import { useCallback, useState } from 'react'
import { roomsApi } from '../../api/rooms.api'
import { Room } from '../../types'

let cachedRooms: Room[] = []
let cachedSelectedRoomId: number | null = null

export function useRoomsStore() {
  const [rooms, setRooms] = useState<Room[]>(cachedRooms)
  const [selectedRoomId, setSelectedRoomIdState] = useState<number | null>(cachedSelectedRoomId)

  const loadRooms = useCallback(async () => {
    const data = await roomsApi.list()
    cachedRooms = data
    setRooms(data)
  }, [])

  const setSelectedRoomId = useCallback((id: number | null) => {
    cachedSelectedRoomId = id
    setSelectedRoomIdState(id)
  }, [])

  return { rooms, selectedRoomId, loadRooms, setSelectedRoomId }
}
