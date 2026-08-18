import { useEffect, useRef, useState } from 'react'
import { renderAsync } from 'docx-preview'

export default function DocxViewer({ path }: { path: string }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    const url = `${import.meta.env.BASE_URL}${encodeURI(path)}`
    fetch(url)
      .then((r) => {
        if (!r.ok) throw new Error(`文件加载失败（${r.status}）`)
        return r.arrayBuffer()
      })
      .then(async (buf) => {
        if (cancelled || !containerRef.current) return
        containerRef.current.innerHTML = ''
        await renderAsync(buf, containerRef.current, containerRef.current, {
          inWrapper: true,
          ignoreWidth: false,
          ignoreHeight: true,
          breakPages: true,
        })
        if (!cancelled) setLoading(false)
      })
      .catch((e) => {
        if (!cancelled) {
          setError(String(e?.message ?? e))
          setLoading(false)
        }
      })
    return () => {
      cancelled = true
    }
  }, [path])

  return (
    <div className="docx-viewer">
      {loading && !error && (
        <div className="py-16 text-center text-sm text-stone-400">正在渲染文档…</div>
      )}
      {error && (
        <div className="py-16 text-center text-sm text-rose-500">{error}</div>
      )}
      <div ref={containerRef} className={loading || error ? 'hidden' : ''} />
    </div>
  )
}
