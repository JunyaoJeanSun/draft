import { useMemo, useState } from 'react'
import { ChevronDown, ChevronRight, FileText, Search } from 'lucide-react'
import { batchName } from '../data'
import type { Dataset, Manuscript, ManuscriptStatus } from '../types'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { cn } from '@/lib/utils'

const SECTIONS: { key: string; label: string; statuses: ManuscriptStatus[]; dot: string }[] = [
  { key: 'selected', label: '入选稿件', statuses: ['selected'], dot: 'bg-emerald-500' },
  { key: 'rejected', label: '未入选稿件', statuses: ['rejected', 'pending'], dot: 'bg-rose-400' },
  { key: 'unprocessed', label: '未处理稿件', statuses: ['unprocessed'], dot: 'bg-amber-400' },
]

function itemBadge(m: Manuscript) {
  if (m.status === 'selected')
    return <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100 border-emerald-200 shrink-0">入选</Badge>
  if (m.status === 'pending')
    return <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100 border-amber-200 shrink-0">待定</Badge>
  if (m.status === 'rejected')
    return <Badge className="bg-rose-100 text-rose-700 hover:bg-rose-100 border-rose-200 shrink-0">落选</Badge>
  return <Badge className="bg-stone-100 text-stone-600 hover:bg-stone-100 border-stone-200 shrink-0">未评审</Badge>
}

export default function ManuscriptSidebar({
  dataset,
  selectedId,
  onSelect,
}: {
  dataset: Dataset
  selectedId: string | null
  onSelect: (m: Manuscript) => void
}) {
  const [query, setQuery] = useState('')
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({})

  const filtered = useMemo(() => {
    const q = query.trim()
    if (!q) return dataset.manuscripts
    return dataset.manuscripts.filter(
      (m) => m.title.includes(q) || m.author.includes(q) || (m.reason ?? '').includes(q),
    )
  }, [query, dataset])

  return (
    <div className="flex h-full flex-col">
      <div className="border-b px-4 py-4">
        <h1 className="text-base font-bold tracking-tight">稿件审阅对照</h1>
        <p className="mt-0.5 text-xs text-muted-foreground">寒假 / 暑假 · 评审意见与原稿-修改稿对照</p>
        <div className="relative mt-3">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索标题 / 作者 / 意见…"
            className="pl-8 h-9 text-sm"
          />
        </div>
      </div>
      <ScrollArea className="flex-1">
        <div className="px-2 py-3 space-y-4">
          {SECTIONS.map((sec) => {
            const items = filtered.filter((m) => sec.statuses.includes(m.status))
            if (items.length === 0) return null
            const isCollapsed = collapsed[sec.key] && !query
            return (
              <div key={sec.key}>
                <button
                  onClick={() => setCollapsed((c) => ({ ...c, [sec.key]: !c[sec.key] }))}
                  className="flex w-full items-center gap-1.5 rounded px-2 py-1 text-xs font-semibold text-muted-foreground hover:text-foreground"
                >
                  {isCollapsed ? <ChevronRight className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                  <span className={cn('h-2 w-2 rounded-full', sec.dot)} />
                  {sec.label}
                  <span className="ml-auto rounded-full bg-stone-100 px-1.5 py-0.5 text-[10px] font-medium text-stone-500">
                    {items.length}
                  </span>
                </button>
                {!isCollapsed && (
                  <div className="mt-1 space-y-3">
                    {dataset.batches.map((b) => {
                      const group = items.filter((m) => m.batch === b.id)
                      if (group.length === 0) return null
                      return (
                        <div key={b.id}>
                          <div className="px-3 pb-1 text-[10px] font-medium uppercase tracking-wider text-stone-400">
                            {batchName(dataset, b.id)} · {group.length} 篇
                          </div>
                          <ul className="space-y-0.5">
                            {group.map((m) => (
                              <li key={m.id}>
                                <button
                                  onClick={() => onSelect(m)}
                                  className={cn(
                                    'flex w-full items-start gap-2 rounded-md px-3 py-2 text-left text-sm transition-colors',
                                    selectedId === m.id
                                      ? 'bg-stone-900 text-white'
                                      : 'hover:bg-stone-100 text-stone-700',
                                  )}
                                >
                                  <FileText
                                    className={cn(
                                      'mt-0.5 h-3.5 w-3.5 shrink-0',
                                      selectedId === m.id ? 'text-stone-300' : 'text-stone-400',
                                    )}
                                  />
                                  <span className="min-w-0 flex-1">
                                    <span className="block truncate leading-snug" title={m.title}>
                                      {m.title}
                                    </span>
                                    <span
                                      className={cn(
                                        'mt-0.5 block text-xs',
                                        selectedId === m.id ? 'text-stone-300' : 'text-stone-400',
                                      )}
                                    >
                                      {m.author || '佚名'}
                                      {!m.origParas && m.status !== 'unprocessed' && ' · 无原稿'}
                                    </span>
                                  </span>
                                  {itemBadge(m)}
                                </button>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </ScrollArea>
    </div>
  )
}
