const messages = {
  unavailable: 'الميكروفون مش متاح هون. فيكي تطفي الشموع باللمس.',
  calibrate: 'لحظة صغيرة، خلي المكان هادي عشان نضبط الميكروفون…',
  active: 'الميكروفون شغّال. انفخي على الشموع ♥',
  denied: 'ما قدرنا نستخدم الميكروفون. فيكي تطفي الشموع باللمس.',
  noisy: 'الصوت حواليكي عالي. جرّبي بمكان أهدى أو طفي الشموع باللمس.',
  timeout: 'وقف الميكروفون. جرّبي مرة تانية أو طفي الشموع باللمس.',
};

export class Microphone {
  session = null;

  async start({ status, blow, stopped }) {
    if (this.session) return;
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia || !Context) {
      status(messages.unavailable);
      stopped();
      return;
    }
    const session = { stream: null, context: null, frame: 0, timer: 0, stopped };
    this.session = session;
    status('بانتظار إذن الميكروفون…');
    try {
      session.context = new Context();
      void session.context.resume().catch(() => {});
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, autoGainControl: false, noiseSuppression: false }, video: false });
      if (this.session !== session) {
        for (const track of stream.getTracks()) track.stop();
        return;
      }
      session.stream = stream;
      await session.context.resume();
      if (this.session !== session) return;
      const analyser = session.context.createAnalyser();
      analyser.fftSize = 1024;
      analyser.smoothingTimeConstant = 0.14;
      session.source = session.context.createMediaStreamSource(stream);
      session.source.connect(analyser);
      status(messages.calibrate);
      session.timer = setTimeout(() => {
        status(messages.timeout);
        this.stop();
      }, 26000);
      const wave = new Float32Array(analyser.fftSize);
      const spectrum = new Uint8Array(analyser.frequencyBinCount);
      const started = performance.now();
      const hzPerBin = session.context.sampleRate / analyser.fftSize;
      let baseline = 0;
      let samples = 0;
      let calibrated = false;
      let sustained = 0;
      let previous = started;
      const tick = (now) => {
        if (this.session !== session) return;
        analyser.getFloatTimeDomainData(wave);
        const rms = Math.sqrt(wave.reduce((sum, value) => sum + value * value, 0) / wave.length);
        if (now - started < 850) {
          baseline += rms;
          samples++;
        } else {
          if (!calibrated) {
            baseline /= Math.max(samples, 1);
            if (baseline > 0.055) {
              status(messages.noisy);
              this.stop();
              return;
            }
            status(messages.active);
            calibrated = true;
          }
          analyser.getByteFrequencyData(spectrum);
          let mid = 0;
          let high = 0;
          let wideBins = 0;
          for (let bin = Math.ceil(200 / hzPerBin); bin < Math.min(spectrum.length, 7200 / hzPerBin); bin++) {
            const level = spectrum[bin];
            if (bin * hzPerBin < 1450) mid += level;
            else {
              high += level;
              if (level > 62) wideBins++;
            }
          }
          const gust = rms > Math.max(0.037, baseline * 3.1 + 0.014) && high > mid * 1.45 && wideBins >= 19;
          sustained = gust ? sustained + Math.min(40, now - previous) : Math.max(0, sustained - 44);
          if (sustained > 340) {
            this.stop();
            blow();
            return;
          }
        }
        previous = now;
        session.frame = requestAnimationFrame(tick);
      };
      for (const track of stream.getTracks()) track.addEventListener('ended', () => {
        if (this.session !== session) return;
        status(messages.unavailable);
        this.stop();
      }, { once: true });
      session.frame = requestAnimationFrame(tick);
    } catch {
      if (this.session !== session) return;
      status(messages.denied);
      this.stop();
    }
  }

  stop() {
    const session = this.session;
    if (!session) return;
    this.session = null;
    cancelAnimationFrame(session.frame);
    clearTimeout(session.timer);
    session.source?.disconnect();
    for (const track of session.stream?.getTracks() ?? []) track.stop();
    if (session.context && session.context.state !== 'closed') void session.context.close().catch(() => {});
    session.stopped();
  }
}
