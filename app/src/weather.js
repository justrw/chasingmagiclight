// Open-Meteo is free, keyless, and good enough for a per-day forecast badge
// on the calendar — no API key management to add alongside the Google one.
export async function fetchDailyForecast(lat, lng) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&daily=weathercode,temperature_2m_max,temperature_2m_min,sunrise,sunset&temperature_unit=fahrenheit&timezone=auto`
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Weather request failed (${res.status})`)
  const data = await res.json()

  const days = {}
  data.daily.time.forEach((date, i) => {
    days[date] = {
      code: data.daily.weathercode[i],
      max: data.daily.temperature_2m_max[i],
      min: data.daily.temperature_2m_min[i],
      sunrise: data.daily.sunrise[i],
      sunset: data.daily.sunset[i],
    }
  })
  return days
}

export function formatTime(isoString) {
  const d = new Date(isoString)
  let h = d.getHours()
  const m = String(d.getMinutes()).padStart(2, '0')
  const suffix = h >= 12 ? 'p' : 'a'
  h = h % 12 || 12
  return `${h}:${m}${suffix}`
}

// WMO weather codes, grouped to a small icon set.
export function weatherIcon(code) {
  if (code === 0) return '☀️'
  if ([1, 2, 3].includes(code)) return '⛅'
  if ([45, 48].includes(code)) return '🌫️'
  if ([51, 53, 55, 56, 57, 80, 81, 82].includes(code)) return '🌦️'
  if ([61, 63, 65, 66, 67].includes(code)) return '🌧️'
  if ([71, 73, 75, 77, 85, 86].includes(code)) return '❄️'
  if ([95, 96, 99].includes(code)) return '⛈️'
  return '🌡️'
}

// Local YYYY-MM-DD, matching the date keys Open-Meteo returns for the
// requested timezone. Avoids the UTC-shift bug of date.toISOString().
export function toDateKey(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}
