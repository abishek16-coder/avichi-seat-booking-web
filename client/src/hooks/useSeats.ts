import { useMemo } from 'react'
import { useBooking } from '../context/BookingContext'
import { SEAT_ROWS, type Seat, type SeatRow } from '../types'

export type SeatRowGroup = {
  row: SeatRow
  left: Seat[]
  right: Seat[]
}

export function useSeats() {
  const booking = useBooking()

  const groupedRows = useMemo<SeatRowGroup[]>(() => {
    return SEAT_ROWS.map((row) => {
      const inRow = booking.seats.filter((seat) => String(seat.row).toUpperCase() === row)
      const left = inRow
        .filter((seat) => String(seat.side).toLowerCase() === 'left' || Number(seat.number) <= 8)
        .sort((a, b) => a.number - b.number)
      const right = inRow
        .filter((seat) => String(seat.side).toLowerCase() === 'right' && Number(seat.number) > 8)
        .sort((a, b) => a.number - b.number)
      return { row, left, right }
    })
  }, [booking.seats])

  const counts = useMemo(() => {
    let available = 0
    let booked = 0
    let held = 0
    let blocked = 0
    booking.seats.forEach((seat) => {
      const status = String(seat.status).toLowerCase()
      if (status === 'booked') booked += 1
      else if (status === 'blocked' || String(seat.category).toLowerCase() === 'blocked') blocked += 1
      else if (status === 'held') held += 1
      else available += 1
    })
    return { available, booked, held, blocked, total: booking.seats.length }
  }, [booking.seats])

  return { ...booking, groupedRows, counts }
}
