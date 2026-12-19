// background removal runs in the browser, free, with a small model that downloads once
type Progress = (pct: number) => void

let pipePromise: Promise<any> | null = null

async function getPipe(onProgress: Progress) {
  if (!pipePromise) {
    pipePromise = (async () => {
      const { pipeline, env } = await import('@huggingface/transformers')
      env.allowLocalModels = false
      const files = new Map<string, { loaded: number; total: number }>()
      return pipeline('background-removal', 'xrds/isnet-general-onnx-int8', {
        dtype: 'q8',
        device: 'wasm',
        progress_callback: (p: any) => {
          if (p.status === 'progress' && p.file) {
            files.set(p.file, { loaded: p.loaded ?? 0, total: p.total ?? 0 })
            let l = 0, t = 0
            files.forEach((f) => { l += f.loaded; t += f.total })
            if (t > 0) onProgress(Math.min(99, Math.round((l / t) * 100)))
          }
        },
      })
    })().catch((e) => { pipePromise = null; throw e })
  }
  return pipePromise
}

export async function removeBackground(src: string, onProgress: Progress): Promise<string> {
  const pipe = await getPipe(onProgress)
  onProgress(100)
  const out = await pipe(src)
  const result = Array.isArray(out) ? out[0] : out
  const blob: Blob = await result.toBlob('image/png')
  return await new Promise<string>((ok) => { const r = new FileReader(); r.onload = () => ok(r.result as string); r.readAsDataURL(blob) })
}
