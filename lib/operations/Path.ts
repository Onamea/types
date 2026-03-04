import { type Id, isIdentifier } from "./Identity.ts"
import { isFingerprintDisplay, type FingerprintDisplay } from "../../Fingerprint.ts"
import findLastUnescaped from "../utils/findLastUnescaped.ts"
import splitUnescaped from "../utils/splitUnescaped.ts";

const elementTypes = {
  IDENTITY: "@",
  SUBKEY: "$",
  REFERENT: ">",
  ITEM: undefined
} as const
type ElementType = keyof typeof elementTypes
export type PathStringified = string
type ElementPrefix = Exclude<typeof elementTypes[ElementType], undefined>
type PathElement = {
  id: Id
  type: ElementType
}
type PathElements = PathElement[]
type PathElementStringified = `${ ElementPrefix }${ Id }` | Id
export type Path = {
  elements: PathElement[]
  fingerprint?: FingerprintDisplay
}

export const isElementPrefix = (value: unknown): value is ElementPrefix => {
  return Object.values(elementTypes).includes(value as ElementPrefix)
}

export const getElementTypeByElementPrefix = (prefix: ElementPrefix | undefined): ElementType => {
  const elementType = Object.entries(elementTypes).find(([, value]) => value === prefix)?.[0]
  return elementType as ElementType
}

export const stringifyPathElement = (element: PathElement): PathElementStringified => {
  const prefix = elementTypes[element.type]
  return prefix !== undefined ? `${ prefix }${ element.id }` : element.id
}

export const buildPathFromElements = (elements: PathElements): PathStringified => {
  return elements.map(element => stringifyPathElement(element)).join("/")
}

export const parsePathElement = (pathElement: string): PathElement => {
  const length = pathElement.length
  if (length === 0) {
    throw new Error("Invalid Path Element: empty string")
  }
  if (length === 1) {
    return { id: pathElement, type: "ITEM" }
  }
  const firstChar = pathElement[0]
  if (isElementPrefix(firstChar)) {
    const elementType = getElementTypeByElementPrefix(firstChar)
    const id = pathElement.slice(1).replace("\\#", "#")
    return { id, type: elementType }
  } else {
    const isEscaped = firstChar === "\\" && isElementPrefix(pathElement[1])
    const id = (isEscaped ? pathElement.slice(1) : pathElement).replace("\\#", "#")
    return { id, type: "ITEM" }
  }
}

export const parsePath = (path: PathStringified): Path => {
  const hashIndex = findLastUnescaped(path, "#") 
  const fingerprint = hashIndex > -1 ? path.slice(hashIndex + 1) : undefined
  if (fingerprint !== undefined && isFingerprintDisplay(fingerprint) === false) {
    throw new Error(`Invalid Fingerprint Display in Path: ${ path }`)
  }
  const leftover = hashIndex > -1 ? path.slice(0, hashIndex) : path
  const elements = splitUnescaped(leftover, "/").map(pathElement => parsePathElement(pathElement))
  return { elements, fingerprint }
}

export const parseAmbiguousPath = (pathStringified: PathStringified): Path => {
  const path = parsePath(pathStringified)
  if (path.elements[0]?.type === "ITEM" && isIdentifier(path.elements[0]?.id)) {
    path.elements[0].type = "IDENTITY"
    if (path.elements[1]?.type === "ITEM" && isIdentifier(path.elements[1]?.id)) {
      path.elements[1].type = "SUBKEY"
    }
  }
  return path
}

export const isPathStringified = (value: unknown): value is PathStringified => {
  if (typeof value !== "string") return false
  try {
    parsePath(value)
    return true
  } catch {
    return false
  }
}

// TODO: recursive fingerprint
