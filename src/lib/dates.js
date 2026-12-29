import { config } from '../config'

// ?all у адресі відкриває всі віконця — зручно, щоб перевіряти свою роботу
export const DEMO = new URLSearchParams(window.location.search).has('all')

// дата, коли відкривається віконце з номером id
export function openDate(id) {
  const d = new Date(config.START_DATE + 'T00:00:00')
  d.setDate(d.getDate() + id - 1)
  return d
}

export function isOpen(id) {
  return DEMO || openDate(id) <= new Date()
}

export function formatDate(d) {
  return d.toLocaleDateString('uk-UA', { day: 'numeric', month: 'long' })
}
