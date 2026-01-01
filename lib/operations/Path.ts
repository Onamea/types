import { type Id, type IdentityKey, isId, isIdentityKey } from "./Identity.ts"
import isString from "../utils/isString.ts"

export type PathString = string
export type Path = (IdentityKey | Id)[]

export const parsePathString = (pathString: PathString): Path => {
  const path = pathString.split("/")
  if (isPath(path) === false) {
    throw new Error("Invalid PathString")
  }
  return path as Path
}

export const isPathString = (value: unknown): value is PathString => {
  if (isString(value) === false) return false
  try {
    parsePathString(value)
    return true
  } catch {
    return false
  }
}

export const toPathString = (path: Path): PathString => {
  return path.join("/")
}

export const isPath = (value: unknown): value is Path => {
  if (Array.isArray(value) === false) return false
  return value.every(segment => isIdentityKey(segment) || isId(segment))
}