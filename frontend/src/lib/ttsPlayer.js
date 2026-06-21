export class TtsAudioPlayer {
  constructor() {
    this.audio = null
    this.audioContext = null
    this.source = null
    this.analyser = null
    this.dataArray = null
    this._rafId = null
    this._onEnded = null
    this._onProgress = null
    this._onVisualization = null
  }

  async play(blob) {
    this.stop()

    const audio = new Audio()
    this.audio = audio
    const url = URL.createObjectURL(blob)
    audio.src = url

    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)()
    }
    this.source = this.audioContext.createMediaElementSource(audio)
    this.analyser = this.audioContext.createAnalyser()
    this.analyser.fftSize = 64
    this.dataArray = new Uint8Array(this.analyser.frequencyBinCount)
    this.source.connect(this.analyser)
    this.analyser.connect(this.audioContext.destination)

    audio.addEventListener('ended', this._handleEnded)
    audio.addEventListener('timeupdate', this._handleTimeUpdate)

    this._startVis()

    await audio.play()
    return new Promise((resolve) => {
      const handler = () => {
        audio.removeEventListener('ended', handler)
        resolve()
      }
      audio.addEventListener('ended', handler)
    })
  }

  _handleEnded = () => {
    this._stopVis()
    if (this._onEnded) this._onEnded()
  }

  _handleTimeUpdate = () => {
    if (this._onProgress && this.audio?.duration) {
      this._onProgress((this.audio.currentTime / this.audio.duration) * 100)
    }
  }

  _startVis() {
    const update = () => {
      if (this.analyser && this.dataArray && this.audio && !this.audio.paused) {
        this.analyser.getByteFrequencyData(this.dataArray)
        if (this._onVisualization) {
          const bins = this.dataArray
          const idx = [1, 2, 3, 4, 5, 6, 7, 8]
          this._onVisualization(idx.map(i => bins[Math.min(i, bins.length - 1)]))
        }
      }
      if (this.audio) {
        this._rafId = requestAnimationFrame(update)
      }
    }
    this._rafId = requestAnimationFrame(update)
  }

  _stopVis() {
    if (this._rafId) cancelAnimationFrame(this._rafId)
    this._rafId = null
  }

  _cleanupAudio() {
    this._stopVis()
    if (this.source) {
      try { this.source.disconnect() } catch {}
      this.source = null
    }
    if (this.analyser) {
      try { this.analyser.disconnect() } catch {}
      this.analyser = null
    }
    if (this.audio) {
      this.audio.pause()
      this.audio.src = ''
      this.audio = null
    }
  }

  pause() {
    if (this.audio) this.audio.pause()
  }

  resume() {
    if (this.audio) {
      this._startVis()
      return this.audio.play()
    }
  }

  stop() {
    this._stopVis()
    if (this.audio) {
      this.audio.pause()
      this.audio.currentTime = 0
    }
    this._cleanupAudio()
    this.dataArray = null
  }

  seek(pct) {
    if (this.audio && this.audio.duration) {
      this.audio.currentTime = (pct / 100) * this.audio.duration
    }
  }

  destroy() {
    this.stop()
    if (this.audioContext) {
      this.audioContext.close()
      this.audioContext = null
    }
  }

  onEnded(cb) { this._onEnded = cb }
  onProgress(cb) { this._onProgress = cb }
  onVisualization(cb) { this._onVisualization = cb }
}
