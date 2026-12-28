/* The ear of the AI agent (assets/js/admin-agent.js). It runs beside the page, in the part of the browser that handles sound, and passes on
   what the microphone hears in small pieces. It keeps nothing. */
registerProcessor('agent-mic', class extends AudioWorkletProcessor {
  constructor() { super(); this.piece = new Float32Array(2048); this.at = 0; this.open = true; this.port.onmessage = () => { this.open = false; }; }
  process([input]) {
    const sound = input[0];
    if (sound) for (const v of sound) { this.piece[this.at++] = v; if (this.at === 2048) { this.port.postMessage(this.piece, [this.piece.buffer]); this.piece = new Float32Array(2048); this.at = 0; } }
    return this.open;
  }
});
