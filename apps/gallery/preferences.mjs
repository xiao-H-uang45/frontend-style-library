export const preferenceKey = 'style-factory-preferences-v1'
export function restorePreferences(storage) {
  try {
    const data = JSON.parse(storage.getItem(preferenceKey) || '{}')
    if (!data || typeof data !== 'object' || Array.isArray(data)) return {}
    return Object.fromEntries(Object.entries(data).filter(([key, value]) => ['meadow','minimal','rpg','gameboy','arcade','cyber'].includes(key) && ['喜欢','一般','不喜欢'].includes(value)))
  } catch { return {} }
}
export function createPreferenceRecord(ratings, favorite, notes) {
  return { schemaVersion: 1, recordedAt: new Date().toISOString(), ratings, favorite, notes, directionConfirmed: false, confirmationRequired: '用户在对话中明确确认后，才可更新正式注册信息。' }
}
