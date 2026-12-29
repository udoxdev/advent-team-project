export function validateWish({ name, text }) {
  const e = {}
  if (name.trim().length < 2) e.name = 'Імʼя — щонайменше 2 літери'
  if (text.trim().length < 5) e.text = 'Побажання — щонайменше 5 символів'
  if (text.length > 200) e.text = 'Не більше 200 символів'
  return e
}
