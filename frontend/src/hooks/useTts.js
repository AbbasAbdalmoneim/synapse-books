import { useState, useEffect, useRef, useCallback } from 'react'
import { TtsAudioPlayer } from '../lib/ttsPlayer'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000'
const VOICE_KEY = 'synapse_tts_voice'
const RATE_KEY = 'synapse_tts_rate'
const SILENT = [0, 0, 0, 0, 0, 0, 0, 0]

// Recently generated audio, so replaying a page or switching back is instant
const audioCache = new Map() // `${voice}|${text}` -> Blob
function cacheAudio(key, blob) {
  audioCache.set(key, blob)
  while (audioCache.size > 12) audioCache.delete(audioCache.keys().next().value)
}

// Names of common built-in voices, used only when the server voice is unavailable
const FEMALE_NAMES = ['jenny', 'aria', 'ava', 'emma', 'zira', 'samantha', 'siri', 'victoria', 'karen', 'moira', 'tessa', 'susan', 'hazel', 'heera', 'serena', 'allison', 'laila', 'sana', 'leila', 'hoda', 'salma', 'zariyah', 'female', 'woman']
const MALE_NAMES = ['guy', 'andrew', 'brian', 'david', 'mark', 'daniel', 'alex', 'fred', 'george', 'ravi', 'sean', 'aaron', 'arthur', 'rishi', 'shakir', 'hamed', 'maged', 'tarik', 'majed', 'male', 'man']

const hasName = (voice, names) => {
  const n = voice.name.toLowerCase()
  return names.some((name) => new RegExp(`\\b${name}\\b`).test(n))
}

export default function useTts() {
  const [state, setState] = useState('idle')
  const [progress, setProgress] = useState(0)
  const [voice, setVoiceState] = useState(() => localStorage.getItem(VOICE_KEY) === 'male' ? 'male' : 'female')
  const [rate, setRateState] = useState(() => Number(localStorage.getItem(RATE_KEY)) || 1)
  const [frequencies, setFrequencies] = useState(SILENT)

  // Refs always hold the latest choice, so a switch applies on the very next play
  const voiceRef = useRef(voice)
  const rateRef = useRef(rate)
  const playerRef = useRef(null)
  const activeEngineRef = useRef('browser')
  const requestIdRef = useRef(0)

  useEffect(() => {
    playerRef.current = new TtsAudioPlayer()
    playerRef.current.setRate(rateRef.current)
    // Warm up the browser's voice list (it loads asynchronously)
    window.speechSynthesis?.getVoices()
    return () => {
      window.speechSynthesis?.cancel()
      playerRef.current?.destroy()
    }
  }, [])

  const setVoice = useCallback((v) => {
    voiceRef.current = v
    setVoiceState(v)
    localStorage.setItem(VOICE_KEY, v)
  }, [])

  const setRate = useCallback((r) => {
    rateRef.current = r
    setRateState(r)
    localStorage.setItem(RATE_KEY, String(r))
    playerRef.current?.setRate(r)
  }, [])

  // Fallback: the phone/computer's own voices
  const speakBrowser = useCallback((text, gender, onDone) => {
    const synth = window.speechSynthesis
    if (!synth) return onDone?.()
    synth.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    const isArabic = /[\u0600-\u06FF]/.test(text)
    const lang = isArabic ? 'ar' : 'en'
    utterance.lang = isArabic ? 'ar-EG' : 'en-US'

    const voices = synth.getVoices().filter((v) => v.lang?.toLowerCase().startsWith(lang))
    const natural = (v) => /natural|online|neural|google|premium|enhanced/i.test(v.name)
    const sorted = [...voices].sort((a, b) => Number(natural(b)) - Number(natural(a)))
    const wanted = gender === 'male' ? MALE_NAMES : FEMALE_NAMES
    const other = gender === 'male' ? FEMALE_NAMES : MALE_NAMES
    const match =
      sorted.find((v) => hasName(v, wanted)) ||
      sorted.find((v) => !hasName(v, other)) ||
      sorted[0]

    if (match) {
      utterance.voice = match
      utterance.lang = match.lang
    }
    // Many phones have just one voice per language. If we couldn't find the
    // right gender, change the pitch so the switch is still clearly audible.
    if (match && !hasName(match, wanted)) {
      utterance.pitch = gender === 'male' ? 0.7 : 1.25
    }
    utterance.rate = rateRef.current
    utterance.onend = () => onDone?.()
    utterance.onerror = () => onDone?.()
    synth.speak(utterance)
  }, [])

  const finish = useCallback(() => {
    setState('idle')
    setProgress(100)
    setFrequencies(SILENT)
  }, [])

  /** Reads `text` aloud. `voiceOverride` forces a voice for this call. */
  const play = useCallback(async (text, voiceOverride) => {
    if (!text) return
    const gender = voiceOverride || voiceRef.current
    const requestId = ++requestIdRef.current

    setState('loading')
    setProgress(0)
    setFrequencies(SILENT)

    try {
      const key = `${gender}|${text}`
      let blob = audioCache.get(key)
      if (!blob) {
        const res = await fetch(`${API_BASE}/api/tts`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text, voice: gender }),
        })
        if (!res.ok) throw new Error(`TTS API error: ${res.status}`)
        blob = await res.blob()
        cacheAudio(key, blob)
      }
      if (requestId !== requestIdRef.current) return // stopped or replaced meanwhile

      const player = playerRef.current
      activeEngineRef.current = 'api'
      player.onEnded(finish)
      player.onProgress((pct) => {
        setProgress(pct)
        if (pct >= 100) setFrequencies(SILENT)
      })
      player.onVisualization(setFrequencies)
      setState('playing')
      await player.play(blob)
    } catch (err) {
      if (requestId !== requestIdRef.current) return
      console.warn('Server voice unavailable, using the device voice:', err)
      activeEngineRef.current = 'browser'
      setState('playing')
      speakBrowser(text, gender, finish)
    }
  }, [speakBrowser, finish])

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
    } else if (state === 'playing') {
      window.speechSynthesis.pause()
      setState('paused')
    } else if (state === 'paused') {
      window.speechSynthesis.resume()
      setState('playing')
    }
  }, [state])

  const stop = useCallback(() => {
    requestIdRef.current++
    window.speechSynthesis?.cancel()
    playerRef.current?.stop()
    setState('idle')
    setProgress(0)
    setFrequencies(SILENT)
  }, [])

  const seek = useCallback((pct) => {
    if (activeEngineRef.current === 'api') playerRef.current?.seek(pct)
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
    rate,
    setRate,
    play,
    pause,
    stop,
    seek,
    frequencies,
    speakSelection,
  }
}
