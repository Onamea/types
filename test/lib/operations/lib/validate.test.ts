import { assert, assertFalse, assertThrows } from "@std/assert"
import { validate } from "../../../../lib/operations/lib/validate.ts"

Deno.test("validate function", () => {
  assert(validate("body", "function validate(body) { return body !== undefined }"))
})

Deno.test("validate non function", () => {
  assertThrows(() => validate("body", "const notAFunction = 42"))
})

Deno.test("arrow function", () => {
  assert(validate("body", "(body) => body !== undefined"))
})

Deno.test("markdown wrapped", () => {
  assert(validate("body", "```\n(body) => body !== undefined\n```"))
})

Deno.test("markdown wrapped with language specifier", () => {
  assert(validate("body", "```Javascript\n(body) => body !== undefined\n```"))
})

Deno.test("non JavaScript code", () => {
  assertThrows(() => validate("body", "```python\nlambda body: body is not None\n```"))
})

Deno.test("JSON schema valid", () => {
  assert(validate("body", '```json\n{ "type": "string", "minLength": 1 }\n```'))
})

Deno.test("JSON schema invalid", () => {
  assertFalse(validate("body", '```json\n{ "type": "number" }\n```'))
})

Deno.test("JSON schema with JSON body", () => {
  const logic = '```json\n{ "type": "object", "properties": { "name": { "type": "string" } }, "required": ["name"] }\n```'
  assert(validate('{"name": "Alice"}', logic))
})

Deno.test("JSON schema with invalid JSON body", () => {
  const logic = '```json\n{ "type": "object", "properties": { "name": { "type": "string" } }, "required": ["name"] }\n```'
  assertFalse(validate("not json", logic))
})

Deno.test("schema with unknown keywords validates anything", () => {
  assert(validate("body", '```json\n{ "field": 23, "g": "S" }\n```'))
})
