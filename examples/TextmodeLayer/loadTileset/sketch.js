/**
 * @title TextmodeLayer.loadTileset
 */
const STATIONS = ['CENTRAL', 'HARBOR ', 'SUMMIT '];
// 0 track, 1 station, 2 train, 3 green signal, 4 red signal, 5 pine, 6 water bridge, 7 depot.
const BASE_C = ['#9fb4c4', '#64ebba', '#e14655', '#404c56', '#404c56', '#48c88c', '#2b68a8', '#4b5664'];
const TRIM_C = ['#263038', '#0e1216', '#ffe49e', '#50eb96', '#ff5858', '#8c5a3c', '#7c8ea0', '#ffc34b'];
const BA = [0, 6, 16, 4, 2, 2, 12, 12, 1, 4, 14, 8, 6, 2, 4, 12, 6, 2, 4, 12, 3, 4, 10, 7, 0, 10, 16, 5, 2, 3, 12, 11];
const BB = [0, 7, 16, 2, 5, 5, 6, 6, 4, 6, 10, 3, 5, 3, 6, 6, 5, 3, 6, 6, 6, 11, 4, 4, 0, 5, 16, 5, 5, 7, 6, 7];
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });
const mapLayer = t.layers.add({ fontSize });
const labelLayer = t.layers.add({ fontSize });
mapLayer.useTileColors(true);
let tiles = null;
let priorityLine = 0;

const sheet = Object.assign(document.createElement('canvas'), { width: 64, height: 32 });
const ctx = sheet.getContext('2d');
for (let id = 0; id < 8; id++) {
	const ox = (id % 4) * 16;
	const oy = Math.floor(id / 4) * 16;
	const k = id * 4;
	ctx.fillStyle = BASE_C[id];
	ctx.fillRect(ox + BA[k], oy + BA[k + 1], BA[k + 2], BA[k + 3]);
	ctx.fillStyle = TRIM_C[id];
	ctx.fillRect(ox + BB[k], oy + BB[k + 1], BB[k + 2], BB[k + 3]);
}
t.setup(async () => (tiles = await mapLayer.loadTileset({ source: sheet, columns: 4, rows: 2 })));
t.mouseClicked(() => (priorityLine = (priorityLine + 1) % 3));
t.keyPressed((e) => {
	if (e.key === ' ') priorityLine = (priorityLine + 1) % 3;
});
t.draw(() => {
	t.background(14, 18, 22);
	const boardTop = Math.min(Math.floor(t.grid.rows / 2) - 6, 6);
	const width = Math.min(34, t.grid.cols - 4);
	const leftEdge = -Math.floor(width / 2);
	t.cellColor(20, 26, 34);
	for (let row = 0; row < 5; row++) t.print(' '.repeat(width), leftEdge, boardTop + row, { markup: false });
	for (let line = 0; line < 3; line++) {
		const active = line === priorityLine;
		const mins = 9 - (Math.floor((t.frameCount * (active ? 0.25 : 0.12) + line * 3) / 4) % 8);
		t.charColor(active ? 255 : 100, active ? 195 : 235, active ? 75 : 185);
		t.print(`L${line + 1} ${STATIONS[line]}  0${mins}m`, leftEdge + 2, boardTop + 1 + line, { markup: false });
		t.charColor(active ? 80 : 225, active ? 235 : 88, active ? 150 : 88);
		t.print(active ? 'EXPRESS' : 'HOLD   ', leftEdge + width - 9, boardTop + 1 + line, { markup: false });
	}
});
mapLayer.draw(() => {
	t.clear();
	if (!tiles) return;
	const span = Math.min(30, mapLayer.grid.cols - 4);
	const startX = -Math.floor(span / 2);
	const tile = (i) => tiles.characters[i].character;
	for (let line = 0; line < 3; line++) {
		const y = (line - 1) * 3;
		const active = line === priorityLine;
		const trainX = startX + 1 + ((Math.floor(t.frameCount * (active ? 0.25 : 0.12)) + line * 7) % (span - 4));
		for (let x = startX; x < startX + span; x++) {
			t.print(tile(x % 6 === 0 ? 6 : 0), x, y, { markup: false });
		}
		t.print(tile(7), startX, y, { markup: false });
		t.print(tile(1), startX + span - 2, y, { markup: false });
		t.print(tile(5), startX + 4, y - 1, { markup: false });
		t.print(tile(active ? 3 : 4), startX + span - 4, y - 1, { markup: false });
		t.print(tile(2), trainX, y, { markup: false });
	}
});
labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const count = tiles ? tiles.characters.length : 0;
	const rows = [
		['TEXTMODELAYER.LOADTILESET', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: TRANSIT TILE LAYER', [140, 210, 255]],
		['loadTileset maps pixel art to grid.', [140, 160, 190]],
		[`TILES: ${count} | PRIORITY: LINE ${priorityLine + 1}`, [140, 255, 200]],
		['CLICK OR SPACE: PRIORITY RAIL LINE', [255, 200, 80]],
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
	const nextSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(nextSize);
	for (const layer of t.layers.all) layer.fontSize(nextSize);
});
