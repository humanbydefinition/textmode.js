/**
 * @title TextmodeTileset.nativeCellDimensions
 */
const SCALES = [8, 16, 24];
const uiSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: uiSize });
const nativeLayer = t.layers.add({ fontSize: uiSize });
const scaledLayer = t.layers.add({ fontSize: uiSize });
const labelLayer = t.layers.add({ fontSize: uiSize });
nativeLayer.useTileColors(true);
scaledLayer.useTileColors(true);
let scaleIndex = 1;
let nativeSet = null;
let scaledSet = null;

function stepScale(delta) {
	scaleIndex = (scaleIndex + delta + SCALES.length) % SCALES.length;
	if (scaledSet) scaledLayer.fontSize(window.innerWidth < 700 ? 8 : SCALES[scaleIndex]);
}
function drawCoin(layer, set, side) {
	t.clear();
	if (!set) return;
	const g = layer.grid;
	const top = -Math.floor(g.rows / 2) + Math.ceil((10 * labelLayer.grid.cellHeight) / g.cellHeight);
	const centerY = Math.floor((top + Math.floor((g.rows - 1) / 2)) / 2);
	const centerX = side * Math.max(4, Math.floor(g.cols / 4));
	for (let r = -2; r <= 2; r++) {
		for (let c = -2; c <= 2; c++) {
			if (Math.abs(r) === 2 && Math.abs(c) === 2) continue;
			let tile = Math.abs(r) === 2 || Math.abs(c) === 2 ? 0 : 2;
			if (Math.abs(r) <= 1 && Math.abs(c) <= 1 && (r === 0 || c === 0)) tile = 1;
			if (r + c + 4 === Math.floor(t.frameCount / 8) % 11) tile = 3;
			t.print(set.characters[tile].character, centerX + c, centerY + r);
		}
	}
}
t.setup(async () => {
	const sheet = Object.assign(document.createElement('canvas'), { width: 64, height: 16 });
	const ctx = sheet.getContext('2d');
	const inner = ['#8a4f1d', '#ffd55a', '#fff4c4', '#ffd55a'];
	for (let i = 0; i < 4; i++) {
		ctx.fillStyle = i < 2 ? '#b87333' : i === 2 ? '#ffd55a' : '#fff4c4';
		ctx.fillRect(i * 16 + 1, 1, 14, 14);
		ctx.fillStyle = inner[i];
		ctx.fillRect(i * 16 + 4, 4, 8, 8);
	}
	nativeSet = await nativeLayer.loadTileset({ source: sheet, columns: 4, rows: 1, fontSize: uiSize });
	scaledSet = await scaledLayer.loadTileset(nativeSet);
});
t.mouseClicked(() => stepScale(1));
t.keyPressed((e) => {
	if (e.key === ' ' || e.key === 'ArrowRight' || e.key === 'ArrowUp') stepScale(1);
	else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') stepScale(-1);
});
t.draw(() => {
	t.background(12, 16, 24);
	if (!scaledSet) return;
	const nat = scaledSet.nativeCellDimensions;
	const labelY = Math.floor((Math.floor((t.grid.rows - 1) / 2) - Math.floor(t.grid.rows / 2) + 10) / 2) + 5;
	const offsetX = Math.max(7, Math.floor(t.grid.cols / 4));
	t.cellColor(12, 16, 24);
	t.charColor(95, 235, 255);
	t.print(`NATIVE ${nat.width}x${nat.height}`, -offsetX - 6, labelY);
	t.charColor(255, 213, 90);
	t.print(`SCALED ${scaledSet.cellWidth}x${scaledSet.cellHeight}`, offsetX - 6, labelY);
});
nativeLayer.draw(() => drawCoin(nativeLayer, nativeSet, -1));
scaledLayer.draw(() => drawCoin(scaledLayer, scaledSet, 1));
labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const nat = scaledSet ? `${scaledSet.nativeCellDimensions.width}x${scaledSet.nativeCellDimensions.height}` : '0x0';
	const cell = scaledSet ? `${scaledSet.cellWidth}x${scaledSet.cellHeight}` : '0x0';
	const rows = [
		['TEXTMODETILESET.NATIVECELLDIMENSIONS', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: AUTHORED VS SCALED TILE PX', [140, 210, 255]],
		['nativeCellDimensions stays fixed.', [140, 160, 190]],
		[`NAT: ${nat} PX  CELL: ${cell} PX`, [140, 255, 200]],
		['CLICK, SPACE OR ARROWS: RESCALE COIN', [255, 200, 80]],
	];
	t.clear();
	t.cellColor(6, 10, 22);
	t.char(' ');
	t.translate(left + 20.5, top + 5.5);
	t.rect(38, 8);
	t.resetMatrix();
	rows.forEach((r, i) => {
		t.charColor(...r[1]);
		t.print(r[0], left + 3, top + 3 + i);
	});
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const next = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(next);
	for (const layer of t.layers.all) layer.fontSize(next);
	if (scaledSet && next === 16) scaledLayer.fontSize(SCALES[scaleIndex]);
});
