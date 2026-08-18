import { useEffect, useState } from 'react'
import { Menu, X, BookOpenCheck } from 'lucide-react'
import ManuscriptSidebar from '../components/ManuscriptSidebar'
import ManuscriptView from '../components/ManuscriptView'
import { loadDataset } from '../data'
import type { Dataset, Manuscript } from '../types'
import { ScrollArea } from '@/components/ui/scroll-area'
import { cn } from '@/lib/utils'

function Overview({ dataset }: { dataset: Dataset }) {
  const stats = dataset.batches.map((b) => {
    const ms = dataset.manuscripts.filter((m) => m.batch === b.id)
    return {
      name: b.name,
      selected: ms.filter((m) => m.status === 'selected').length,
      rejected: ms.filter((m) => m.status === 'rejected').length,
      pending: ms.filter((m) => m.status === 'pending').length,
      unprocessed: ms.filter((m) => m.status === 'unprocessed').length,
    }
  })
  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <BookOpenCheck className="h-10 w-10 text-stone-300" />
      <h2 className="mt-4 text-2xl font-bold tracking-tight">稿件审阅对照</h2>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        从左侧目录选择一篇稿件，查看其评审意见，并对照原稿与修改稿（修改处以颜色标出）。
      </p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {stats.map((s) => (
          <div key={s.name} className="rounded-xl border bg-white p-5">
            <div className="text-sm font-semibold">{s.name}</div>
            <dl className="mt-3 space-y-1.5 text-sm">
              <div className="flex justify-between"><dt className="text-stone-500">入选</dt><dd className="font-semibold text-emerald-600">{s.selected} 篇</dd></div>
              <div className="flex justify-between"><dt className="text-stone-500">未入选</dt><dd className="font-semibold text-rose-500">{s.rejected} 篇{s.pending > 0 && `（另有 ${s.pending} 篇待定）`}</dd></div>
              <div className="flex justify-between"><dt className="text-stone-500">未处理</dt><dd className="font-semibold text-amber-500">{s.unprocessed} 篇</dd></div>
            </dl>
          </div>
        ))}
      </div>
      <div className="mt-8 rounded-xl border border-dashed bg-stone-50 p-4 text-xs leading-6 text-stone-500">
        <p>说明：</p>
        <ul className="list-disc pl-4">
          <li>「未处理稿件」指存在于原稿压缩包、但未出现在评审 Excel 中的稿件。</li>
          <li>个别入选稿件（如侯正浩、焦士轩）的原稿不在原稿压缩包内，只能查看初步修改结果。</li>
          <li>「修改 diff」中，<span className="bg-rose-200/70 px-1 rounded-sm">红色删除线</span>为删去内容，<span className="bg-emerald-200/70 px-1 rounded-sm">绿色</span>为新增内容。</li>
        </ul>
      </div>
    </div>
  )
}

export default function Home() {
  const [dataset, setDataset] = useState<Dataset | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [selected, setSelected] = useState<Manuscript | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    loadDataset().then(setDataset).catch((e) => setError(String(e)))
  }, [])

  if (error)
    return <div className="flex h-screen items-center justify-center text-rose-600">{error}</div>
  if (!dataset)
    return <div className="flex h-screen items-center justify-center text-stone-400">正在加载稿件数据…</div>

  return (
    <div className="flex h-screen bg-stone-50/50 text-stone-900">
      {/* 移动端顶栏 */}
      <button
        className="fixed left-3 top-3 z-40 rounded-md border bg-white p-2 shadow-sm md:hidden"
        onClick={() => setSidebarOpen((v) => !v)}
        aria-label="切换目录"
      >
        {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {/* 侧边目录 */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-30 w-80 border-r bg-white transition-transform md:static md:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <ManuscriptSidebar
          dataset={dataset}
          selectedId={selected?.id ?? null}
          onSelect={(m) => {
            setSelected(m)
            setSidebarOpen(false)
          }}
        />
      </aside>

      {/* 详情区 */}
      <main className="min-w-0 flex-1">
        <ScrollArea className="h-full">
          {selected ? <ManuscriptView key={selected.id} m={selected} dataset={dataset} /> : <Overview dataset={dataset} />}
        </ScrollArea>
      </main>
    </div>
  )
}
