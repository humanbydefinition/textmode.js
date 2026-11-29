/**
 * @title TextmodeLayer.drawFramebuffer
 */
const fontSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: fontSize() });
const artLayer = t.layers.add({ fontSize: fontSize() });
artLayer.opacity(0);
const labelLayer = t.layers.add({ fontSize: fontSize() });
let phase = 0;
let paused = false;
let swapped = false;

function toggleState() {
	paused = !paused;
	if (!paused) swapped = !swapped;
}
t.mouseClicked(toggleState);
t.keyPressed((e) => e.key === ' ' && toggleState());
artLayer.draw(() => {
	t.clear();
	if (!paused) phase += 0.04;
	const span = Math.max(10, Math.min(artLayer.grid.cols, artLayer.grid.rows) * 0.92);
	const coral = swapped ? [85, 235, 215] : [255, 105, 140];
	const aqua = swapped ? [255, 105, 140] : [85, 235, 215];
	t.char('.');
	t.charColor(110, 50, 120);
	t.cellColor(42, 18, 52);
	t.ellipse(span, span * 0.85);
	t.translate(Math.cos(phase) * span * 0.18, Math.sin(phase) * span * 0.14);
	t.rotateZ(phase * 48);
	t.char('*');
	t.charColor(...coral);
	t.cellColor(88, 24, 48);
	t.rect(span * 0.72, span * 0.28);
	t.resetMatrix();
	t.translate(Math.cos(phase + 2.1) * span * 0.2, Math.sin(phase + 2.1) * span * 0.16);
	t.char('+');
	t.charColor(...aqua);
	t.cellColor(18, 66, 72);
	t.ellipse(span * 0.52, span * 0.52);
});
t.draw(() => {
	t.background(18, 10, 22);
	const fb = artLayer.drawFramebuffer;
	if (!fb) return;
	const { cols, rows } = t.grid;
	const safeTop = -Math.floor(rows / 2) + 11;
	const availH = Math.max(10, Math.floor(rows / 2) - safeTop - 1);
	const tileW = Math.max(8, Math.floor((cols - 6) / 2));
	const tileH = Math.max(5, Math.floor(availH / 2));
	const centerY = safeTop + Math.floor(availH / 2);
	const angles = [0, 90, 270, 180];
	for (let i = 0; i < 4; i++) {
		t.translate((i % 2 === 0 ? -0.5 : 0.5) * tileW, centerY + (i < 2 ? -0.5 : 0.5) * tileH);
		t.rotateZ(angles[i]);
		t.image(fb, tileW, tileH);
		t.resetMatrix();
	}
	t.charColor(255, 105, 140);
	t.cellColor(18, 10, 22);
	t.print('<>', -1, centerY);
});
labelLayer.draw(() => {
	const [left, top] = [-Math.floor((labelLayer.grid.cols - 1) / 2), -Math.floor(labelLayer.grid.rows / 2)];
	const fb = artLayer.drawFramebuffer;
	const rows = [
		['TEXTMODELAYER.DRAWFRAMEBUFFER', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: KALEIDOSCOPE MIRROR GALLERY', [140, 210, 255]],
		['Projects pre-ASCII cells into 2x2.', [140, 160, 190]],
		[`FBO: ${fb ? `${fb.width}x${fb.height}` : 'INIT'} | ${paused ? 'FROZEN' : 'LIVE'}`, [140, 255, 200]],
		['CLICK OR SPACE: FREEZE / SWAP TINT', [255, 200, 80]],
	];
	const width = Math.max(...rows.map(([text]) => text.length)) + 2;
	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	t.char(' ');
	t.translate(left + 2 + (width - 1) / 2, top + 2 + (rows.length + 1) / 2);
	t.rect(width, rows.length + 2);
	t.resetMatrix();
	rows.forEach(([text, color], i) => {
		t.charColor(...color);
		t.print(text, left + 3, top + 3 + i, { markup: false });
	});
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = fontSize();
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
