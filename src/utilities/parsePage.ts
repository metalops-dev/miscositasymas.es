export function parsePage(value: string | string[] | null | undefined): number | null {
  if (value === undefined || value === null) return 1
  if (typeof value !== 'string' || !/^[1-9]\d*$/.test(value)) return null
  const page = Number(value)
  return Number.isSafeInteger(page) ? page : null
}
