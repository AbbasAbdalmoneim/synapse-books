const { EdgeTTS } = require('node-edge-tts')
const express = require('express')
const router = express.Router()
const fs = require('fs')
const path = require('path')
const os = require('os')

// Mapping of neural voices for different languages
// The "Multilingual" voices are Microsoft's newest and sound the most natural
const VOICE_MAP = {
  en: {
    female: 'en-US-AvaMultilingualNeural',
    male: 'en-US-AndrewMultilingualNeural',
  },
  ar: {
    female: 'ar-EG-SalmaNeural',
    male: 'ar-EG-ShakirNeural',
  }
}

router.post('/', async (req, res, next) => {
  try {
    const { text, voice = 'female' } = req.body
    if (!text || !text.trim()) {
      return res.status(400).json({ error: 'Text is required' })
    }

    // Detect if text contains Arabic characters
    const isArabic = /[\u0600-\u06FF]/.test(text)
    const lang = isArabic ? 'ar' : 'en'
    
    const voiceName = VOICE_MAP[lang][voice] || VOICE_MAP.en.female
    const tts = new EdgeTTS({ voice: voiceName, lang: isArabic ? 'ar-EG' : 'en-US', timeout: 20000 })
    const tmpFile = path.join(os.tmpdir(), `tts-${Date.now()}-${Math.random().toString(36).slice(2)}.mp3`)

    await tts.ttsPromise(text, tmpFile)

    const audio = fs.readFileSync(tmpFile)
    fs.unlink(tmpFile, () => {})

    res.set('Content-Type', 'audio/mpeg')
    res.set('X-TTS-Voice', voiceName)
    res.send(audio)
  } catch (err) {
    next(err)
  }
})

module.exports = router

