import { type Fingerprint, type FingerprintDisplay, displayFingerprint, publicKeyToFingerprint } from "../../Fingerprint.ts"
import type { Name } from "../../Name.ts"
import { type PrimaryKey, primaryKeyToPublicKey } from "../../PrimaryKey.ts"
import type { Hash } from "../Hash.ts"
import type { PublicKey } from "../crypto/Crypto.ts"
import { type Operation, isOperation, isCreateOperation, isSetOperation } from "./Operation.ts"

type Operations = Operation[]
type OperationTree = [Operation, OperationTree | Operations]

export type Identity = {
  publicKey: PublicKey
  primaryKey: PrimaryKey
  name: Name
  fingerprint: Fingerprint
  fingerprintDisplay: FingerprintDisplay
  body: string | undefined
  tombstone: boolean
  operations: Operations
}

export const isOperations = (value: unknown): value is Operations => {
  return Array.isArray(value) && value.every(isOperation)
}

const isChildOf = (hash: Hash) => (operation: Operation): boolean => {
  if (isCreateOperation(operation)) return false
  return operation.previousHash === hash
}

const filterDuplicateOperations = (operations: Operations): Operations => {
  return operations.filter((operation, index, self) =>
    index === self.findIndex(({ hash }) => hash === operation.hash)
  )
}

const filterOperationsByPrimaryKeyAndName = (operations: Operations, primaryKey: PrimaryKey, name: Name): Operations => {
  return operations.filter(operation => operation.primaryKey === primaryKey && operation.name === name)
}

const splitOperations = (operations: Operations, predicate: (operation: Operation) => boolean): [Operations, Operations] => {
  const matching: Operations = []
  const nonMatching: Operations = []
  operations.forEach(operation => {
    if (predicate(operation)) {
      matching.push(operation)
    } else {
      nonMatching.push(operation)
    }
  })
  return [matching, nonMatching]
}

export const buildOperationTree = (operations: Operations): [OperationTree, Operations] => {
  const [[createOperation], nonCreateOperations] = splitOperations(operations, isCreateOperation)
  if (createOperation === undefined) {
    throw new Error("No CREATE operation")
  }

  let leftoverOperations: Operations = []
  
  const buildTree = (parentOperation: Operation, operations: Operations): OperationTree => {
    const [children, rest] = splitOperations(operations, isChildOf(parentOperation.hash))
    leftoverOperations = rest
    const childTrees = children
      // Sort children by hash to ensure deterministic builds
      .sort((a, b) => a.hash.localeCompare(b.hash))
      .map(child => buildTree(child, rest))
    return [parentOperation, childTrees[0] ?? []]
  }

  return [buildTree(createOperation, nonCreateOperations), leftoverOperations]
}

export const flattenOperationTree = (operationTree: OperationTree): Operations => {
  const [operation, children] = operationTree
  const result: Operations = [operation]
  
  if (isOperations(children)) {
    result.push(...children as Operations)
  } else {
    result.push(...flattenOperationTree(children as OperationTree))
  }
  
  return result
}

export const buildFromOperations = async (operations: Operations, primaryKey: PrimaryKey, name: Name): Promise<Identity> => {

  const uniqueOperations = filterDuplicateOperations(operations)
  const identityOperations = filterOperationsByPrimaryKeyAndName(uniqueOperations, primaryKey, name)
  const [tree] = buildOperationTree(identityOperations)
  /*
  const [tree, leftoverOperations] = buildOperationTree(identityOperations)
  if (leftoverOperations.length > 0) {
    console.warn("Leftover operations after building operation tree:", leftoverOperations)
  }
  */
  const path = flattenOperationTree(tree)
  const deleteOperation = path.find(({ type }) => type === "DELETE")
  const tombstone = deleteOperation !== undefined
  const setOperation = path.reverse().find(isSetOperation)
  const body = setOperation?.body

  const publicKey = primaryKeyToPublicKey(primaryKey)
  const fingerprint = await publicKeyToFingerprint(publicKey)
  const fingerprintDisplay = displayFingerprint(fingerprint)

  return { publicKey, primaryKey, name, fingerprint, fingerprintDisplay, body, tombstone, operations }
}

//export const isContinuous = (operations: Operations): boolean => { return false }
//export const hasConflicts = (operations: Operations): boolean => { return false }
