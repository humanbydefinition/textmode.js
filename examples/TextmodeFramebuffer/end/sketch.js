/**
 * @title TextmodeFramebuffer.end
 */
const MON_W = 24;
const MON_H = 12;
const cellSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: cellSize() });
const labelLayer = t.layers.add({ fontSize: cellSize() });
const fb = t.createFramebuffer({ width: MON_W, height: MON_H });
let frozen = false;
let radarAngle = 0;

t.mouseClicked(() => {
	frozen = !frozen;
});
t.keyPressed((e) => {
	if (e.key === ' ') frozen = !frozen;
});
t.draw(() => {
	if (!frozen) {
		radarAngle += 0.05;
		fb.begin();
		t.background(8, 24, 18);
		t.char('.');
		t.charColor(34, 115, 75);
		t.cellColor(8, 24, 18);
		t.ellipse(20, 10);
		t.char('/');
		t.charColor(95, 255, 165);
		t.cellColor(18, 68, 44);
		t.line(0, 0, Math.round(Math.cos(radarAngle) * 10), Math.round(Math.sin(radarAngle) * 5));
		t.printAlign('center', 'middle');
		t.charColor(210, 255, 230);
		t.print('*', Math.round(Math.cos(radarAngle * 0.6) * 7), Math.round(Math.sin(radarAngle * 0.6) * 3));
		fb.end();
	}
	// Drawing after fb.end() targets the main studio console again.
	t.background(14, 14, 20);
	const safeTop = -Math.floor(t.grid.rows / 2) + 11;
	const bottom = Math.floor(t.grid.rows / 2) - 2;
	const centerY = Math.floor((safeTop + bottom) / 2);
	t.translate(0, centerY);
	t.char(' ');
	t.cellColor(38, 42, 54);
	t.rect(MON_W + 4, MON_H + 2);
	t.image(fb, MON_W, MON_H);
	t.resetMatrix();

	t.printAlign('center', 'middle');
	t.charColor(255, 95, 115);
	t.cellColor(38, 42, 54);
	t.print(Math.floor(t.secs * 2) % 2 === 0 ? '[* ON AIR *]' : '[o ON AIR o]', 0, centerY - MON_H / 2 - 2);
	t.charColor(frozen ? 255 : 95, frozen ? 95 : 255, frozen ? 115 : 165);
	t.print(frozen ? 'FB CAPTURE: FROZEN' : 'FB CAPTURE: LIVE  ', 0, centerY + MON_H / 2 + 2);

	const waveW = Math.min(40, Math.max(24, t.grid.cols - 8));
	const glyphs = '.-~^~-';
	let topWave = '';
	let botWave = '';
	for (let i = 0; i < waveW; i++) {
		const idx = Math.floor((Math.sin(t.secs * 4 + i * 0.45) + 1) * 2.5);
		topWave += glyphs[idx];
		botWave += glyphs[5 - idx];
	}
	t.cellColor(14, 14, 20);
	t.charColor(255, 95, 115);
	t.print(topWave, 0, Math.max(safeTop, centerY - MON_H / 2 - 4), { markup: false });
	t.charColor(95, 255, 165);
	t.print(botWave, 0, Math.min(bottom, centerY + MON_H / 2 + 4), { markup: false });
});
labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const rows = [
		['TEXTMODEFRAMEBUFFER.END', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: BROADCAST MONITOR WALL', [140, 210, 255]],
		['end() returns draw target to canvas.', [140, 160, 190]],
		[`FB: ${frozen ? 'FROZEN' : 'LIVE  '} | STUDIO: TICKING`, [140, 255, 200]],
		['CLICK OR SPACE: FREEZE FB CAPTURE', [255, 200, 80]],
	];
	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	t.char(' ');
	t.translate(left + 20.5, top + 5.5);
	t.rect(38, 8);
	t.resetMatrix();
	for (let i = 0; i < rows.length; i++) {
		t.charColor(...rows[i][1]);
		t.print(rows[i][0], left + 3, top + 3 + i, { markup: false });
	}
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = cellSize();
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
