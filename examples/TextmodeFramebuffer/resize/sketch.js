/**
 * @title TextmodeFramebuffer.resize
 */
const cellSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: cellSize() });
const labelLayer = t.layers.add({ fontSize: cellSize() });
const RATIOS = ['3:2', '16:9', '21:9', '4:3'];
const WIDTHS = [18, 28, 34, 16];
const HEIGHTS = [12, 10, 8, 14];
let presetIndex = 0;
const fb = t.createFramebuffer({ width: WIDTHS[0], height: HEIGHTS[0] });

function stepAspect(delta) {
	presetIndex = (presetIndex + delta + RATIOS.length) % RATIOS.length;
}
t.mouseClicked(() => stepAspect(1));
t.keyPressed((e) => {
	if (e.key === 'ArrowRight' || e.key === ' ') stepAspect(1);
	else if (e.key === 'ArrowLeft') stepAspect(-1);
});

t.draw(() => {
	t.background(10, 14, 24);
	const targetW = Math.min(WIDTHS[presetIndex], Math.max(12, t.grid.cols - 6));
	const targetH = Math.min(HEIGHTS[presetIndex], Math.max(6, t.grid.rows - 16));
	if (fb.width !== targetW || fb.height !== targetH) fb.resize(targetW, targetH);

	fb.begin();
	t.background(158, 62, 92);
	const w = fb.width;
	const h = fb.height;
	t.char('O');
	t.charColor(255, 242, 145);
	t.cellColor(245, 162, 58);
	t.translate(w * 0.18, -h * 0.08 + Math.sin(t.secs * 1.4) * 0.5);
	t.ellipse(3, 3);
	t.resetMatrix();
	t.char('^');
	t.charColor(165, 108, 152);
	t.cellColor(38, 26, 62);
	t.triangle(-w * 0.52, h * 0.25, -w * 0.14, -h * 0.24, w * 0.24, h * 0.25);
	t.cellColor(28, 20, 48);
	t.triangle(-w * 0.06, h * 0.25, w * 0.26, -h * 0.16, w * 0.54, h * 0.25);
	t.char('~');
	t.charColor(125, 175, 240);
	t.cellColor(20, 26, 58);
	t.translate(0, h * 0.38);
	t.rect(w, Math.max(2, h * 0.28));
	fb.end();

	const centerY = Math.max(-Math.floor(t.grid.rows / 2) + 19, 2);
	const leftX = -targetW / 2 - 0.5;
	const topY = centerY - targetH / 2 - 0.5;
	t.printAlign('left', 'top');
	t.charColor(255, 196, 72);
	t.cellColor(10, 14, 24);
	t.print(`+-${' '.repeat(targetW - 2)}-+`, leftX, topY);
	t.print(`|${' '.repeat(targetW)}|`, leftX, topY + 1);
	t.print(`|${' '.repeat(targetW)}|`, leftX, topY + targetH);
	t.print(`+-${' '.repeat(targetW - 2)}-+`, leftX, topY + targetH + 1);
	t.translate(0, centerY);
	t.image(fb);
	t.resetMatrix();
	t.printAlign('center', 'middle');
	t.print(`${RATIOS[presetIndex]}  [${fb.width}x${fb.height}]`, 0, topY + targetH + 2.5, { markup: false });
});

labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const lines = [
		['TEXTMODEFRAMEBUFFER.RESIZE', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: VIEWFINDER ASPECT MASK', [140, 210, 255]],
		['resize() adapts the live FBO size.', [140, 160, 190]],
		[`ASPECT: ${RATIOS[presetIndex]} | FB ${fb.width}x${fb.height}`, [140, 255, 200]],
		['CLICK/SPACE/ARROWS: STEP ASPECT', [255, 200, 80]],
	];
	t.clear();
	t.printAlign('left', 'top');
	t.char(' ');
	t.cellColor(6, 10, 22);
	t.translate(left + 20.5, top + 5.5);
	t.rect(38, 8);
	t.resetMatrix();
	for (let i = 0; i < lines.length; i += 1) {
		t.charColor(...lines[i][1]);
		t.print(lines[i][0], left + 3, top + 3 + i, { markup: false });
	}
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	t.fontSize(cellSize());
	for (const layer of t.layers.all) layer.fontSize(cellSize());
});
