/**
 * @title TextmodeFont.dispose
 */
const BESCII_URL = 'https://cdn.jsdelivr.net/gh/humanbydefinition/textmode.js@main/examples/assets/Bescii-Mono.ttf';
const SPECIMENS = ['AaBbCc 012345', 'FOUNDRY PRESS', '{}[]() <>+-*/'];
const getFontSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: getFontSize() });
const fontLayer = t.layers.add({ fontSize: getFontSize() });
const labelLayer = t.layers.add({ fontSize: getFontSize() });
let spareFont = null;
let status = 'IDLE';

function bayCenterRow(grid) {
	const lb = labelLayer.grid;
	const safeTop = Math.ceil((lb.offsetY + 11 * lb.cellHeight - grid.offsetY) / grid.cellHeight - grid.rows * 0.5) + 1;
	return Math.floor((safeTop + Math.floor((grid.rows - 1) / 2)) / 2);
}

async function toggleFont() {
	if (status === 'LOADING') return;
	if (spareFont && spareFont.framebuffer) {
		spareFont.dispose();
		fontLayer.hide();
		status = 'DISPOSED';
		return;
	}
	status = 'LOADING';
	spareFont = await fontLayer.loadFont(BESCII_URL).catch(() => null);
	fontLayer.fontSize(getFontSize());
	if (spareFont) fontLayer.show();
	status = spareFont ? 'ACTIVE' : 'ERROR';
}

t.setup(toggleFont);
t.mouseClicked(toggleFont);
t.keyPressed((e) => e.key === ' ' && toggleFont());
t.draw(() => {
	t.background(14, 12, 20);
	const pressW = Math.min(38, Math.max(26, t.grid.cols - 6));
	const midY = bayCenterRow(t.grid);
	const active = Boolean(spareFont && spareFont.framebuffer);
	const shift = Math.floor(t.secs * 5) % 4;
	const molten = '~=*~'.repeat(Math.ceil(pressW / 4)).slice(shift, shift + pressW - 4);
	t.printAlign('center', 'middle');
	t.cellColor(48, 38, 26);
	t.charColor(245, 210, 120);
	t.print('[=== BESCII TYPE-CASE PRESS ===]', 0, midY - 4);
	t.cellColor(active ? 22 : 44, active ? 46 : 20, active ? 32 : 18);
	t.charColor(active ? 120 : 255, active ? 245 : 115, active ? 180 : 85);
	t.print(active ? `${Math.floor(t.secs * 3) % 2 === 0 ? '(*)' : '(o)'} ATLAS LIVE` : '(!) FB: NULL', 0, midY - 2);
	if (!active) {
		t.cellColor(36, 16, 16);
		t.charColor(255, 115, 85);
		t.print('VRAM RELEASED BY DISPOSE()', 0, midY + 1);
	}
	t.cellColor(72, 24, 14);
	t.charColor(255, 155, 65);
	t.print(`[${molten}]`, 0, midY + 4);
});
fontLayer.draw(() => {
	t.clear();
	if (!spareFont || !spareFont.framebuffer) return;
	const midY = bayCenterRow(fontLayer.grid);
	const cursor = Math.floor(t.secs * 6) % SPECIMENS[0].length;
	t.printAlign('center', 'middle');
	t.cellColor(24, 20, 16);
	t.charColor(245, 210, 120);
	SPECIMENS.forEach((line, r) => t.print(line, 0, midY + r, { markup: false }));
	t.cellColor(95, 65, 22);
	t.charColor(255, 245, 185);
	t.print(SPECIMENS[0][cursor], -Math.floor(SPECIMENS[0].length / 2) + cursor, midY, { markup: false });
});
labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const fb = spareFont ? spareFont.framebuffer : null;
	const rows = [
		['TEXTMODEFONT.DISPOSE', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: FREE FONT GPU ATLAS', [140, 210, 255]],
		['dispose() sets framebuffer to null.', [140, 160, 190]],
		[`FONT:${status} ${fb ? `${fb.width}x${fb.height}PX` : 'FB:NULL'}`, [140, 255, 200]],
		['CLICK / SPACE: DISPOSE OR RELOAD', [255, 200, 80]],
	];
	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	for (let r = 0; r < rows.length + 2; r++) t.print(' '.repeat(38), left + 2, top + 2 + r);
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
