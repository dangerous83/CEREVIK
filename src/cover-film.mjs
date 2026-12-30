/* Puts a picture into a video as its last moment, in the browser, so that Instagram can take it as the cover.
   Instagram and TikTok let another program choose only a frame of the video, and Buffer refuses a cover that comes as a file of its own
   (VideoAssetInput.thumbnailUrl in developers.buffer.com). So the picture becomes a frame: it stands for a fifth of a second after the end.
   The picture is made anew at a high rate (Instagram makes its own, smaller copy anyway) and the sound is copied as it is.
   Mediabunny (mediabunny.dev, Mozilla Public License 2.0) reads and writes the MP4. The panel loads this file only when somebody uploads a cover.
   `node tools/make-cover-film.mjs` makes assets/js/cover-film.min.js from this. */
import { BlobSource, BufferTarget, Conversion, EncodedPacketSink, Input, Mp4OutputFormat, MP4, Output, QTFF, VideoSample } from 'mediabunny';

const HOLD = .2, MB = 1048576, LONG = 1920; // Instagram takes no side over 1920.
const even = n => Math.max(2, 2 * Math.round(n / 2));
export const can = () => typeof VideoEncoder === 'function' && typeof VideoDecoder === 'function';

/** `paint(canvas)` draws the cover in the size of the video. Gives back the new file and the moment of the cover in it, in milliseconds. */
export async function coverFilm({ film, paint, most = 95 * MB, progress = () => {}, signal }) {
  if (!can()) throw new Error('This browser cannot put a picture into a video. Please use Chrome, Edge or Safari on a computer, or choose a frame of the video.');
  const input = new Input({ source: new BlobSource(film), formats: [MP4, QTFF] });
  try {
    const track = await input.getPrimaryVideoTrack(); if (!track || !await track.canDecode()) throw new Error('This browser cannot open the video for changes. Please export it as MP4 (H.264), or choose a frame of the video.');
    const sound = await input.getPrimaryAudioTrack(), stats = await track.computePacketStats(), first = await track.getFirstTimestamp(), end = await track.computeDuration(), heardTo = sound ? await sound.computeDuration() : 0, long = Math.max(end, heardTo) - Math.max(0, first), hdr = await track.hasHighDynamicRange();
    const [w, h] = [await track.getDisplayWidth(), await track.getDisplayHeight()], k = Math.min(1, LONG / Math.max(w, h)), width = even(w * k), height = even(h * k), rate = Math.min(60, Math.max(10, stats.averagePacketRate || 30));
    // At least as many bits as the video has, and never a file that is too big to send.
    const heard = sound ? 200000 : 0, room = most * 8 * .92 / (long + HOLD) - heard, wish = Math.max(stats.averageBitrate * 1.3 * k, width * height * rate * .16); let bits = Math.round(Math.min(room, wish, 40e6));
    const face = Object.assign(document.createElement('canvas'), { width, height }); face.getContext('2d', { willReadFrequently: true }); paint(face);
    for (let go = 0; go < 2; go++) {
      const { buffer, at } = await write(bits, go); if (buffer.byteLength <= most) return { blob: new Blob([buffer], { type: 'video/mp4' }), at, seconds: at / 1000 + HOLD / 2, ratio: width / height };
      bits = Math.round(bits * .7 * most / buffer.byteLength);
    }
    throw new Error('With this cover the video gets over 95 MB. Please export it a little smaller, or choose a frame of the video.');

    async function write(bitrate, go) {
      const output = new Output({ format: new Mp4OutputFormat({ fastStart: 'in-memory' }), target: new BufferTarget() }), last = (await lastPacket(track)).timestamp; let start = -1, done = false;
      const conversion = await Conversion.init({ input, output, showWarnings: false,
        video: t => t !== track && t.id !== track.id ? { discard: true } : { codec: 'avc', bitrate, width, height, fit: 'fill', allowRotationMetadata: false, forceTranscode: true, keyFrameInterval: 2, process: sample => {
          if (hdr) sample = flat(sample);
          if (done || sample.timestamp < last - Math.max(0, first) - .5 / rate) return sample;
          // The cover comes after the last frame, and after the last of the sound: otherwise it would stand there until the sound is over.
          done = true; const from = Math.max(sample.timestamp + (sample.duration || 1 / rate), heardTo - Math.max(0, first)), n = Math.max(3, Math.round(HOLD * rate)), step = HOLD / n; start = from;
          const one = still(face, sample);
          return [sample, ...Array.from({ length: n }, (_, i) => one({ timestamp: from + i * step, duration: step, encodeOptions: { keyFrame: i === 0 } }))];
        } },
        audio: t => sound && t.id === sound.id ? { codec: 'aac' } : { discard: true } });
      if (!conversion.isValid || sound && !conversion.utilizedTracks.some(t => t.type === 'audio')) throw new Error('This browser cannot write this video. Please use Chrome, Edge or Safari on a computer, or choose a frame of the video.');
      conversion.onProgress = p => progress(Math.min(1, p)); const stop = () => conversion.cancel(); signal?.addEventListener('abort', stop, { once: true });
      try { await conversion.execute(); } finally { signal?.removeEventListener('abort', stop); }
      if (start < 0) throw new Error('The cover did not get into the video. Please try again, or choose a frame of the video.');
      return { buffer: output.target.buffer, at: Math.round((start + HOLD / 2) * 1000), go };
    }
  } finally { input.dispose?.(); }
}
/** The cover as one frame, in the same kind of colours as the frames of the video. A browser that turns a canvas into such a frame by itself uses
    the older formula (BT.601) and calls it the newer one, which makes red and green too strong. */
