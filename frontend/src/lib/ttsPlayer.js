export const VOICE_MAP = {
  female: 'en-US-JennyNeural',
  male: 'en-US-GuyNeural',
}

export function getVoiceForGender(gender) {
  return VOICE_MAP[gender] || 'en-US-JennyNeural'
}

export class TtsAudioPlayer {
  constructor() {
    this.ctx = null
    this.source = null
    this._onEnded = null
  }

  async play(audioBlob) {
    this.stop()

    if (!this.ctx) {
      this.ctx = new AudioContext()
    }
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume()
    }

    const buf = await this.ctx.decodeAudioData(await audioBlob.arrayBuffer())

    this.source = this.ctx.createBufferSource()
    this.source.buffer = buf
    this.source.connect(this.ctx.destination)

    return new Promise((resolve) => {
      this.source.onended = () => {
        if (this._onEnded) {
          this._onEnded()
          this._onEnded = null
        }
        resolve()
      }
      this.source.start()
    })
  }

  pause() {
    if (this.ctx && this.ctx.state === 'running') {
      return this.ctx.suspend()
    }
  }

  resume() {
    if (this.ctx && this.ctx.state === 'suspended') {
      return this.ctx.resume()
    }
  }

  stop() {
    if (this.source) {
      try { this.source.stop() } catch { /* already stopped */ }
      this.source = null
    }
    if (this.ctx && this.ctx.state !== 'closed') {
      this.ctx.close().catch(() => {})
      this.ctx = null
    }
    this._onEnded = null
  }

  onEnded(callback) {
    this._onEnded = callback
  }
}
