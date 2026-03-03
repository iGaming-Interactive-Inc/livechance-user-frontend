import { useEffect, useRef } from 'react'
import './audioVisualizer.scss'

const BAR_COLOR = '#00E0EA'
const BAR_COUNT = 32

const AudioVisualizer = ({ streamRef }) => {
  const canvasRef = useRef(null)
  const animationRef = useRef(null)
  const audioCtxRef = useRef(null)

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
    analyser.fftSize = 128
    analyser.smoothingTimeConstant = 0.8

    try {
      const source = audioCtx.createMediaStreamSource(stream)
      source.connect(analyser)
    } catch (e) {
      audioCtx.close()
      return
    }

    const bufferLength = analyser.frequencyBinCount
    const dataArray = new Uint8Array(bufferLength)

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

      analyser.getByteFrequencyData(dataArray)
      ctx.clearRect(0, 0, width, height)

      const step = Math.max(1, Math.floor(bufferLength / BAR_COUNT))
      const barWidth = (width / BAR_COUNT) - 1
      const centerY = height / 2

      for (let i = 0; i < BAR_COUNT; i++) {
        const dataIdx = i * step
        const value = dataArray[dataIdx] || 0
        const barHeight = Math.max(2, (value / 255) * (height * 0.85))
        const x = i * (barWidth + 1)

        ctx.fillStyle = BAR_COLOR
        ctx.globalAlpha = 0.6 + (value / 255) * 0.4
        ctx.fillRect(x, centerY - barHeight / 2, barWidth, barHeight)
      }
      ctx.globalAlpha = 1

      animationRef.current = requestAnimationFrame(draw)
    }

    draw()

    return () => {
      cancelAnimationFrame(animationRef.current)
      audioCtx.close().catch(() => {})
      audioCtxRef.current = null
    }
  }, [streamRef?.current])

  return (
    <div className='audio-visualizer'>
      <canvas ref={canvasRef} className='audio-visualizer__canvas' />
    </div>
  )
}

export default AudioVisualizer
