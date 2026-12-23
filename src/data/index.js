import { MODE } from './config'
import { DemoStore } from './demo'
import { SupabaseStore } from './supabase'

export { MODE }

export function createStore() {
  return MODE === 'supabase' ? new SupabaseStore() : new DemoStore()
}
