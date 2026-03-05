import { useEffect, useRef } from 'react'
import './audioVisualizer.scss'

const HALF_BARS = 24
const BAR_COUNT = HALF_BARS * 2
const BAR_GAP = 2
const MIN_BAR_HEIGHT = 2
const BAR_RADIUS = 1.5

const AudioVisualizer = ({ streamRef, muted }) => {
  const canvasRef = useRef(null)
  const animationRef = useRef(null)
  const audioCtxRef = useRef(null)
  const prevHeightsRef = useRef(new Float32Array(BAR_COUNT))
  const mutedRef = useRef(muted)

  // Keep ref in sync so the draw loop reads the latest value without re-creating the effect
  useEffect(() => {
    mutedRef.current = muted
  }, [muted])

  useEffect(() => {
    const stream = streamRef?.current
    if (!stream) return

    let audioCtx
    try {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)()
    } catch (e) {
      return
    }
    audioCtxRef.current = audioCtx

    const analyser = audioCtx.createAnalyser()
    analyser.fftSize = 256
    analyser.smoothingTimeConstant = 0.82

    try {
      const source = audioCtx.createMediaStreamSource(stream)
      source.connect(analyser)
    } catch (e) {
      audioCtx.close()
      return
    }

    const bufferLength = analyser.frequencyBinCount
    const dataArray = new Uint8Array(bufferLength)
    const prevHeights = prevHeightsRef.current

    const draw = () => {
      const canvas = canvasRef.current
      if (!canvas) return

      const ctx = canvas.getContext('2d')
      const dpr = window.devicePixelRatio || 1
      const rect = canvas.getBoundingClientRect()

      if (canvas.width !== rect.width * dpr || canvas.height !== rect.height * dpr) {
        canvas.width = rect.width * dpr
        canvas.height = rect.height * dpr
        ctx.scale(dpr, dpr)
      }

      const width = rect.width
      const height = rect.height

      // Only read audio data when NOT muted
      if (!mutedRef.current) {
        analyser.getByteFrequencyData(dataArray)
      }
      ctx.clearRect(0, 0, width, height)

      const barWidth = (width - (BAR_COUNT - 1) * BAR_GAP) / BAR_COUNT
      const centerY = height / 2
      const centerX = width / 2
      const step = Math.max(1, Math.floor(bufferLength / HALF_BARS))

      ctx.shadowColor = 'rgba(0, 224, 234, 0.45)'
      ctx.shadowBlur = 6

      // Build mirrored values: center = loudest (low freq), edges = quietest (high freq)
      for (let i = 0; i < HALF_BARS; i++) {
        const dataIdx = i * step
        // When muted, force value to 0 so bars settle to MIN_BAR_HEIGHT
        const value = mutedRef.current ? 0 : (dataArray[dataIdx] || 0)
        const targetHeight = Math.max(MIN_BAR_HEIGHT, (value / 255) * (height * 0.9))
        const alpha = mutedRef.current ? 0.3 : 0.4 + (value / 255) * 0.6

        // Right half: bar index from center going right
        const rightIdx = HALF_BARS + i
        prevHeights[rightIdx] += (targetHeight - prevHeights[rightIdx]) * 0.25
        const rh = prevHeights[rightIdx]
        const rx = centerX + i * (barWidth + BAR_GAP)

        const rGrad = ctx.createLinearGradient(rx, centerY - rh / 2, rx, centerY + rh / 2)
        rGrad.addColorStop(0, `rgba(0, 224, 234, ${alpha})`)
        rGrad.addColorStop(0.5, `rgba(0, 224, 234, ${Math.min(1, alpha + 0.15)})`)
        rGrad.addColorStop(1, `rgba(0, 224, 234, ${alpha})`)
        ctx.fillStyle = rGrad
        ctx.beginPath()
        ctx.roundRect(rx, centerY - rh / 2, barWidth, rh, BAR_RADIUS)
        ctx.fill()

        // Left half: mirror of right
        const leftIdx = HALF_BARS - 1 - i
        prevHeights[leftIdx] += (targetHeight - prevHeights[leftIdx]) * 0.25
        const lh = prevHeights[leftIdx]
        const lx = centerX - (i + 1) * (barWidth + BAR_GAP)

        const lGrad = ctx.createLinearGradient(lx, centerY - lh / 2, lx, centerY + lh / 2)
        lGrad.addColorStop(0, `rgba(0, 224, 234, ${alpha})`)
        lGrad.addColorStop(0.5, `rgba(0, 224, 234, ${Math.min(1, alpha + 0.15)})`)
        lGrad.addColorStop(1, `rgba(0, 224, 234, ${alpha})`)
        ctx.fillStyle = lGrad
        ctx.beginPath()
        ctx.roundRect(lx, centerY - lh / 2, barWidth, lh, BAR_RADIUS)
        ctx.fill()
      }

      ctx.shadowBlur = 0
      animationRef.current = requestAnimationFrame(draw)
    }

    draw()

    return () => {
      cancelAnimationFrame(animationRef.current)
      audioCtx.close().catch(() => {})
      audioCtxRef.current = null
      prevHeightsRef.current = new Float32Array(BAR_COUNT)
    }
  }, [streamRef?.current])

  return (
    <div className='audio-visualizer'>
      <canvas ref={canvasRef} className='audio-visualizer__canvas' />
    </div>
  )
}

export default AudioVisualizer
