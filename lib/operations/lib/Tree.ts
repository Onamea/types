import type { Hash } from "../../Hash.ts"
import {
  type Operation,
  type NonCreateOperation,
  isCreateOperation,
} from "../Operation.ts"

export type Tree<T> = [T, Tree<T>[]]
type Operations = Operation[]
export type OperationTree = Tree<Operation>

const isChildOf = (hash: Hash) => (operation: Operation): boolean => {
  if (isCreateOperation(operation)) return false
  return operation.previousHash === hash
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

export const getPathToOperation = (tree: OperationTree, operation: Operation): Operations => {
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
