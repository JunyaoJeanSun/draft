import { useMemo, useState } from 'react'
import { FileText, FileCheck2, Diff, Eye, EyeOff } from 'lucide-react'
import type { DiffBlock, DiffSeg, Manuscript } from '../types'
import { batchName } from '../data'
import type { Dataset } from '../types'
import DocxViewer from './DocxViewer'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'

type ViewMode = 'original' | 'diff' | 'modified'

function StatusBadge({ m }: { m: Manuscript }) {
  if (m.status === 'selected')
    return <Badge className="bg-emerald-600 hover:bg-emerald-600">入选</Badge>
  if (m.status === 'pending')
    return <Badge className="bg-amber-500 hover:bg-amber-500">待定</Badge>
  if (m.status === 'rejected')
    return <Badge className="bg-rose-500 hover:bg-rose-500">未入选</Badge>
  return <Badge className="bg-stone-400 hover:bg-stone-400">未处理</Badge>
}

/** 单栏 diff：删除=红色删除线，新增=绿色高亮 */
function DiffSegs({ segs }: { segs: DiffSeg[] }) {
  return (
    <>
      {segs.map((s, i) => {
        if (s.op === 'del')
          return (
            <span key={i} className="bg-rose-200/70 text-rose-800 line-through decoration-rose-500/70 rounded-sm px-0.5">
              {s.text}
            </span>
          )
        if (s.op === 'ins')
          return (
            <span key={i} className="bg-emerald-200/70 text-emerald-900 rounded-sm px-0.5 font-medium">
              {s.text}
            </span>
          )
        return <span key={i}>{s.text}</span>
      })}
    </>
  )
}

type Row =
  | { kind: 'block'; block: DiffBlock }
  | { kind: 'gap'; count: number }

function useRows(diff: DiffBlock[], changesOnly: boolean): Row[] {
  return useMemo(() => {
    const rows: Row[] = []
    let i = 0
    while (i < diff.length) {
      const b = diff[i]
      if (b.type === 'equal') {
        let j = i
        while (j < diff.length && diff[j].type === 'equal') j++
        const count = j - i
        if (changesOnly && count > 2) {
          rows.push({ kind: 'block', block: diff[i] })
          rows.push({ kind: 'gap', count: count - 2 })
          rows.push({ kind: 'block', block: diff[j - 1] })
        } else {
          for (let k = i; k < j; k++) rows.push({ kind: 'block', block: diff[k] })
        }
        i = j
      } else {
        rows.push({ kind: 'block', block: b })
        i++
      }
    }
    return rows
  }, [diff, changesOnly])
}

function DiffView({ diff }: { diff: DiffBlock[] }) {
  const [changesOnly, setChangesOnly] = useState(false)
  const rows = useRows(diff, changesOnly)
  return (
    <div>
      <div className="flex flex-wrap items-center gap-4 pb-3 text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <span className="inline-block h-3 w-3 rounded-sm bg-rose-200/70" /> 删除的内容
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block h-3 w-3 rounded-sm bg-emerald-200/70" /> 新增/改后的内容
        </span>
        <Button
          size="sm"
          variant="ghost"
          className="ml-auto text-muted-foreground"
          onClick={() => setChangesOnly((v) => !v)}
        >
          {changesOnly ? <Eye className="mr-1.5 h-4 w-4" /> : <EyeOff className="mr-1.5 h-4 w-4" />}
          {changesOnly ? '显示全文' : '只看改动'}
        </Button>
      </div>
      <div className="rounded-lg border bg-white px-6 py-4">
        {rows.map((row, i) => {
          if (row.kind === 'gap') {
            return (
              <div key={i} className="py-1.5 text-center text-xs text-stone-400">
                ⋯⋯ 此处 {row.count} 段内容相同，已折叠 ⋯⋯
              </div>
            )
          }
          const b = row.block
          if (b.type === 'equal')
            return (
              <p key={i} className={cn('py-1.5 text-[15px] leading-7', b.origHeading && 'font-bold text-base')}>
                {b.orig}
              </p>
            )
          if (b.type === 'modify' && b.segs)
            return (
              <p key={i} className={cn('py-1.5 text-[15px] leading-7', b.modHeading && 'font-bold text-base')}>
                <DiffSegs segs={b.segs} />
              </p>
            )
          if (b.type === 'delete')
            return (
              <p key={i} className="my-1 border-l-2 border-rose-300 bg-rose-50 py-1.5 pl-3 text-[15px] leading-7 text-rose-800 line-through decoration-rose-400/60">
                {b.orig}
              </p>
            )
          return (
            <p key={i} className="my-1 border-l-2 border-emerald-300 bg-emerald-50 py-1.5 pl-3 text-[15px] leading-7 text-emerald-900">
              {b.mod}
            </p>
          )
        })}
      </div>
    </div>
  )
}

