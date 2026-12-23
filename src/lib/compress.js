// ضغط تلقائي قبل الرفع — الصور على canvas، الفيديو بإعادة ترميز عبر canvas + MediaRecorder
export async function compressImage(file, maxDim = 1600, quality = 0.82) {
  if (!file || !file.type.startsWith('image/')) return file
  if (file.type === 'image/gif' || file.type === 'image/svg+xml') return file
  try {
    const bitmap = await createImageBitmap(file)
    let { width, height } = bitmap
    const scale = Math.min(1, maxDim / Math.max(width, height))
    width = Math.max(1, Math.round(width * scale))
    height = Math.max(1, Math.round(height * scale))
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    canvas.getContext('2d').drawImage(bitmap, 0, 0, width, height)
    const blob = await new Promise((res) => canvas.toBlob(res, 'image/jpeg', quality))
    if (bitmap.close) bitmap.close()
    if (!blob) return file
    return blob.size < file.size ? blob : file
  } catch (e) {
    return file
  }
}

export function imageSize(blob) {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(blob)
    const img = new Image()
    img.onload = () => { URL.revokeObjectURL(url); resolve({ width: img.naturalWidth, height: img.naturalHeight }) }
    img.onerror = () => { URL.revokeObjectURL(url); resolve({}) }
    img.src = url
  })
}

export async function compressVideo(file, onProgress) {
  if (!file || !file.type.startsWith('video/') || !window.MediaRecorder) return file
  const url = URL.createObjectURL(file)
  const v = document.createElement('video')
  v.src = url
  v.muted = true
  v.playsInline = true
  v.preload = 'metadata'

  try {
    await new Promise((resolve, reject) => {
      v.onloadedmetadata = resolve
      v.onerror = () => reject(new Error('video load'))
    })
    const dur = v.duration || 0
    // صغير أصلاً أو طويل جدًا → من غير ترميز
    if (file.size < 2.5 * 1024 * 1024 || !isFinite(dur) || dur <= 0 || dur > 90) return file
    if (!('captureStream' in HTMLCanvasElement.prototype)) return file

    const targetH = Math.min(720, v.videoHeight || 720)
    const scale = targetH / (v.videoHeight || targetH)
    const canvas = document.createElement('canvas')
    canvas.width = Math.round((v.videoWidth || 720) * scale)
    canvas.height = Math.round(targetH)
    const ctx = canvas.getContext('2d')

    const stream = canvas.captureStream(30)
    try {
      const vs = v.captureStream ? v.captureStream() : null
      if (vs) vs.getAudioTracks().forEach((t) => stream.addTrack(t))
    } catch (e) {}

    const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
      ? 'video/webm;codecs=vp9'
      : (MediaRecorder.isTypeSupported('video/webm;codecs=vp8') ? 'video/webm;codecs=vp8' : 'video/webm')
    const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 1100000 })
    const chunks = []
    rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data) }

    const done = new Promise((resolve) => { rec.onstop = () => resolve(new Blob(chunks, { type: 'video/webm' })) })

    v.currentTime = 0
    await v.play()
    rec.start(250)
    let raf = null
    const draw = () => {
      if (v.paused || v.ended) return
      ctx.drawImage(v, 0, 0, canvas.width, canvas.height)
      if (onProgress) onProgress(Math.min(1, v.currentTime / dur))
      raf = requestAnimationFrame(draw)
    }
    draw()

    await new Promise((resolve) => {
      v.onended = resolve
      setTimeout(resolve, Math.min(dur * 1000 + 1500, 95000))
    })
    if (raf) cancelAnimationFrame(raf)
    if (rec.state !== 'inactive') rec.stop()
    const out = await done
    URL.revokeObjectURL(url)
    if (out && out.size && out.size < file.size) return out
    return file
  } catch (e) {
    URL.revokeObjectURL(url)
    return file
  }
}
