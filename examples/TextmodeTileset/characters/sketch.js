/**
 * @title TextmodeTileset.characters
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});
const tileLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
const s = { tileset: null, slot: 0, auto: true };

t.setup(async () => {
	const c = Object.assign(document.createElement('canvas'), { width: 128, height: 16 });
	const g = c.getContext('2d');
	for (let i = 0; i < 8; i++) {
		g.fillStyle = '#402014';
		g.fillRect(i * 16 + 1, 1, 14, 14);
		g.fillStyle = i % 2 === 0 ? '#d96b38' : '#f8e6c6';
		g.fillRect(i * 16 + 3 + (i % 3), 2 + (i % 2) * 2, 8, 10 - (i % 3) * 2);
	}
	s.tileset = await tileLayer.loadTileset({ source: c, map: ['ABCDEFGH'], columns: 8, rows: 1 });
	tileLayer.useTileColors(true);
});
function step(delta) {
	if (!s.tileset) return;
	s.auto = false;
	s.slot = (s.slot + delta + s.tileset.characters.length) % s.tileset.characters.length;
}
t.keyPressed((e) => {
	if (e.key === ' ') s.auto = !s.auto;
	else if (e.key === 'ArrowRight') step(1);
	else if (e.key === 'ArrowLeft') step(-1);
});
t.mouseClicked(() => step(1));
t.draw(() => {
	t.background(18, 11, 7);
	if (!s.tileset) return;
	const list = s.tileset.characters;
	if (s.auto) s.slot = Math.floor(t.frameCount / 36) % list.length;
	const top = -Math.floor(t.grid.rows / 2) + 12 + Math.max(0, Math.floor((t.grid.rows - 30) / 2));
	const hex = list[s.slot].unicode.toString(16).toUpperCase().padStart(4, '0');
	t.printAlign('left', 'top');
	t.cellColor(38, 22, 14);
	for (let r = 0; r < 3; r++) t.print(' '.repeat(32), -16, top + r);
	t.charColor(245, 228, 196);
	t.print(`characters[${s.slot}]: '${list[s.slot].character}'  U+${hex}`, -11, top + 1, { markup: false });
	t.cellColor(18, 11, 7);
	t.charColor(165, 80, 42);
	t.print(Math.floor(t.frameCount / 8) % 2 === 0 ? '>='.repeat(15) : '=>'.repeat(15), -15, top + 5);
	t.print('o---o---o---o---o---o---o---o', -14, top + 8);
	for (let i = 0; i < list.length; i++) {
		const act = i === s.slot;
		t.charColor(act ? 24 : 240, act ? 14 : 210, act ? 8 : 170);
		t.cellColor(act ? 245 : 46, act ? 210 : 25, act ? 140 : 16);
		t.print(`[${i}]`, -15 + i * 4, top + 7, { markup: false });
	}
});
tileLayer.draw(() => {
	t.clear();
	if (!s.tileset) return;
	const top = -Math.floor(tileLayer.grid.rows / 2) + 12 + Math.max(0, Math.floor((tileLayer.grid.rows - 30) / 2));
	t.printAlign('left', 'top');
	t.print(s.tileset.characters[s.slot].character, -14, top + 1, { markup: false });
	s.tileset.characters.forEach((g, i) => t.print(g.character, -14 + i * 4, top + 6, { markup: false }));
});
labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const g = s.tileset ? s.tileset.characters[s.slot] : null;
	const hex = g ? g.unicode.toString(16).toUpperCase().padStart(4, '0') : '----';
	const rows = [
		['TEXTMODETILESET.CHARACTERS', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: ORDERED GLYPH CATALOG', [140, 210, 255]],
		['characters[i] lists each glyph tile.', [140, 160, 190]],
		[`SLOT ${s.slot}/7 | '${g ? g.character : ' '}' U+${hex}`, [140, 255, 200]],
		['ARROWS/CLICK: STEP | SPACE: AUTO', [255, 200, 80]],
	];
	const width = Math.max(...rows.map((r) => [...r[0]].length)) + 2;
	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	t.char(' ');
	t.push();
	t.translate(left + 2 + (width - 1) / 2, top + 2 + (rows.length + 1) / 2);
	t.rect(width, rows.length + 2);
	t.pop();
	rows.forEach((r, i) => {
		t.charColor(...r[1]);
		t.print(r[0], left + 3, top + 3 + i, { markup: false });
	});
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
