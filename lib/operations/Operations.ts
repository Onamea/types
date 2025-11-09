import type { Name } from "../../Name.ts"
import { type PrimaryKey, primaryKeyToPublicKey } from "../../PrimaryKey.ts"
import { type Fingerprint, type FingerprintDisplay, displayFingerprint, publicKeyToFingerprint } from "../../Fingerprint.ts"
import type { Hash } from "../Hash.ts"
import type { PublicKey } from "../crypto/Crypto.ts"
import { type Operation, isOperation, isCreateOperation, isSetOperation, isDeleteOperation } from "./Operation.ts"
import { type NameKey, toNameKey } from "../../NameKey.ts"

type Tree<T> = [T, Tree<T>[]]
type Operations = Operation[]
type OperationTree = Tree<Operation>

export type Identity = {
  publicKey: PublicKey
  primaryKey: PrimaryKey
  name: Name
  nameKey: NameKey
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

// TODO: handle cycles 
export const buildOperationTree = (operations: Operations): { tree: OperationTree, leftOver: Operations } => {

  const [createOperations, nonCreateOperations] = splitOperations(operations, isCreateOperation)
  if (createOperations.length === 0) {
    throw new Error("No CREATE operation")
  }
  if (createOperations.length > 1) {
    throw new Error("Multiple CREATE operations")
  }
  const createOperation = createOperations[0]

  const buildTree = (parentOperation: Operation, operations: Operations): { tree: OperationTree, leftOver: Operations } => {

    const [children, rest] = splitOperations(operations, isChildOf(parentOperation.hash))

    let leftOver: Operations = rest
    
    const childTrees = children
      // Sort children by hash to ensure deterministic builds
      .sort((a, b) => a.hash.localeCompare(b.hash))
      .map(child => {
        const { tree, leftOver: nextLeftOver } = buildTree(child, leftOver)
        leftOver = nextLeftOver
        return tree
      })
    
    return { tree: [parentOperation, childTrees], leftOver }
  }

  return buildTree(createOperation, nonCreateOperations)
}

export const flattenOperationTree = (operationTree: OperationTree): Operations => {
  const [operation, childTrees] = operationTree
  const result: Operations = [operation]
  
  if (childTrees.length > 0) {
    result.push(...flattenOperationTree(childTrees[0]))
  }
  
  return result
}

export const buildFromOperations = async (operations: Operations, primaryKey: PrimaryKey, name: Name): Promise<Identity> => {

  const uniqueOperations = filterDuplicateOperations(operations)
  const identityOperations = filterOperationsByPrimaryKeyAndName(uniqueOperations, primaryKey, name)
  const { tree } = buildOperationTree(identityOperations)
  /*
  const { tree, leftover } = buildOperationTree(identityOperations)
  if (leftoverOperations.length > 0) {
    console.warn("Leftover operations after building operation tree:", leftoverOperations)
  }
  */
  const path = flattenOperationTree(tree)
  const deleteOperation = path.find(isDeleteOperation)
  const tombstone = deleteOperation !== undefined
  const setOperation = path.reverse().find(isSetOperation)
  const body = setOperation?.body

  const nameKey = toNameKey(name, primaryKey)
  const publicKey = primaryKeyToPublicKey(primaryKey)
  const fingerprint = await publicKeyToFingerprint(publicKey)
  const fingerprintDisplay = displayFingerprint(fingerprint)

  return { publicKey, primaryKey, name, nameKey, fingerprint, fingerprintDisplay, body, tombstone, operations }
}

//export const isContinuous = (operations: Operations): boolean => { return false }
//export const hasConflicts = (operations: Operations): boolean => { return false }
