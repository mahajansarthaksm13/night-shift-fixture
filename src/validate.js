import Ajv from "ajv";

const userSchema = {
  type: "object",
  properties: {
    name: { type: "string", minLength: 1 },
    age: { type: "integer", minimum: 0 },
    role: { type: "string", enum: ["admin", "member", "guest"] }
  },
  required: ["name", "role"],
  additionalProperties: false
};

const ajv = new Ajv({ allErrors: true });
const checkUser = ajv.compile(userSchema);

/**
 * Validates a user record and returns stable, library-independent error codes.
 *
 * Ajv 8 reports the failing field in `instancePath` as a JSON Pointer ("/age"); Ajv 6 used
 * `dataPath` (".age"). The leading separator is stripped to get the field name.
 */
export function validateUser(user) {
  if (checkUser(user)) return { valid: true, errors: [] };
  const errors = checkUser.errors.map((error) => {
    const field = error.keyword === "required" ? error.params.missingProperty : (error.instancePath ?? "").replace(/^\//, "");
    return { field, keyword: error.keyword };
  });
  return { valid: false, errors };
}
