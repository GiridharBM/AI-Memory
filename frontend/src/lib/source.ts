/** File name only. Full paths contain the person's account name, so they stay off the screen. */
export function sourceName(source: string | null | undefined): string {
  if (!source) return 'Unknown source'
  const parts = source.split(/[\\/]/).filter(Boolean)
  return parts[parts.length - 1] ?? source
}
