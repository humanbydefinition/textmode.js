/**
 * @title Textmodifier.secs3
 */
const getFontSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: getFontSize() });
const labelLayer = t.layers.add({ fontSize: getFontSize() });
const SPANS = [1.5, 2.5, 4.0];
const PHASES = ['CLEAR', 'WARN', 'TRAIN', 'RESET'];
let spanIndex = 0;
t.mouseClicked(() => (spanIndex = (spanIndex + 1) % SPANS.length));
t.keyPressed((e) => e.key === ' ' && (spanIndex = (spanIndex + 1) % SPANS.length));
t.draw(() => {
	t.background(10, 14, 26);
	const span = SPANS[spanIndex];
	const phase = Math.floor(t.secs / span) % 4;
	const sub = (t.secs % span) / span;
	const { cols, rows } = t.grid;
	const [left, safeTop] = [-Math.floor((cols - 1) / 2), -Math.floor(rows / 2) + 11];
	const railY = Math.max(safeTop + 7, Math.floor((rows - 1) / 2) - 5);
	const gateX = Math.max(left + 6, -Math.floor(cols * 0.24));
	const spanW = Math.max(10, cols - 2);
	t.printAlign('left', 'middle');
	for (let s = 0; s < 14; s++) {
		const sx = left + 1 + ((Math.floor(t.secs * (2 + (s % 3)) + s * 13) + cols * 5) % spanW);
		const sy = safeTop + (s % Math.max(3, railY - safeTop - 4));
		t.cellColor(10, 14, 26);
		t.charColor(120, 165, 225);
		t.print((s + Math.floor(t.secs * 3)) % 2 === 0 ? '*' : '.', sx, sy);
	}
	t.cellColor(14, 22, 38);
	t.charColor(65, 95, 130);
	t.print('/\\'.repeat(Math.ceil(spanW / 2)).slice(0, spanW), left + 1, railY - 3, { markup: false });
	t.cellColor(10, 14, 26);
	t.charColor(85, 100, 130);
	t.print('=#='.repeat(Math.ceil(spanW / 3)).slice(0, spanW), left + 1, railY, { markup: false });
	t.charColor(190, 200, 220);
	for (let y = railY - 5; y <= railY; y++) t.print('|', gateX, y);
	t.charColor(phase === 0 ? 95 : 255, phase === 0 ? 235 : 85, phase === 0 ? 165 : 95);
	const warnLamp = (phase === 1 || phase === 2) && Math.floor(t.secs * 4) % 2 === 0 ? '(O .)' : '(. O)';
	t.print(phase === 0 ? ' (G) ' : warnLamp, gateX - 2, railY - 5, { markup: false });
	// Barrier arm sweeps smoothly from upright (-90 deg) down to horizontal (0 deg).
	const armAngle = (-Math.PI / 2) * (1 - [0, sub, 1, 1 - sub][phase]);
	const armGlyph = ['|', '/', '=', '/'][phase];
	for (let i = 1; i <= Math.min(10, left + cols - gateX - 3); i++) {
		const ax = gateX + Math.round(Math.cos(armAngle) * i);
		const ay = Math.max(safeTop, railY - 2 + Math.round(Math.sin(armAngle) * i * 0.6));
		t.charColor(i % 2 === 0 ? 255 : 235, i % 2 === 0 ? 85 : 235, i % 2 === 0 ? 95 : 245);
		t.print(armGlyph, ax, ay);
	}
	if (phase === 2) {
		const train = '[###][###][LOCO>';
		const headX = Math.round(left - train.length + sub * (cols + train.length));
		t.cellColor(30, 42, 74);
		t.charColor(95, 230, 255);
		t.print(train, headX, railY - 1, { markup: false });
	}
	const barW = Math.max(8, Math.min(34, cols - 6));
	const fill = Math.max(1, Math.round(sub * barW));
	t.printAlign('center', 'middle');
	t.cellColor(16, 22, 38);
	t.charColor(255, 195, 75);
	t.print(`[${'='.repeat(fill)}${'.'.repeat(barW - fill)}]`, 0, railY + 2, { markup: false });
	t.cellColor(10, 14, 26);
	for (let i = 0; i < 4; i++) {
		const px = Math.round((i - 1.5) * Math.min(10, Math.floor((cols - 4) / 4)));
		t.charColor(i === phase ? 255 : 70, i === phase ? 195 : 85, i === phase ? 75 : 115);
		t.print(i === phase ? `[${PHASES[i]}]` : PHASES[i], px, railY + 4, { markup: false });
	}
});
labelLayer.draw(() => {
	const span = SPANS[spanIndex];
	const phase = Math.floor(t.secs / span) % 4;
	const rows = [
		['TEXTMODIFIER.SECS3', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: DISCRETE TIMED CROSSING', [140, 210, 255]],
		['Math.floor(t.secs / span) % 4 cycles.', [140, 160, 190]],
		[`PHASE: ${PHASES[phase]}  SPAN: ${span.toFixed(1)}s`, [140, 255, 200]],
		['CLICK / SPACE: CYCLE 1.5 / 2.5 / 4.0s', [255, 200, 80]],
	];
	const [left, top] = [-Math.floor((labelLayer.grid.cols - 1) / 2), -Math.floor(labelLayer.grid.rows / 2)];
	const boxW = Math.max(...rows.map(([text]) => text.length)) + 2;
	t.clear();
	t.printAlign('left', 'top');
	t.char(' ');
	t.cellColor(6, 10, 22);
	t.translate(left + 1.5 + boxW / 2, top + 2.5 + rows.length / 2);
	t.rect(boxW, rows.length + 2);
	t.resetMatrix();
	rows.forEach(([text, color], i) => {
		t.charColor(...color);
		t.print(text, left + 3, top + 3 + i, { markup: false });
	});
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = getFontSize();
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
