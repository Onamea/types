import { primaryKeyToPublicKey } from "../../PrimaryKey.ts"
import { displayFingerprint, publicKeyToFingerprint } from "../../Fingerprint.ts"
import type { Hash } from "../Hash.ts"
import { 
  type Operation, 
  type OperationName, 
  type SetOperation,
  type ValidateOperation,
  type NonCreateOperation,
  isOperation, 
  isCreateOperation, 
  isSetOperation, 
  isDeleteOperation, 
  isGrantOperation, 
  isRevokeOperation, 
  isVouchOperation, 
  isDenounceOperation, 
  isRelateOperation, 
  isUnrelateOperation, 
  isRevertOperation, 
  isValidateOperation
} from "./Operation.ts"
import { parseNameKey } from "../../NameKey.ts"
import type { Id, Identity, Item } from "./Identity.ts"
import { displayPublicKey } from "../crypto/Crypto.ts"
import isArray from "../utils/isArray.ts"
import toArray from "../utils/toArray.ts"
import { validate } from "./lib/validate.ts"

type Tree<T> = [T, Tree<T>[]]
type Operations = Operation[]
type OperationTree = Tree<Operation>

export const areOperations = (value: unknown): value is Operations => {
  return isArray(value) && value.every(isOperation)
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

const filterOperationsById = (operations: Operations, id: Operation["id"]): Operations => {
  return operations.filter(operation => operation.id === id)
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

// TODO: It's currently assumed operations does not contain duplicates
// TODO: Is specific handling of cycles required?
export const buildOperationTree = (operations: Operations): { tree: OperationTree, leftOver: Operations } => {

  const [createOperations, nonCreateOperations] = splitOperations(operations, isCreateOperation)
  if (createOperations.length === 0) {
    throw new Error("No CREATE operation")
  }
  if (createOperations.length > 1) {
    throw new Error("Multiple CREATE operations")
  }
  const createOperation = createOperations[0]!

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
    for (const childTree of childTrees) {
      result.push(...flattenOperationTree(childTree))
    }
  }
  
  return result
}

const getPathToOperation = (tree: OperationTree, operation: Operation): Operations => {
  const operations = flattenOperationTree(tree)
  if (operations.some(({ hash }) => hash === operation.hash) === false) {
    throw new Error("Operation not found in tree")
  }
  const path: Operations = [operation]
  const getLast = (): typeof path[number] => path[path.length - 1]!
  let last = getLast()
  while (last.type !== "CREATE") {
    const parentOperation = operations.find(({ hash }) => hash === (last as NonCreateOperation).previousHash)
    if (parentOperation === undefined) {
      throw new Error("Could not get path to operation")
    }
    path.push(parentOperation)
    last = getLast()
  }
  return path.reverse()
}

const filterRevertedOperations = (operations: Operations): Operations => {
  const revertOperationHashes = operations.filter(isRevertOperation).map(({ previousHash }) => previousHash)
  return operations.filter(operation => revertOperationHashes.includes(operation.hash) === false)
}

export const operationsIncludeOperation = (operations: Operations, hash: Hash): boolean => {
  try {
    const { tree } = buildOperationTree(operations)
    const treeOperations = flattenOperationTree(tree)
    return treeOperations.some(operation => operation.hash === hash)
  } catch {
    return false
  }
}

export const getLatestHashFromOperations = (operations: Operations, operationType: OperationName | OperationName[] = ["CREATE", "SET"]): Hash | undefined => {
  const operationTypes = toArray(operationType)
  const { tree } = buildOperationTree(operations)
  const treeOperations = flattenOperationTree(tree)
  const nonRevertedOperations = filterRevertedOperations(treeOperations)
  const previousOperation = nonRevertedOperations.reverse().find(operation => {
    return operationTypes.includes(operation.type)
  })
  return previousOperation?.hash
}

export const getPreviousHash = (operations: Operations, operationName: Omit<OperationName, "CREATE">, operationHash?: Hash): Hash | undefined => {
  const { tree } = buildOperationTree(operations)
  const treeOperations = flattenOperationTree(tree)
  const createOperation = treeOperations.find(isCreateOperation)!
  switch (operationName) {
    case "SET": 
    case "DELETE": 
    case "VALIDATE":
      return getLatestHashFromOperations(operations, ["CREATE", "SET", "VALIDATE"])
    case "GRANT":
    case "VOUCH":
    case "RELATE":
      return createOperation.hash
    case "REVOKE":
    case "DENOUNCE":
    case "UNRELATE":
    case "REVERT": {
      if (operationHash === undefined) {
        throw new Error(`${operationName} operation requires operationHash parameter`)
      }
      const previousOperation = treeOperations.find(({ hash }) => hash === operationHash)
      if (previousOperation === undefined) {
        throw new Error(`Operation with hash ${ operationHash } not found`)
      }
      if (operationName === "REVOKE" && isGrantOperation(previousOperation) === false) {
        throw new Error(`Operation with hash ${ operationHash } is not a GRANT operation`)
      } 
      if (operationName === "DENOUNCE" && isVouchOperation(previousOperation) === false) {
        throw new Error(`Operation with hash ${ operationHash } is not a VOUCH operation`)
      } 
      if (operationName === "UNRELATE" && isRelateOperation(previousOperation) === false) {
        throw new Error(`Operation with hash ${ operationHash } is not a RELATE operation`)
      } 
      return operationHash
    }
    default:
      throw new Error(`Unknown operation name: ${operationName}`)
  }
}

const getValidateOperationsForSetOperation = (tree: OperationTree, setOperation: SetOperation): ValidateOperation[] => {
  const path = getPathToOperation(tree, setOperation)
  const nonRevertedOperations = filterRevertedOperations(path)
  const validateOperations = nonRevertedOperations.filter(isValidateOperation)
  return validateOperations
}

const getBodyFromTree = (tree: OperationTree): Identity["body"] => {
  const operations = flattenOperationTree(tree)
  const nonRevertedOperations = filterRevertedOperations(operations)
  const setOperations = nonRevertedOperations.filter(isSetOperation)
  const validSetOperations = setOperations.filter(setOperation => {
    const validateOperations = getValidateOperationsForSetOperation(tree, setOperation)
    return validateOperations
      .map(validateOperation => validate(setOperation.body, validateOperation.logic))
      .every(isValid => isValid === true)
  })
  const setOperation = validSetOperations[validSetOperations.length - 1]
  if (setOperation === undefined) return undefined
  return setOperation.body
}

const getTombstoneFromTree = (tree: OperationTree): Identity["tombstone"] => {
  const operations = flattenOperationTree(tree)
  const nonRevertedOperations = filterRevertedOperations(operations)
  const deleteOperation = nonRevertedOperations.find(isDeleteOperation)
  return deleteOperation !== undefined
}

const getRelationsFromTree = (tree: OperationTree): Identity["relations"] => {
  const operations = flattenOperationTree(tree)
  const nonRevertedOperations = filterRevertedOperations(operations)
  const relateOperations = nonRevertedOperations.filter(isRelateOperation)
  const unrelateOperations = nonRevertedOperations.filter(isUnrelateOperation)
  const nonUnrelatedRelateOperations = relateOperations.filter(operation => {
    return unrelateOperations.some(({ previousHash }) => previousHash === operation.hash) === false
  })
  return nonUnrelatedRelateOperations.map(({ relationId }) => relationId)
}

const getSubKeysFromTree = (tree: OperationTree): Identity["subKeys"] => {
  const operations = flattenOperationTree(tree)
  const nonRevertedOperations = filterRevertedOperations(operations)
  const grantOperations = nonRevertedOperations.filter(isGrantOperation)
  const revokeOperations = nonRevertedOperations.filter(isRevokeOperation)
  const unrevokedGrantOperations = grantOperations.filter(operation => {
    return revokeOperations.some(({ previousHash }) => previousHash === operation.hash) === false
  })
  return unrevokedGrantOperations.map(({ subKey, domain }) => ({ subKey, domain }))
}

const getReferentsFromTree = (tree: OperationTree): Identity["referents"] => {
  const operations = flattenOperationTree(tree)
  const nonRevertedOperations = filterRevertedOperations(operations)
  const vouchOperations = nonRevertedOperations.filter(isVouchOperation)
  const denounceOperations = nonRevertedOperations.filter(isDenounceOperation)
  const nonDenouncedVouchOperations = vouchOperations.filter(operation => {
    return denounceOperations.some(({ previousHash }) => previousHash === operation.hash) === false
  })
  return nonDenouncedVouchOperations.map(({ referent }) => referent)
}

export const buildItemFromOperations = (operations: Operations, id: Id, buildRelations = false): Item => {
  const uniqueOperations = filterDuplicateOperations(operations)
  const itemOperations = filterOperationsById(uniqueOperations, id)
  const { tree } = buildOperationTree(itemOperations)
  const body = getBodyFromTree(tree)
  const tombstone = getTombstoneFromTree(tree)
  const relations = buildRelations ? getRelationsFromTree(tree) : undefined
  return { id, body, tombstone, operations: itemOperations, relations }
}

export const buildIdentityFromOperations = async (operations: Operations, id: Identity["id"], buildRelations = false): Promise<Identity> => {
  
  const uniqueOperations = filterDuplicateOperations(operations)
  const identityOperations = filterOperationsById(uniqueOperations, id)
  const item = buildItemFromOperations(identityOperations, id, buildRelations)

  const { tree } = buildOperationTree(identityOperations)

  /*
  const { tree, leftover } = buildOperationTree(identityOperations)
  if (leftoverOperations.length > 0) {
    console.warn("Leftover operations after building operation tree:", leftoverOperations)
  }
  */

  const [primaryKey, name] = parseNameKey(id)
  const publicKey = primaryKeyToPublicKey(primaryKey)
  const fingerprint = await publicKeyToFingerprint(publicKey)
  const publicKeyDisplay = displayPublicKey(publicKey)
  const fingerprintDisplay = displayFingerprint(fingerprint)

  const subKeys = getSubKeysFromTree(tree)
  const referents = getReferentsFromTree(tree)

  return { 
    ...item,
    id,
    primaryKey, 
    name, 
    fingerprintDisplay, 
    publicKeyDisplay,
    subKeys, 
    referents,
    operations 
  }
}

//export const operationsFromId = (operations: Operations): boolean => { return false }
//export const isContinuous = (operations: Operations): boolean => { return false }
//export const hasConflicts = (operations: Operations): boolean => { return false }
//export const containsCycles = (operations: Operations): boolean => { return false}
