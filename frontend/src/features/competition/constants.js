export const LEVEL_OPTIONS = ['Nasional', 'Internasional'];

export const STATUS_FILTERS = [
  { value: 'aktif', label: 'Akan Datang & Berlangsung' },
  { value: 'selesai', label: 'Selesai' },
  { value: 'semua', label: 'Semua' },
];

export const STATUS_STYLE = {
  'Akan Datang': 'bg-green-100 text-green-800',
  Berlangsung: 'bg-amber-100 text-amber-800',
  Selesai: 'bg-gray-100 text-gray-700',
};

const dateFormatter = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

export const formatDate = (value) => {
  if (!value) return '-';
  const date = new Date(String(value).slice(0, 10) + 'T00:00:00');
  if (Number.isNaN(date.getTime())) return String(value).slice(0, 10);
  return dateFormatter.format(date);
};

export const formatDateRange = (start, end) => {
  if (!start && !end) return '-';
  if (!end || String(start).slice(0, 10) === String(end).slice(0, 10)) {
    return formatDate(start);
  }
  return `${formatDate(start)} - ${formatDate(end)}`;
};

export const toDateInputValue = (value) => {
  if (!value) return '';
  return String(value).slice(0, 10);
};
