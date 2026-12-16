// Desenha o relógio fora da página: quando a página fica oculta (ex.: PiP aberto
// e você troca de app), o requestAnimationFrame da página para e os timers são
// estrangulados — mas o worker continua desenhando e gerando frames do vídeo.
const canvas = new OffscreenCanvas(1280, 720);
const ctx = canvas.getContext('2d');

function desenhar() {
  const agora = new Date();
  const hora = agora.toLocaleTimeString('pt-BR', { hour12: false });
  const data = agora.toLocaleDateString('pt-BR', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  });
  const { width: w, height: h } = canvas;

  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#111827');
  grad.addColorStop(1, '#1e3a5f');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = '#f59e0b';
  ctx.font = '700 230px system-ui, sans-serif';
  ctx.fillText(hora, w / 2, h / 2 - 40);

  ctx.fillStyle = '#d1d5db';
  ctx.font = '400 54px system-ui, sans-serif';
  ctx.fillText(data, w / 2, h / 2 + 150);

  const frac = (agora.getSeconds() + agora.getMilliseconds() / 1000) / 60;
  ctx.fillStyle = 'rgba(255,255,255,.15)';
  ctx.fillRect(140, h - 90, w - 280, 14);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(140, h - 90, (w - 280) * frac, 14);
}

const generator = new MediaStreamTrackGenerator({ kind: 'video' });
const writer = generator.writable.getWriter();
postMessage({ type: 'track', track: generator }, [generator]);

let escrevendo = false;
setInterval(() => {
  if (escrevendo) return;
  desenhar();
  const frame = new VideoFrame(canvas, { timestamp: performance.now() * 1000 });
  escrevendo = true;
  writer.write(frame)
    .catch(() => {})
    .finally(() => { frame.close(); escrevendo = false; });
}, 200);
