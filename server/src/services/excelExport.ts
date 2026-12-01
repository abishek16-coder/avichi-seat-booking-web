import ExcelJS from 'exceljs';
import { formatDate, getFilteredBookings, getSeatWiseRows, type BookingFilters } from './bookingQuery';

const PLUM = 'FF3B0036';
const OATMEAL = 'FFDDC9B0';

const HEADER_FILL: ExcelJS.Fill = {
  type: 'pattern',
  pattern: 'solid',
  fgColor: { argb: PLUM },
};

function styleHeader(sheet: ExcelJS.Worksheet): void {
  const header = sheet.getRow(1);
  header.height = 24;
  header.eachCell((cell) => {
    cell.fill = HEADER_FILL;
    cell.font = { bold: true, color: { argb: OATMEAL } };
    cell.alignment = { vertical: 'middle', horizontal: 'left' };
  });
  sheet.views = [{ state: 'frozen', ySplit: 1 }];
}

function cellText(value: ExcelJS.CellValue): string {
  if (value instanceof Date) return formatDate(value.getTime());
  if (value && typeof value === 'object' && 'text' in value) {
    return String((value as { text: unknown }).text ?? '');
  }
  if (value === null || value === undefined) return '';
  return String(value);
}

/** ExcelJS has no auto-width; approximate it from header + cell contents. */
function autoSizeColumns(sheet: ExcelJS.Worksheet): void {
  for (let index = 1; index <= sheet.columnCount; index += 1) {
    const column = sheet.getColumn(index);
    let width = String(column.header ?? '').length;
    column.eachCell({ includeEmpty: false }, (cell) => {
      width = Math.max(width, cellText(cell.value).length);
    });
    column.width = Math.min(Math.max(width + 3, 12), 55);
  }
}

export async function exportBookingsXlsx(filters: BookingFilters): Promise<Buffer> {
  const bookings = getFilteredBookings(filters);
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Avichi College of Arts and Science AC Theatre';
  workbook.created = new Date();

  const bookingSheet = workbook.addWorksheet('Bookings');
  bookingSheet.columns = [
    { header: 'S.No', key: 'sno', width: 8 },
    { header: 'Booking ID', key: 'id', width: 20 },
    { header: 'Name', key: 'name', width: 28 },
    { header: 'Phone', key: 'phone', width: 16 },
    { header: 'Seat Numbers', key: 'seats', width: 28 },
    { header: 'Category', key: 'category', width: 18 },
    { header: 'Booked On', key: 'bookedOn', width: 22 },
  ];
  bookings.forEach((booking, index) => {
    const row = bookingSheet.addRow({
      sno: index + 1,
      id: booking.id,
      name: booking.name,
      phone: booking.phone,
      seats: booking.seatNumbers.join(', '),
      category: booking.categories.join(', '),
      bookedOn: new Date(booking.created_at),
    });
    row.getCell(7).numFmt = 'yyyy-mm-dd hh:mm';
  });
  styleHeader(bookingSheet);
  autoSizeColumns(bookingSheet);

  const seatSheet = workbook.addWorksheet('Seat-wise List');
  seatSheet.columns = [
    { header: 'Seat No', key: 'seat', width: 12 },
    { header: 'Row', key: 'row', width: 8 },
    { header: 'Side', key: 'side', width: 12 },
    { header: 'Category', key: 'category', width: 16 },
    { header: 'Status', key: 'status', width: 14 },
    { header: 'Name', key: 'name', width: 28 },
    { header: 'Phone', key: 'phone', width: 16 },
  ];
  for (const { seat, booking } of getSeatWiseRows(bookings)) {
    seatSheet.addRow({
      seat: seat.id,
      row: seat.row,
      side: seat.side,
      category: seat.category,
      status: seat.status,
      name: booking.name,
      phone: booking.phone,
    });
  }
  styleHeader(seatSheet);
  autoSizeColumns(seatSheet);

  const buffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(buffer as ArrayBuffer);
}

function csvEscape(value: unknown): string {
  const text = value === null || value === undefined ? '' : String(value);
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function csvLine(values: unknown[]): string {
  return values.map(csvEscape).join(',');
}

export function exportBookingsCsv(filters: BookingFilters): string {
  const bookings = getFilteredBookings(filters);
  const lines: string[] = [];

  lines.push('BOOKINGS');
  lines.push(csvLine(['S.No', 'Booking ID', 'Name', 'Phone', 'Seat Numbers', 'Category', 'Booked On']));
  bookings.forEach((booking, index) => {
    lines.push(
      csvLine([
        index + 1,
        booking.id,
        booking.name,
        booking.phone,
        booking.seatNumbers.join(' '),
        booking.categories.join(' '),
        formatDate(booking.created_at),
      ]),
    );
  });

  lines.push('');
  lines.push('');
  lines.push('SEAT-WISE LIST');
  lines.push(csvLine(['Seat No', 'Row', 'Side', 'Category', 'Status', 'Name', 'Phone']));
  for (const { seat, booking } of getSeatWiseRows(bookings)) {
    lines.push(
      csvLine([seat.id, seat.row, seat.side, seat.category, seat.status, booking.name, booking.phone]),
    );
  }

  return `\uFEFF${lines.join('\r\n')}\r\n`;
}
