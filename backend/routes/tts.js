const { EdgeTTS } = require('node-edge-tts')
const express = require('express')
const router = express.Router()
const fs = require('fs')
const path = require('path')
const os = require('os')

const VOICE_MAP = {
  female: 'en-US-JennyNeural',
  male: 'en-US-GuyNeural',
}

router.post('/', async (req, res, next) => {
  try {
    const { text, voice = 'female' } = req.body
    if (!text || !text.trim()) {
      return res.status(400).json({ error: 'Text is required' })
    }

    const voiceName = VOICE_MAP[voice] || VOICE_MAP.female
    const tts = new EdgeTTS({ voice: voiceName })
    const tmpFile = path.join(os.tmpdir(), `tts-${Date.now()}-${Math.random().toString(36).slice(2)}.mp3`)

    await tts.ttsPromise(text, tmpFile)

    const audio = fs.readFileSync(tmpFile)
    fs.unlink(tmpFile, () => {})

    res.set('Content-Type', 'audio/mpeg')
    res.send(audio)
  } catch (err) {
    next(err)
  }
})

module.exports = router
