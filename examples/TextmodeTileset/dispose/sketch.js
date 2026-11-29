/**
 * @title TextmodeTileset.dispose
 */
const ROOK = 'https://cdn.jsdelivr.net/gh/humanbydefinition/textmode.js@main/examples/assets/rookbyquintinstokes.png';
const WAVE_SEQ = [231, 232, 233, 232];
const getFontSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: getFontSize() });
const tileLayer = t.layers.add({ fontSize: getFontSize() });
const labelLayer = t.layers.add({ fontSize: getFontSize() });
let tileset = null;

async function toggleCartridge() {
	if (tileset) {
		tileset.dispose();
		tileset = null;
		tileLayer.hide();
		return;
	}
	tileset = await tileLayer.loadTileset({ source: ROOK, columns: 16, rows: 16, fontSize: getFontSize() });
	tileLayer.fontSize(getFontSize());
	tileLayer.show();
}
function slotCenterY() {
	const safeTop = -Math.floor(t.grid.rows / 2) + 12;
	const bot = Math.floor((t.grid.rows - 1) / 2) - 2;
	return safeTop + Math.max(4, Math.floor((bot - safeTop) / 2));
}
t.setup(toggleCartridge);
t.mouseClicked(toggleCartridge);
t.keyPressed((e) => e.key === ' ' && toggleCartridge());
t.draw(() => {
	const alive = Boolean(tileset);
	t.background(alive ? 10 : 20, alive ? 15 : 9, alive ? 26 : 14);
	const midY = slotCenterY();
	const w = 24;
	const left = -Math.floor(w / 2);
	t.printAlign('left', 'top');
	t.cellColor(alive ? 24 : 38, alive ? 32 : 18, alive ? 52 : 24);
	t.charColor(alive ? 115 : 255, alive ? 215 : 115, alive ? 255 : 115);
	const bar = `+${'='.repeat(w - 2)}+`;
	t.print(`${bar}\n` + `|${' '.repeat(w - 2)}|\n`.repeat(6) + bar, left, midY - 4);
	t.printAlign('center', 'top');
	t.charColor(alive ? 120 : 255, alive ? 255 : 110, alive ? 185 : 110);
	const led = Math.floor(t.secs * 3) % 2 === 0 ? '(*)' : '(o)';
	t.print(alive ? `${led} ROOK ROM MOUNTED` : '(!) CARTRIDGE EJECTED', 0, midY - 3);
	if (!alive) {
		t.charColor(255, 200, 110);
		t.print('VRAM FREED / FB: NULL', 0, midY - 1);
		t.print('CLICK OR SPACE: RELOAD', 0, midY + 1);
	}
	t.cellColor(alive ? 10 : 20, alive ? 15 : 9, alive ? 26 : 14);
	t.charColor(255, 210, 95);
	t.print('| || || || || || || |', 0, midY + 4);
	t.printAlign('left', 'top');
});
tileLayer.draw(() => {
	t.clear();
	if (!tileset) return;
	const midY = slotCenterY();
	const chars = tileset.characters;
	const step = Math.floor(t.secs * 3);
	t.cellColor(24, 32, 52);
	t.charColor(255, 225, 115);
	t.print([...'ROOK 8x8 ROM'].map((c) => chars[c.charCodeAt(0)].character).join(''), -6, midY - 1);
	t.charColor(125, 245, 220);
	t.print(chars[245].character, -8, midY + 1);
	t.print(chars[245].character, 7, midY + 1);
	t.charColor(115, 215, 255);
	for (let x = -5; x <= 5; x++) t.print(chars[WAVE_SEQ[(x + 6 + step) % WAVE_SEQ.length]].character, x, midY + 1);
	t.charColor(255, step % 2 === 0 ? 130 : 210, step % 2 === 0 ? 175 : 225);
	t.print(chars[step % 2 === 0 ? 3 : 8].character, 0, midY + 1);
});
labelLayer.draw(() => {
	const [left, top] = [-Math.floor((labelLayer.grid.cols - 1) / 2), -Math.floor(labelLayer.grid.rows / 2)];
	const fb = tileset ? tileset.framebuffer : null;
	const status = fb ? `VRAM: LIVE ${fb.width}x${fb.height}PX (256)` : 'VRAM: DISPOSED (FB FREED)';
	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	t.print((' '.repeat(38) + '\n').repeat(8).slice(0, -1), left + 2, top + 2);
	const put = (r, txt, c) => {
		t.charColor(...c);
		t.print(txt, left + 3, top + 3 + r, { markup: false });
	};
	put(0, 'TEXTMODETILESET.DISPOSE', [120, 240, 180]);
	put(1, '------------------------------------', [70, 100, 140]);
	put(2, 'CONCEPT: ARCADE CARTRIDGE VRAM SLOT', [140, 210, 255]);
	put(3, 'dispose() frees GPU atlas memory.', [140, 160, 190]);
	put(4, status, fb ? [140, 255, 200] : [255, 110, 110]);
	put(5, 'CLICK OR SPACE: EJECT / RELOAD ROM', [255, 200, 80]);
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fs = getFontSize();
	t.fontSize(fs);
	labelLayer.fontSize(fs);
	tileLayer.fontSize(fs);
});
