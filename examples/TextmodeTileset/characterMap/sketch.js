/**
 * @title TextmodeTileset.characterMap
 */
const KEYS = 'WDCHGPKT';
const NAMES = ['WALL', 'DOOR', 'CHEST', 'HERO', 'MOSS', 'POTION', 'KEY', 'TORCH'];
const COLORS = ['#566080', '#9e6234', '#d49a2a', '#48e68c', '#359660', '#ff5c8a', '#ffd24b', '#ff9d3b'];
const ROOM = ['WWWWWWW', 'WDGGGTW', 'WGKGHGW', 'WGPGGCW', 'WWWWWWW'];
const size = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: size });
const tileLayer = t.layers.add({ fontSize: size });
const labelLayer = t.layers.add({ fontSize: size });
const state = { tileset: null, selected: 3, auto: true, hex: '0048' };

t.setup(async () => {
	const sheet = Object.assign(document.createElement('canvas'), { width: 64, height: 32 });
	const ctx = sheet.getContext('2d');
	ctx.fillStyle = '#1b1d29';
	ctx.fillRect(0, 0, 64, 32);
	for (let i = 0; i < 8; i++) {
		ctx.fillStyle = COLORS[i];
		ctx.fillRect((i % 4) * 16 + 2 + (i % 3), Math.floor(i / 4) * 16 + 3, 10 - (i % 2) * 2, 10);
	}
	state.tileset = await tileLayer.loadTileset({ source: sheet, map: ['WDCH', 'GPKT'], columns: 4, rows: 2 });
	tileLayer.useTileColors(true);
});
function pick(next) {
	state.auto = false;
	state.selected = (next + 8) % 8;
}
t.keyPressed((e) => {
	const idx = KEYS.indexOf(e.key.toUpperCase());
	if (idx >= 0) pick(idx);
	else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') pick(state.selected - 1);
	else if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === ' ') pick(state.selected + 1);
});
t.mouseClicked(() => pick(state.selected + 1));
t.draw(() => {
	t.background(14, 14, 20);
	if (!state.tileset) return;
	if (state.auto) state.selected = Math.floor(t.frameCount / 50) % 8;
	const top = -Math.floor(t.grid.rows / 2) + 12;
	const key = KEYS[state.selected];
	const map = state.tileset.characterMap;
	const glyph = map.get(key);
	state.hex = glyph.unicode.toString(16).toUpperCase().padStart(4, '0');
	t.printAlign('left', 'top');
	t.cellColor(14, 14, 20);
	t.charColor(255, 190, 75);
	t.print('DUNGEON LEGEND    MINI ROOM + GET()', -17, top);
	for (let i = 0; i < 8; i++) {
		const on = i === state.selected;
		t.cellColor(on ? 72 : 22, on ? 52 : 24, on ? 20 : 36);
		t.charColor(on ? 255 : 165, on ? 220 : 180, on ? 105 : 210);
		t.print(`  ${KEYS[i]} ${NAMES[i].padEnd(6)}`, -17, top + 2 + i, { markup: false });
	}
	t.cellColor(14, 14, 20);
	t.charColor(72, 230, 140);
	t.print(`get('${key}') -> U+${state.hex}`, 1, top + 8, { markup: false });
	t.charColor(255, 210, 75);
	t.print(`SIZE ${map.size} | HAS '${key}': ${map.has(key)}`, 1, top + 10, { markup: false });
});
tileLayer.draw(() => {
	t.clear();
	if (!state.tileset) return;
	const top = -Math.floor(tileLayer.grid.rows / 2) + 12;
	t.printAlign('left', 'top');
	for (let i = 0; i < 8; i++) t.print(KEYS[i], -17, top + 2 + i, { markup: false });
	ROOM.forEach((row, y) => t.print(row, 1, top + 2 + y, { markup: false }));
	t.print(KEYS[state.selected], 13, top + 4, { markup: false });
});
labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const keyInfo = `KEY '${KEYS[state.selected]}' ${NAMES[state.selected]} -> SLOT ${state.selected} U+${state.hex}`;
	const rows = [
		['TEXTMODETILESET.CHARACTERMAP', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: KEY TO TILE LOOKUP MAP', [140, 210, 255]],
		['characterMap.get(key) finds tile.', [140, 160, 190]],
		[keyInfo, [140, 255, 200]],
		['TYPE WDCHGPKT / ARROWS / CLICK', [255, 200, 80]],
	];
	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	t.char(' ');
	t.translate(left + 20.5, top + 5.5);
	t.rect(38, 8);
	t.resetMatrix();
	rows.forEach((r, i) => {
		t.charColor(...r[1]);
		t.print(r[0], left + 3, top + 3 + i, { markup: false });
	});
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const next = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(next);
	for (const layer of t.layers.all) layer.fontSize(next);
});
