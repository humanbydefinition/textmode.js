/**
 * @title Textmodifier.canvas
 */
const getFontSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: getFontSize() });
const labelLayer = t.layers.add({ fontSize: getFontSize() });
const FILTERS = [
	['NATURAL', 'none'],
	['SEPIA', 'sepia(0.95) contrast(1.22)'],
	['INFRARED', 'hue-rotate(135deg) saturate(1.85)'],
	['NEGATIVE', 'invert(0.92) hue-rotate(180deg)'],
];
let filterIdx = 0;
let rectMetrics = '0x0';

function applyFilter(next) {
	filterIdx = (next + FILTERS.length) % FILTERS.length;
	t.canvas.style.filter = FILTERS[filterIdx][1];
}
t.setup(() => applyFilter(0));
t.mouseClicked(() => applyFilter(filterIdx + 1));
t.keyPressed((e) => {
	if (e.key === ' ') applyFilter(filterIdx + 1);
	const num = Number(e.key);
	if (num >= 1 && num <= 4) applyFilter(num - 1);
});
t.draw(() => {
	t.background(10, 12, 22);
	const rect = t.canvas.getBoundingClientRect();
	rectMetrics = `${Math.round(rect.width)}x${Math.round(rect.height)}`;
	const { cols, rows } = t.grid;
	const safeTop = -Math.floor(rows / 2) + 11;
	const availH = Math.max(10, Math.floor(rows / 2) - safeTop - 3);
	const cy = safeTop + Math.floor(availH / 2) - 1;
	t.cellColor(10, 12, 22);
	t.charColor(60, 95, 145);
	const [bx, by] = [Math.floor(cols / 2) - 2, Math.floor(rows / 2) - 2];
	t.print('+---', -bx, safeTop);
	t.print('---+', bx - 3, safeTop);
	t.print('+---', -bx, by);
	t.print('---+', bx - 3, by);
	t.ambientLight(65, 80, 115);
	t.pointLight(255, 215, 130, 14, -10, 26);
	t.pointLight(90, 225, 255, -14, 10, 22);
	const r = Math.max(4, Math.min(cols * 0.18, availH * 0.36));
	t.translate(0, cy);
	t.rotateX(28 + Math.sin(t.secs * 0.9) * 18);
	t.rotateY(t.secs * 38);
	t.char('#');
	t.charColor(95, 235, 220);
	t.cellColor(18, 62, 82);
	t.torus(r, Math.max(1.5, r * 0.28), 20, 12);
	t.rotateZ(-t.secs * 54);
	t.char('@');
	t.charColor(255, 215, 105);
	t.cellColor(120, 68, 22);
	const boxS = Math.max(3, r * 0.68);
	t.box(boxS, boxS, boxS);
	t.resetMatrix();
	const barY = safeTop + availH + 1;
	t.printAlign('center', 'top');
	const strip = FILTERS.map(([n], i) => (i === filterIdx ? `[${i + 1}:${n}]` : ` ${i + 1}:${n} `)).join(' ');
	t.cellColor(14, 20, 36);
	t.charColor(255, 210, 95);
	t.print(strip, 0, barY - 1, { markup: false });
	t.cellColor(10, 12, 22);
	t.charColor(140, 200, 245);
	t.print(`<${t.canvas.tagName}> ${t.canvas.width}x${t.canvas.height}PX | CSS ${rectMetrics}`, 0, barY + 1, {
		markup: false,
	});
	t.printAlign('left', 'top');
});
labelLayer.draw(() => {
	const [left, top] = [-Math.floor((labelLayer.grid.cols - 1) / 2), -Math.floor(labelLayer.grid.rows / 2)];
	const rows = [
		['TEXTMODIFIER.CANVAS', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: DARKROOM OPTICAL FILTER DECK', [140, 210, 255]],
		['Applies CSS filter directly to canvas.', [140, 160, 190]],
		[`DOM ${t.canvas.width}x${t.canvas.height} | ${FILTERS[filterIdx][0]}`, [140, 255, 200]],
		['CLICK, SPACE OR 1-4: APPLY CSS FILTER', [255, 200, 80]],
	];
	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	t.char(' ');
	t.translate(left + 21.5, top + 5.5);
	t.rect(42, 8);
	t.resetMatrix();
	rows.forEach(([txt, color], i) => {
		t.charColor(...color);
		t.print(txt, left + 3, top + 3 + i, { markup: false });
	});
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = getFontSize();
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
