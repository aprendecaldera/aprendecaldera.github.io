// La plantilla de ParaClima ya incluye la firma y el cargo del director.
const VERIFY = "aprendecaldera.github.io/verificar";
const BG = new URL("../assets/certificado-paraclima.png", import.meta.url).href;
const load = src => new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = src; });

function spaced(x, t, px, ls, X, Y, maxW, font, color) {
  let size = px;
  for (; size > 14; size--) { x.font = font.replace("{s}", size); const w = [...t].reduce((a, ch) => a + x.measureText(ch).width + ls * size / px, 0); if (w <= maxW) break; }
  x.font = font.replace("{s}", size); x.fillStyle = color; let cx = X;
  for (const ch of t) { x.fillText(ch, cx, Y); cx += x.measureText(ch).width + ls * size / px; }
}

function participant(ctx, name) {
  const text = name.trim().normalize("NFC");
  const font = size => 'italic ' + size + 'px "Segoe Script", "Snell Roundhand", "URW Chancery L", Georgia, serif';
  ctx.font = font(85);
  // Medir la palabra entera conserva las ligaduras y las tildes.
  const max = 1210;
  const size = Math.min(85, Math.max(38, Math.floor(85 * max / (ctx.measureText(text).width || 1))));
  ctx.font = font(size);
  ctx.fillStyle = "#2f3e4d";
  ctx.fillText(text, 136, 545, max);
  const width = Math.min(max, ctx.measureText(text).width);
  if (width > 620) {
    ctx.fillStyle = "#bc8d0e";
    ctx.fillRect(135, 592, width + 2, 6);
  }
}

export async function drawCertificate(canvas, { name, course, date, code }) {
  const [bg] = await Promise.all([load(BG), document.fonts.load("400 46px Montserrat").catch(() => {})]);
  canvas.width = 2000; canvas.height = 1414;
  const x = canvas.getContext("2d");
  x.drawImage(bg, 0, 0, 2000, 1414);
  participant(x, name);
  spaced(x, course.toUpperCase(), 46, 4, 136, 800, 1240, "400 {s}px Montserrat, Arial, sans-serif", "#98701d");
  x.font = "500 26px Montserrat, Arial, sans-serif"; x.fillStyle = "#3c4a57";
  x.fillText(date, 136, 897, 343);
  x.font = "500 23px Montserrat, Arial, sans-serif"; x.fillStyle = "#405468";
  x.fillText("Código de verificación: " + code + "  ·  " + VERIFY, 136, 965, 1230);
  return canvas;
}

export async function downloadCertificate(data, filename) {
  const c = document.createElement("canvas");
  await drawCertificate(c, data);
  if (!window.jspdf) throw new Error("jspdf");
  const pdf = new window.jspdf.jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  pdf.addImage(c.toDataURL("image/jpeg", 0.92), "JPEG", 0, 0, 297, 210);
  pdf.link(19, 139, 182, 7, {url: "https://" + VERIFY + "/?c=" + encodeURIComponent(data.code)});
  pdf.save(filename);
}
