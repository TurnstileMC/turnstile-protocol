// Validates every fixture against the envelope schema plus its topic's payload schema.
// valid/forward-compat cases must pass; every invalid case must fail. Exit code 1 on any mismatch.
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const root = new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const load = (p) => JSON.parse(readFileSync(join(root, p), "utf8"));
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv);

const schemaFiles = ["schemas/envelope.schema.json"];
for (const dir of readdirSync(join(root, "schemas"), { withFileTypes: true })) {
  if (dir.isDirectory()) {
    for (const f of readdirSync(join(root, "schemas", dir.name))) schemaFiles.push(`schemas/${dir.name}/${f}`);
  }
}
const schemas = Object.fromEntries(schemaFiles.map((f) => [f, load(f)]));
for (const s of Object.values(schemas)) ajv.addSchema(s);
const envelope = ajv.getSchema(schemas["schemas/envelope.schema.json"].$id);

const topics = load("topics.json");
let failures = 0;
let checked = 0;
for (const [topic, spec] of Object.entries(topics)) {
  const payload = ajv.getSchema(schemas[spec.payloadSchema].$id);
  if (!existsSync(join(root, `fixtures/${topic}/valid.jsonl`))) {
    failures++;
    console.error(`FAIL topic ${topic} has no fixtures/${topic}/valid.jsonl`);
  }
  if (!["EPHEMERAL", "DURABLE"].includes(spec.delivery)) {
    failures++;
    console.error(`FAIL topic ${topic} needs delivery EPHEMERAL or DURABLE`);
  }
  for (const kind of ["valid", "forward-compat", "invalid"]) {
    const file = `fixtures/${topic}/${kind}.jsonl`;
    if (!existsSync(join(root, file))) continue;
    readFileSync(join(root, file), "utf8").split("\n").forEach((line, i) => {
      if (!line.trim()) return;
      const { case: name, envelope: msg } = JSON.parse(line);
      const errors = [];
      if (!envelope(msg)) errors.push(...envelope.errors);
      if (msg && typeof msg.payload === "object" && !payload(msg.payload)) errors.push(...payload.errors);
      if (kind !== "invalid" && msg && msg.type !== spec.type) errors.push({ message: `type must be ${spec.type}` });
      const ok = errors.length === 0;
      const expectOk = kind !== "invalid";
      checked++;
      if (ok !== expectOk) {
        failures++;
        console.error(`FAIL ${file}:${i + 1} "${name}" expected ${expectOk ? "valid" : "invalid"}`,
          ok ? "" : JSON.stringify(errors.map((e) => `${e.instancePath} ${e.message}`)));
      }
    });
  }
}
console.log(`${checked} fixtures checked, ${failures} failure(s)`);
process.exit(failures === 0 ? 0 : 1);
