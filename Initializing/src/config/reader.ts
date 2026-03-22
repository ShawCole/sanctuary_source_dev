
import Ajv from 'ajv/dist/2020.js'
import addFormats from 'ajv-formats'
import schema from '../../schemas/ui-config-1.1.json'
import type { UIConfig, Role } from './types'

export type ValidationResult = { valid: true, config: UIConfig } | { valid: false, errors: string[] }

const ajv = new Ajv({ allErrors: true, strict: true })
addFormats(ajv)
const validate = ajv.compile(schema as any)

export function readConfig(raw: unknown): ValidationResult {
  const ok = validate(raw)
  if (ok) return { valid: true, config: raw as UIConfig }
  const errors = (validate.errors || []).map(e => `${e.instancePath} ${e.message}`.trim())
  return { valid: false, errors }
}

export function isFeatureOn(config: UIConfig, id: string): boolean {
  const flag = config.featureFlags.find(f => f.id === id)
  return flag ? flag.default : false
}

export function getNav(config: UIConfig) {
  return config.navigation.filter(item => !item.featureFlag || isFeatureOn(config, item.featureFlag))
}

export function getScreenByPath(config: UIConfig, path: string) {
  return config.screens.find(s => s.path === path)
}

export function getRole(config: UIConfig): Role {
  return config.meta.role
}