export default function ManuscriptView({ m, dataset }: { m: Manuscript; dataset: Dataset }) {
  const tabs: { key: ViewMode; label: string; icon: typeof FileText }[] = []
  if (m.origDocx) tabs.push({ key: 'original', label: '原稿', icon: FileText })
  if (m.diff) tabs.push({ key: 'diff', label: '修改 diff', icon: Diff })
  if (m.modDocx) tabs.push({ key: 'modified', label: '初步修改结果', icon: FileCheck2 })

  const defaultMode: ViewMode = m.modDocx ? 'modified' : m.diff ? 'diff' : 'original'
  const [mode, setMode] = useState<ViewMode>(defaultMode)

  const reasonLabel =
    m.status === 'selected' ? '入选原因' : m.status === 'rejected' ? '未入选原因' : m.status === 'pending' ? '待定意见' : null

  const activeFile =
    mode === 'original' ? m.origFile : mode === 'modified' ? m.modFile : null

  return (
    <div className="mx-auto w-full max-w-4xl px-6 py-6">
      {/* 头部 */}
      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge m={m} />
        <Badge variant="outline">{batchName(dataset, m.batch)}</Badge>
        {m.author && <Badge variant="outline">{m.author}</Badge>}
        {!m.origDocx && m.modDocx && (
          <Badge variant="outline" className="border-amber-300 text-amber-600">原稿不在压缩包中，无法对照</Badge>
        )}
      </div>
      <h2 className="mt-3 text-2xl font-bold leading-snug tracking-tight">{m.title}</h2>

      {/* 评审意见 */}
      {reasonLabel && (
        <Card className="mt-4 border-l-4 border-l-stone-400 bg-stone-50 shadow-none">
          <CardContent className="py-3 px-4">
            <div className="text-xs font-semibold text-stone-500">{reasonLabel}（评审表）</div>
            <p className="mt-1 text-sm leading-6 text-stone-700">{m.reason ?? '（评审表未填写原因）'}</p>
          </CardContent>
        </Card>
      )}
      {m.status === 'unprocessed' && (
        <Card className="mt-4 border-l-4 border-l-amber-400 bg-amber-50 shadow-none">
          <CardContent className="py-3 px-4">
            <p className="text-sm leading-6 text-amber-800">
              该稿件存在于原稿压缩包中，但未出现在评审 Excel 里，尚未给出入选/未入选意见。
            </p>
          </CardContent>
        </Card>
      )}

      {/* 选项卡 */}
      {tabs.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center gap-2 border-b pb-3">
          {tabs.map((t) => (
            <Button
              key={t.key}
              size="sm"
              variant={mode === t.key ? 'default' : 'outline'}
              onClick={() => setMode(t.key)}
            >
              <t.icon className="mr-1.5 h-4 w-4" /> {t.label}
            </Button>
          ))}
          {activeFile && (
            <span className="ml-auto max-w-[45%] truncate text-xs text-muted-foreground" title={activeFile}>
              {activeFile.split('/').pop()}
            </span>
          )}
        </div>
      )}

      {/* 内容区 */}
      <div className="mt-4">
        {mode === 'original' && m.origDocx && <DocxViewer key={m.origDocx} path={m.origDocx} />}
        {mode === 'modified' && m.modDocx && <DocxViewer key={m.modDocx} path={m.modDocx} />}
        {mode === 'diff' && m.diff && <DiffView diff={m.diff} />}
        {tabs.length === 0 && (
          <p className="py-16 text-center text-sm text-stone-400">
            该稿件没有可查看的文件（原稿与修改稿均不在压缩包中）。
          </p>
        )}
      </div>
    </div>
  )
}
