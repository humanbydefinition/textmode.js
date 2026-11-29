/**
 * @title Textmodifier.inputGrid
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });
const dockLayer = t.layers.add({ fontSize });
const labelLayer = t.layers.add({ fontSize });
let dockLocked = false;

function syncDock() {
	dockLayer.grid.cols = Math.max(12, Math.floor(t.grid.cols * 0.56));
	dockLayer.grid.rows = Math.max(7, Math.floor(t.grid.rows * 0.3));
}
t.setup(syncDock);
function toggleInputGrid() {
	dockLocked = !dockLocked;
	t.inputGrid(dockLocked ? dockLayer.grid : 'topmost');
}
t.mouseClicked(toggleInputGrid);
t.keyPressed((data) => {
	if (data.key === ' ' || data.key === 'ArrowRight' || data.key === 'ArrowLeft') toggleInputGrid();
});
function drawReticle(glyph, maxX, minY, maxY, locked) {
	const ptr = Number.isFinite(t.mouse.x);
	const midY = Math.floor((minY + maxY) / 2);
	const scanX = Math.round(Math.sin(t.frameCount * 0.08) * Math.max(1, maxX - 2));
	const scanY = midY + Math.round(Math.cos(t.frameCount * 0.06) * Math.max(1, midY - minY));
	const rx = ptr ? Math.floor(t.mouse.x) : scanX;
	const ry = ptr ? Math.max(minY, Math.floor(t.mouse.y)) : scanY;
	t.cellColor(locked ? 78 : 18, locked ? 48 : 62, locked ? 8 : 42);
	t.charColor(locked ? 255 : 126, locked ? 183 : 249, locked ? 3 : 169);
	t.print(glyph, rx, ry, { markup: false });
}

t.draw(() => {
	t.background(11, 14, 28);
	const minTop = -Math.floor(t.grid.rows / 2) + 12;
	const bottom = Math.floor((t.grid.rows - 1) / 2) - 1;
	const halfCols = Math.floor(t.grid.cols / 2) - 2;
	t.printAlign('center', 'middle');
	t.cellColor(11, 14, 28);
	t.charColor(44, 62, 108);
	const dotRow = '.   '.repeat(Math.max(1, Math.floor(halfCols / 2)));
	for (let y = minTop; y <= bottom; y += 3) t.print(dotRow, 0, y, { markup: false });
	if (!dockLocked) drawReticle('+', halfCols, minTop, bottom, false);
});

dockLayer.draw(() => {
	const cols = dockLayer.grid.cols;
	const halfRows = Math.floor((dockLayer.grid.rows - 1) / 2);
	const edgeRow = `+${'-'.repeat(Math.max(0, cols - 2))}+`;
	const bodyRow = `|${'.'.repeat(Math.max(0, cols - 2))}|`;
	t.clear();
	t.printAlign('left', 'middle');
	t.cellColor(dockLocked ? 34 : 18, dockLocked ? 28 : 24, dockLocked ? 14 : 46);
	t.charColor(dockLocked ? 255 : 85, dockLocked ? 183 : 115, dockLocked ? 3 : 175);
	for (let y = -halfRows; y <= halfRows; y++) {
		t.print(Math.abs(y) === halfRows ? edgeRow : bodyRow, -Math.floor((cols - 1) / 2), y, { markup: false });
	}
	t.printAlign('center', 'middle');
	if (dockLocked) drawReticle('#', Math.floor(cols / 2) - 1, -halfRows, halfRows, true);
});

labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const active = dockLocked ? dockLayer.grid : t.layers.base.grid;
	const ptr = Number.isFinite(t.mouse.x) ? `${Math.floor(t.mouse.x)},${Math.floor(t.mouse.y)}` : 'SCAN';
	const rows = [
		{ text: 'TEXTMODIFIER.INPUTGRID', color: [120, 240, 180] },
		{ text: '------------------------------------', color: [70, 100, 140] },
		{ text: 'CONCEPT: MOUSE COORDINATE TARGET', color: [140, 210, 255] },
		{ text: 'inputGrid routes pointer coordinates.', color: [140, 160, 190] },
		{ text: `${dockLocked ? 'DOCK' : 'TOP'} ${active.cols}x${active.rows}  PTR: ${ptr}`, color: [140, 255, 200] },
		{ text: 'CLICK OR SPACE: TOGGLE INPUTGRID', color: [255, 200, 80] },
	];
	const boxWidth = Math.max(...rows.map((row) => row.text.length)) + 2;
	t.clear();
	t.printAlign('left', 'top');
	t.char(' ');
	t.cellColor(6, 10, 22);
	t.push();
	t.translate(left + 2 + (boxWidth - 1) / 2, top + 2 + (rows.length + 1) / 2);
	t.rect(boxWidth, rows.length + 2);
	t.pop();
	let rowY = top + 3;
	for (const row of rows) {
		t.charColor(row.color[0], row.color[1], row.color[2]);
		t.print(row.text, left + 3, rowY++, { markup: false });
	}
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const nextSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(nextSize);
	for (const layer of t.layers.all) layer.fontSize(nextSize);
	syncDock();
});
