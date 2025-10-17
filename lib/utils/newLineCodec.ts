export const encodeNewLines = (s: string): string => {
  return s.replace(/\n/g, "\\n")
}

export const decodeNewLines = (s: string): string => {
  return s.replace(/(?<!\\)(\\\\)*\\n/g, match => {
    return match.slice(0, -2) + "\n"
  })
}