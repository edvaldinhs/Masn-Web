import type { Address, OpeningHour } from '../types/api';

const WEEKDAYS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

export function formatDate(value?: string): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long' }).format(date);
}

export function formatShortDate(value?: string): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short' }).format(date);
}

export function formatConfidence(value: number): string {
  return `${Math.round(Math.min(1, Math.max(0, value)) * 100)}%`;
}

export function formatAddress(address: Address): string {
  const parts = [
    [address.street, address.number].filter(Boolean).join(', '),
    address.complement,
    address.neighborhood,
    address.city,
    address.state,
    address.postalCode,
  ].filter(Boolean);
  return parts.length ? parts.join(' — ') : 'Endereço não informado';
}

export function weekdayLabel(day: number): string {
  return WEEKDAYS[day] ?? `Dia ${day}`;
}

export function formatOpeningHours(hours: OpeningHour[] = []): string[] {
  if (!hours.length) return ['Horários não informados'];
  return [...hours]
    .sort((a, b) => a.day - b.day)
    .map((item) => {
      if (!item.open && !item.close) return `${weekdayLabel(item.day)}: fechado`;
      return `${weekdayLabel(item.day)}: ${item.open ?? '—'} às ${item.close ?? '—'}`;
    });
}
