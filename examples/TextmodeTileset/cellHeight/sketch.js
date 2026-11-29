/**
 * @title TextmodeTileset.cellHeight
 */
const ROOK = 'https://cdn.jsdelivr.net/gh/humanbydefinition/textmode.js@main/examples/assets/rookbyquintinstokes.png';
const SCALES = [8, 16, 24];
const getFontSize = () => (window.innerWidth < 700 ? 8 : 16);
let scaleIndex = window.innerWidth < 700 ? 0 : 1;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: SCALES[scaleIndex] });
const tileLayer = t.layers.add({ fontSize: SCALES[scaleIndex] });
const labelLayer = t.layers.add({ fontSize: getFontSize() });
let tileset = null;

function stepScale(delta) {
	if (!tileset) return;
	const fs = SCALES[(scaleIndex = (scaleIndex + delta + SCALES.length) % SCALES.length)];
	t.fontSize(fs);
	tileLayer.fontSize(fs);
}
function rackMetrics() {
	const [g, lb] = [t.grid, labelLayer.grid];
	const safeTop = Math.ceil((lb.offsetY + 11 * lb.cellHeight - g.offsetY) / g.cellHeight) - Math.floor(g.rows / 2);
	const botY = Math.floor((g.rows - 1) / 2) - 3;
	const rowsAvail = Math.max(4, botY - safeTop + 1);
	const leftTx = Math.max(-Math.floor((g.cols - 1) / 2) + 1, -10);
	return { botY, rowsAvail, leftTx };
}
t.setup(async () => {
	const fs = SCALES[scaleIndex];
	tileset = await tileLayer.loadTileset({ source: ROOK, columns: 16, rows: 16, fontSize: fs });
	tileLayer.fontSize(fs);
});
t.mouseClicked(() => stepScale(1));
t.keyPressed((e) => (e.key === 'ArrowDown' ? stepScale(-1) : (e.key === ' ' || e.key === 'ArrowUp') && stepScale(1)));
t.draw(() => {
	t.background(20, 10, 30);
	if (!tileset) return;
	const { botY, rowsAvail, leftTx } = rackMetrics();
	const rowH = tileset.cellHeight;
	t.printAlign('left', 'top');
	t.cellColor(20, 10, 30);
	t.charColor(180, 120, 255);
	t.print(`+${'='.repeat(11)}+`, leftTx - 1, botY + 1);
	for (let r = 0; r < rowsAvail; r++) {
		t.charColor(r === 0 ? 255 : 190, r === 0 ? 210 : 150, r === 0 ? 95 : 230);
		t.print(`|-- ${r * rowH}px`, leftTx + 12, botY - r);
	}
	t.charColor(255, 200, 95);
	t.print(`ROW PITCH: ${rowH}PX (${t.grid.rows} ROWS)`, leftTx - 1, botY + 2);
});
tileLayer.draw(() => {
	t.clear();
	if (!tileset) return;
	const { botY, rowsAvail, leftTx } = rackMetrics();
	const chars = tileset.characters;
	for (let b = 0; b < 6; b++) {
		const wave = 0.5 + 0.5 * Math.sin(t.secs * (2.2 + b * 0.4) + b * 0.9);
		const height = Math.max(1, Math.round(1 + wave * (rowsAvail - 1)));
		for (let step = 0; step < height; step++) {
			const top = step === height - 1;
			const ratio = step / Math.max(1, rowsAvail - 1);
			const idx = top ? 24 : ratio > 0.66 ? 175 : ratio > 0.33 ? 191 : 207;
			const shade = [Math.floor(130 + ratio * 125), Math.floor(95 + ratio * 100), 240];
			t.cellColor(38, 18, 56);
			t.charColor(...(top ? [255, 230, 110] : shade));
			t.print(chars[idx].character, leftTx + b * 2, botY - step);
		}
	}
});
labelLayer.draw(() => {
	const [left, top] = [-Math.floor((labelLayer.grid.cols - 1) / 2), -Math.floor(labelLayer.grid.rows / 2)];
	const h = tileset ? tileset.cellHeight : 0;
	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	t.print((' '.repeat(38) + '\n').repeat(8).slice(0, -1), left + 2, top + 2);
	const put = (r, txt, c) => {
		t.charColor(...c);
		t.print(txt, left + 3, top + 3 + r, { markup: false });
	};
	put(0, 'TEXTMODETILESET.CELLHEIGHT', [120, 240, 180]);
	put(1, '------------------------------------', [70, 100, 140]);
	put(2, 'CONCEPT: SYNTH PITCH EQUALIZER', [140, 210, 255]);
	put(3, 'Taller cellHeight fits fewer rows.', [140, 160, 190]);
	put(4, `HEIGHT: ${h}PX  GRID ROWS: ${tileLayer.grid.rows}`, [140, 255, 200]);
	put(5, 'CLICK, SPACE OR UP/DOWN: STEP HEIGHT', [255, 200, 80]);
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	scaleIndex = window.innerWidth < 700 ? 0 : 1;
	const fs = getFontSize();
	t.fontSize(fs);
	for (const layer of t.layers.all) layer.fontSize(fs);
});
