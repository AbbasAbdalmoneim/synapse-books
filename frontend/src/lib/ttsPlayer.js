export class TtsAudioPlayer {
  constructor() {
    this.audio = new Audio()
    this._onEnded = null
    this._onProgress = null
    
    this.audio.addEventListener('ended', () => {
      if (this._onEnded) this._onEnded()
    })
    
    this.audio.addEventListener('timeupdate', () => {
      if (this._onProgress && this.audio.duration) {
        this._onProgress((this.audio.currentTime / this.audio.duration) * 100)
      }
    })
  }

  async play(audioBlob) {
    this.stop()
    const url = URL.createObjectURL(audioBlob)
    this.audio.src = url
    await this.audio.play()
    return new Promise((resolve) => {
      const handler = () => {
        this.audio.removeEventListener('ended', handler)
        resolve()
      }
      this.audio.addEventListener('ended', handler)
    })
  }

  pause() {
    this.audio.pause()
  }

  resume() {
    return this.audio.play()
  }

  stop() {
    this.audio.pause()
    this.audio.currentTime = 0
    if (this.audio.src) {
        URL.revokeObjectURL(this.audio.src)
        this.audio.src = ''
    }
  }

  onEnded(callback) {
    this._onEnded = callback
  }

  onProgress(callback) {
    this._onProgress = callback
  }
}