function still(face, like) {
  const { matrix, fullRange } = like.colorSpace || {}; if (!/^(I420|NV12)$/.test(like.format || '')) return more => new VideoSample(face, more); // Frames that came through a canvas: the cover goes the same way.
  const w = face.width, h = face.height, rgb = face.getContext('2d').getImageData(0, 0, w, h).data, out = new Uint8Array(w * h * 1.5), old = /^(smpte170m|bt470bg)$/.test(matrix || ''), [kr, kb] = old ? [.299, .114] : [.2126, .0722], kg = 1 - kr - kb, [low, high, wide] = fullRange ? [0, 255, 255] : [16, 219, 224];
  for (let i = 0, p = 0; i < w * h; i++, p += 4) out[i] = low + high * (kr * rgb[p] + kg * rgb[p + 1] + kb * rgb[p + 2]) / 255 + .5;
  for (let y = 0, u = w * h, v = u + w * h / 4; y < h; y += 2) for (let x = 0; x < w; x += 2, u++, v++) {
    let r = 0, g = 0, b = 0; for (const p of [y * w + x, y * w + x + 1, (y + 1) * w + x, (y + 1) * w + x + 1]) { r += rgb[p * 4]; g += rgb[p * 4 + 1]; b += rgb[p * 4 + 2]; }
    const l = kr * r + kg * g + kb * b; out[u] = 128 + wide * (b - l) / (2 * (1 - kb)) / 1020 + .5; out[v] = 128 + wide * (r - l) / (2 * (1 - kr)) / 1020 + .5;
  }
  return more => new VideoSample(out, { ...more, format: 'I420', codedWidth: w, codedHeight: h, colorSpace: like.colorSpace });
}
/** A frame of an HDR video in normal colours, as the browser shows it. Instagram gets a normal video. */
let sheet = null;
function flat(sample) {
  const w = sample.displayWidth, h = sample.displayHeight; if (sheet?.width !== w || sheet?.height !== h) sheet = new OffscreenCanvas(w, h);
  sample.draw(sheet.getContext('2d'), 0, 0, w, h); return new VideoSample(sheet, { timestamp: sample.timestamp, duration: sample.duration });
}
/** The packet that is shown last. With B-frames that is not always the last one in the file. */
async function lastPacket(track) {
  const sink = new EncodedPacketSink(track), end = await track.computeDuration(); return await sink.getPacket(end, { metadataOnly: true });
}
