/**
 * @title TextmodeTileset.maxGlyphDimensions
 */
const ROOK = 'https://cdn.jsdelivr.net/gh/humanbydefinition/textmode.js@main/examples/assets/rookbyquintinstokes.png';
const SCALES = [8, 16, 24];
const IDS = [245, 8, 15, 156, 3, 143];
const NAMES = ['ROOK', 'STAR', 'GEAR', 'CUBE', 'HEART', 'PI'];
const getFontSize = () => (window.innerWidth < 700 ? 8 : 16);
let scaleIndex = window.innerWidth < 700 ? 0 : 1;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: SCALES[scaleIndex] });
const tileLayer = t.layers.add({ fontSize: SCALES[scaleIndex] });
const labelLayer = t.layers.add({ fontSize: getFontSize() });
let [tileset, picked, auto] = [null, 0, true];

const activeIndex = () => (auto ? Math.floor(t.secs * 0.45) % IDS.length : picked);
const pick = (d) => ([auto, picked] = [false, (activeIndex() + d) % IDS.length]);
function step(delta) {
	if (!tileset) return;
	const fs = SCALES[(scaleIndex = (scaleIndex + delta + SCALES.length) % SCALES.length)];
	t.fontSize(fs);
	tileLayer.fontSize(fs);
}
function loupeTop() {
	const [g, lb] = [t.grid, labelLayer.grid];
	const safeTop = Math.ceil((lb.offsetY + 11 * lb.cellHeight - g.offsetY) / g.cellHeight) - Math.floor(g.rows / 2);
	const bot = Math.floor((g.rows - 1) / 2) - 2;
	return safeTop + Math.max(2, Math.floor((bot - safeTop - 10) / 2));
}
t.setup(async () => {
	const fs = SCALES[scaleIndex];
	tileset = await tileLayer.loadTileset({ source: ROOK, columns: 16, rows: 16, fontSize: fs });
	tileLayer.fontSize(fs);
});
t.mouseClicked(() => step(1));
t.keyPressed((e) => (e.key === ' ' ? step(1) : e.key === 'ArrowRight' ? pick(1) : e.key === 'ArrowLeft' && pick(5)));
t.draw(() => {
	t.background(9, 23, 20);
	if (!tileset) return;
	const boxT = loupeTop();
	const [glyphId, name] = [IDS[activeIndex()], NAMES[activeIndex()]];
	const fb = tileset.framebuffer;
	const px = fb.readPixels(0);
	const [gx, gy] = [(glyphId % tileset.textureColumns) * 8, Math.floor(glyphId / tileset.textureColumns) * 8];
	const d = tileset.maxGlyphDimensions;
	const scan = Math.floor(t.secs * 5) % 8;
	t.printAlign('left', 'top');
	t.cellColor(9, 23, 20);
	t.charColor(95, 245, 165);
	t.print(`+--------+\n` + `|        |\n`.repeat(8) + '+--------+', -1, boxT - 1);
	t.print(`${d.height}H`, -4, boxT + 4);
	t.print('[ ]', -8, boxT + 4, { markup: false });
	t.printAlign('center', 'top');
	t.print(`${d.width}PX`, 4, boxT - 2);
	t.print('ACTUAL', -7, boxT + 2);
	t.charColor(255, 220, 120);
	t.print(`#${glyphId} ${name} | MAX ${d.width}x${d.height}PX`, 1, boxT + 9, { markup: false });
	t.printAlign('left', 'top');
	for (let r = 0; r < 8; r++) {
		for (let c = 0; c < 8; c++) {
			const off = ((gy + r) * fb.width + (gx + c)) * 4;
			const lit = px[off] > 128 && px[off + 3] > 20;
			const bg = r === scan ? [26, 64, 52] : [16, 38, 34];
			t.cellColor(...(lit ? (r === scan ? [255, 240, 160] : [225, 235, 145]) : bg));
			t.print(' ', c, boxT + r);
		}
	}
});
tileLayer.draw(() => {
	t.clear();
	if (!tileset) return;
	t.cellColor(16, 40, 34);
	t.charColor(255, 225, 120);
	t.print(tileset.characters[IDS[activeIndex()]].character, -7, loupeTop() + 4);
});
labelLayer.draw(() => {
	const [left, top] = [-Math.floor((labelLayer.grid.cols - 1) / 2), -Math.floor(labelLayer.grid.rows / 2)];
	const d = tileset ? tileset.maxGlyphDimensions : { width: 0, height: 0 };
	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	t.print((' '.repeat(38) + '\n').repeat(8).slice(0, -1), left + 2, top + 2);
	const put = (r, txt, c) => {
		t.charColor(...c);
		t.print(txt, left + 3, top + 3 + r, { markup: false });
	};
	put(0, 'TEXTMODETILESET.MAXGLYPHDIMENSIONS', [120, 240, 180]);
	put(1, '------------------------------------', [70, 100, 140]);
	put(2, 'CONCEPT: TYPE-SPECIMEN PIXEL LOUPE', [140, 210, 255]);
	put(3, 'maxGlyphDimensions reads w x h px.', [140, 160, 190]);
	put(4, `MAX CELL: ${d.width}x${d.height}PX (${NAMES[activeIndex()]})`, [140, 255, 200]);
	put(5, 'CLICK/SPACE: SCALE | ARROWS: GLYPH', [255, 200, 80]);
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	scaleIndex = window.innerWidth < 700 ? 0 : 1;
	const fs = getFontSize();
	t.fontSize(fs);
	for (const layer of t.layers.all) layer.fontSize(fs);
});
