import type { Dataset } from '../types'

export async function loadDataset(): Promise<Dataset> {
  const res = await fetch(`${import.meta.env.BASE_URL}manuscripts.json`)
  if (!res.ok) throw new Error(`加载稿件数据失败：${res.status}`)
  return (await res.json()) as Dataset
}

export const batchName = (d: Dataset, id: string) =>
  d.batches.find((b) => b.id === id)?.name ?? id
