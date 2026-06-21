import { useState, useEffect, useRef, useCallback } from 'react'
import { TtsAudioPlayer } from '../lib/ttsPlayer'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000'

export default function useTts() {
  const [state, setState] = useState('idle')
  const [progress, setProgress] = useState(0)
  const [voice, setVoice] = useState('female')
  const [frequencies, setFrequencies] = useState([0, 0, 0, 0, 0, 0, 0, 0])
  const [availableVoices, setAvailableVoices] = useState([])

  const playerRef = useRef(null)
  const activeEngineRef = useRef('browser')

  useEffect(() => {
    playerRef.current = new TtsAudioPlayer()
    
    // Warm up the voices cache and register the voices changed event
    const loadVoices = () => {
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        setAvailableVoices(window.speechSynthesis.getVoices())
      }
    }
    
    loadVoices()
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = loadVoices
    }

    return () => {
      window.speechSynthesis.cancel()
      if (playerRef.current) playerRef.current.destroy()
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.onvoiceschanged = null
      }
    }
  }, [])

  const speakBrowser = useCallback((text, cb) => {
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    
    // Detect if text contains Arabic
    const isArabic = /[\u0600-\u06FF]/.test(text)
    utterance.lang = isArabic ? 'ar-EG' : 'en-US'

    const langPrefix = isArabic ? 'ar' : 'en'
    
    // Retrieve latest voices
    const currentVoices = availableVoices.length > 0 ? availableVoices : window.speechSynthesis.getVoices()
    const matchingVoices = currentVoices.filter(v => v.lang?.toLowerCase().startsWith(langPrefix))
    
    // Use all available voices if no language-matching voice was found
    const voicesList = matchingVoices.length > 0 ? matchingVoices : currentVoices

    let selected = null

    // Names that correspond to female and male speech synthesizer voices
    const femaleNames = ['jenny', 'zira', 'samantha', 'siri', 'victoria', 'karen', 'moira', 'tessa', 'aria', 'susan', 'hazel', 'heera', 'laila', 'sana', 'leila', 'hoda', 'salma', 'zariyah']
    const maleNames = ['guy', 'david', 'shakir', 'hamed', 'maged', 'tarik', 'alex', 'george', 'ravi', 'mark', 'sean', 'daniel']

    if (voicesList.length > 0) {
      // Prioritize natural/online/neural voices first for better quality
      const sortedVoices = [...voicesList].sort((a, b) => {
        const aName = a.name.toLowerCase()
        const bName = b.name.toLowerCase()
        const aNat = aName.includes('natural') || aName.includes('online') || aName.includes('google') || aName.includes('neural')
        const bNat = bName.includes('natural') || bName.includes('online') || bName.includes('google') || bName.includes('neural')
        if (aNat && !bNat) return -1
        if (!aNat && bNat) return 1
        return 0
      })

      selected = sortedVoices.find(v => {
        const n = v.name.toLowerCase()
        if (voice === 'female') {
          return femaleNames.some(name => n.includes(name)) || n.includes('female')
        } else {
          return maleNames.some(name => n.includes(name)) || n.includes('male')
        }
      })

      if (!selected) {
        selected = sortedVoices[0]
      }
    }

    if (selected) {
      utterance.voice = selected
      utterance.lang = selected.lang
    }
    
    utterance.rate = 1.0
    if (cb) {
      utterance.onend = cb
      utterance.onerror = cb
    }
    window.speechSynthesis.speak(utterance)
  }, [voice, availableVoices])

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
