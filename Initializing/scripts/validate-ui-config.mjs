
import fs from 'node:fs'
import path from 'node:path'
import Ajv from 'ajv/dist/2020.js'
import addFormats from 'ajv-formats'

const __dirname = path.dirname(new URL(import.meta.url).pathname)
const schemaPath = path.resolve(__dirname, '../schemas/ui-config-1.1.json')
const seekerPath = path.resolve(__dirname, '../configs/seeker.ui.json')
const hostPath = path.resolve(__dirname, '../configs/host.ui.json')
const adminPath = path.resolve(__dirname, '../configs/admin.ui.json')

const schema = JSON.parse(fs.readFileSync(schemaPath, 'utf8'))
const seeker = JSON.parse(fs.readFileSync(seekerPath, 'utf8'))
const host = JSON.parse(fs.readFileSync(hostPath, 'utf8'))
const admin = JSON.parse(fs.readFileSync(adminPath, 'utf8'))

const ajv = new Ajv({ allErrors: true, strict: true })
addFormats(ajv)
const validate = ajv.compile(schema)

const configs = [
  ['seeker', seeker],
  ['host', host],
  ['admin', admin],
]

let ok = true
for (const [name, cfg] of configs) {
  const isValid = validate(cfg)
  if (!isValid) {
    ok = false
    console.error(`❌ ${name} config invalid:`)
    for (const err of validate.errors ?? []) {
      console.error(`  - ${err.instancePath} ${err.message}`)
    }
  } else {
    console.log(`✅ ${name} config valid`)
  }
}

if (!ok) process.exit(1)
