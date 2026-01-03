import { type Id, type IdentityKey, isId, isIdentityKey } from "./Identity.ts"
import isString from "../utils/isString.ts"
import { isFingerprintedName, type FingerprintedName } from "../../Name.ts"

type UniqueSegment = IdentityKey | FingerprintedName
type PathSegment = UniqueSegment | Id
export type PathString = string
export type Path = [UniqueSegment, ...PathSegment[]]

const isUniqueSegment = (value: unknown): value is UniqueSegment => {
  return isIdentityKey(value) || isFingerprintedName(value)
}

const isPathSegment = (value: unknown): value is PathSegment => {
  return isUniqueSegment(value) || isId(value)
}

export const parsePathString = (pathString: PathString): Path => {
  const path = pathString.split("/").filter(segment => segment !== "")
  if (isPath(path) === false) {
    throw new Error(`Invalid PathString: ${ pathString }`)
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
  if (Array.isArray(value) === false || value.length === 0) return false
  if (isUniqueSegment(value[0]) === false) return false
  return value.every(segment => isPathSegment(segment))
}