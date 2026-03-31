const TIMEZONE = "Asia/Tashkent"
const WORK_START_HOUR = 1
const WORK_END_HOUR = 23

export function isWorkingHours(): boolean {
  const now = new Date()
  const tashkentTime = new Date(now.toLocaleString("en-US", { timeZone: TIMEZONE }))
  const hour = tashkentTime.getHours()
  return hour >= WORK_START_HOUR && hour < WORK_END_HOUR
}

export function getFormattedWorkHours(): string {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  })

  const start = new Date()
  start.setHours(WORK_START_HOUR, 0, 0, 0)

  const end = new Date()
  end.setHours(WORK_END_HOUR, 0, 0, 0)

  return `${formatter.format(start)} to ${formatter.format(end)}`
}
