import { useState, useEffect, useRef, useCallback } from 'react'
import { TtsAudioPlayer } from '../lib/ttsPlayer'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000'

export default function useTts() {
  const [state, setState] = useState('idle')
  const [progress, setProgress] = useState(0)
  const [voice, setVoice] = useState('female')
  const [frequencies, setFrequencies] = useState([0, 0, 0, 0, 0, 0, 0, 0])

  const playerRef = useRef(null)
  const activeEngineRef = useRef('browser')

  useEffect(() => {
    playerRef.current = new TtsAudioPlayer()
    return () => {
      window.speechSynthesis.cancel()
      if (playerRef.current) playerRef.current.destroy()
    }
  }, [])

  const speakBrowser = useCallback((text, cb) => {
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    const enVoices = window.speechSynthesis.getVoices().filter(v => v.lang?.startsWith('en'))
    const selected = enVoices.find(v => {
      const n = v.name.toLowerCase()
      const isFemale = n.includes('female') || n.includes('zira') || n.includes('samantha') || n.includes('google') || n.includes('microsoft') && !n.includes('david') && !n.includes('mark')
      return voice === 'female' ? isFemale : !isFemale
    }) || enVoices[0]
    if (selected) { utterance.voice = selected; utterance.lang = selected.lang }
    else { utterance.lang = 'en-US' }
    utterance.rate = 1.0
    if (cb) {
      utterance.onend = cb
      utterance.onerror = cb
    }
    window.speechSynthesis.speak(utterance)
  }, [voice])

  const play = useCallback(async (text) => {
    if (!text) return

    setState('playing')
    setProgress(0)
    setFrequencies([0, 0, 0, 0, 0, 0, 0, 0])

    try {
      const res = await fetch(`${API_BASE}/api/tts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, voice }),
      })

      if (!res.ok) throw new Error(`TTS API error: ${res.status}`)

      const blob = await res.blob()
      const player = playerRef.current
      activeEngineRef.current = 'api'

      player.onEnded(() => {
        setState('idle')
        setProgress(100)
        setFrequencies([0, 0, 0, 0, 0, 0, 0, 0])
      })
      player.onProgress((pct) => {
        setProgress(pct)
        if (pct >= 100) setFrequencies([0, 0, 0, 0, 0, 0, 0, 0])
      })
      player.onVisualization((data) => {
        setFrequencies(data)
      })

      await player.play(blob)
    } catch (err) {
      console.error('Edge TTS failed, using browser:', err)
      activeEngineRef.current = 'browser'
      setState('playing')

      speakBrowser(text, () => {
        setState('idle')
        setProgress(100)
        setFrequencies([0, 0, 0, 0, 0, 0, 0, 0])
      })
    }
  }, [voice, speakBrowser])

  const pause = useCallback(() => {
    if (activeEngineRef.current === 'api') {
      const player = playerRef.current
      if (player && state === 'playing') {
        player.pause()
        setState('paused')
      } else if (player && state === 'paused') {
        player.resume()
        setState('playing')
      }
    } else {
      if (state === 'playing') {
        window.speechSynthesis.pause()
        setState('paused')
      } else if (state === 'paused') {
        window.speechSynthesis.resume()
        setState('playing')
      }
    }
  }, [state])

  const stop = useCallback(() => {
    window.speechSynthesis.cancel()
    if (playerRef.current) playerRef.current.stop()
    setState('idle')
    setProgress(0)
    setFrequencies([0, 0, 0, 0, 0, 0, 0, 0])
  }, [])

  const seek = useCallback((pct) => {
    if (activeEngineRef.current === 'api') {
      const player = playerRef.current
      if (player) player.seek(pct)
    }
  }, [])

  const speakSelection = useCallback((text) => {
    if (!text) return
    stop()
    play(text)
  }, [stop, play])

  return {
    state,
    progress,
    voice,
    setVoice,
    play,
    pause,
    stop,
    seek,
    frequencies,
    speakSelection,
  }
}
