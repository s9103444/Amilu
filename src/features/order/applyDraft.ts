import { get, set, del } from 'idb-keyval'
import type { ApplyDraft } from '@/features/order/types'

function draftKey(userId: string) {
  return `amilu:apply-draft:${userId}`
}

export async function saveApplyDraft(userId: string, draft: ApplyDraft) {
  await set(draftKey(userId), draft)
}

export async function loadApplyDraft(userId: string) {
  return await get<ApplyDraft>(draftKey(userId))
}

export async function clearApplyDraft(userId: string) {
  await del(draftKey(userId))
}
