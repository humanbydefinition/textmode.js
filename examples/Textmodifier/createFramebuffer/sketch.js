/**
 * @title Textmodifier.createFramebuffer
 */
const TILE = 9;
const getFontSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: getFontSize() });
const labelLayer = t.layers.add({ fontSize: getFontSize() });
// Create one reusable 9x9 offscreen sprite buffer for the lantern fleet.
const lanternFb = t.createFramebuffer({ width: TILE, height: TILE });
const THEMES = [
	{ name: 'AMBER', silk: [255, 195, 85], body: [132, 54, 18], glow: [255, 248, 180], trim: [235, 145, 55] },
	{ name: 'LOTUS', silk: [255, 145, 205], body: [122, 32, 78], glow: [255, 235, 190], trim: [235, 110, 170] },
	{ name: 'JADE', silk: [120, 240, 200], body: [22, 92, 74], glow: [225, 255, 215], trim: [90, 200, 170] },
];
const snap = (val, size, gridSize) => Math.round(val) + ((gridSize + size) % 2) * 0.5;
let themeIndex = 0;
function drawLanternSprite() {
	const theme = THEMES[themeIndex];
	const flame = Math.sin(t.secs * 4.5) > 0 ? '@' : '*';
	lanternFb.begin();
	t.clear();
	t.printAlign('center', 'middle');
	t.cellColor(48, 30, 18);
	t.charColor(...theme.trim);
	t.print('/===\\', 0, -3);
	t.print('\\===/', 0, 2);
	t.cellColor(...theme.body);
	t.charColor(...theme.silk);
	t.print('/:::::\\', 0, -2);
	t.print('\\:::::/', 0, 1);
	t.cellColor(theme.body[0] + 38, theme.body[1] + 24, theme.body[2] + 12);
	t.charColor(...theme.glow);
	t.print(`|:*${flame}*:|`, 0, -1);
	t.print(`|::${flame}::|`, 0, 0);
	t.cellColor(0, 0, 0, 0);
	t.charColor(...theme.trim);
	t.print(Math.sin(t.secs * 2.2) > 0 ? '|' : '/', 0, 3);
	lanternFb.end();
}
t.mouseClicked(() => (themeIndex = (themeIndex + 1) % THEMES.length));
t.keyPressed((e) => e.key === ' ' && (themeIndex = (themeIndex + 1) % THEMES.length));
t.draw(() => {
	drawLanternSprite();
	t.background(8, 12, 26);
	const { cols, rows } = t.grid;
	const safeTop = -Math.floor(rows / 2) + 11;
	const waterY = Math.floor(rows / 2) - 3;
	const skySpan = Math.max(4, waterY - safeTop - 2);
	const bobRange = Math.max(1.5, (waterY - safeTop - 10) * 0.4);
	t.printAlign('center', 'middle');
	t.cellColor(8, 12, 26);
	t.charColor(115, 145, 200);
	for (let i = 0; i < 12; i++) {
		const sx = Math.round((((i * 17) % 31) / 30 - 0.5) * (cols - 6));
		t.print(Math.sin(t.secs * 2 + i) > 0.2 ? '*' : '.', sx, safeTop + ((i * 5) % skySpan));
	}
	const wave = (Math.floor(t.secs * 2) % 2 === 0 ? '~ ' : ' ~').repeat(Math.ceil(cols / 2)).slice(0, cols);
	t.cellColor(12, 24, 46);
	t.charColor(55, 115, 165);
	for (const wy of [waterY + 1, waterY + 2]) t.print(wave, 0, wy);
	t.cellColor(22, 34, 56);
	t.charColor(...THEMES[themeIndex].silk);
	for (let i = 0; i < 5; i++) {
		const lx = (i - 2) * 0.215 * (cols - 8) + Math.sin(t.secs * 1.1 + i * 1.4) * 0.9;
		const ly = (safeTop + waterY) / 2 + Math.sin(t.secs * (0.9 + (i % 3) * 0.2) + i * 1.7) * bobRange;
		t.translate(snap(lx, TILE, cols), snap(ly, TILE, rows));
		t.image(lanternFb, TILE, TILE);
		t.resetMatrix();
		t.print('~::~', Math.round(lx), waterY + 1 + (i % 2));
	}
	t.printAlign('left', 'top');
});
labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const rows = [
		['TEXTMODIFIER.CREATEFRAMEBUFFER', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: SKY LANTERN SPRITE FLEET', [140, 210, 255]],
		['Creates 1 offscreen buffer stamped 5x.', [140, 160, 190]],
		[`1 FBO ${TILE}x${TILE} -> 5 LANTERNS | ${THEMES[themeIndex].name}`, [140, 255, 200]],
		['CLICK OR SPACE: SWITCH SILK PALETTE', [255, 200, 80]],
	];
	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	t.char(' ');
	t.translate(left + 21, top + 5.5);
	t.rect(41, 8);
	t.resetMatrix();
	rows.forEach(([text, color], i) => {
		t.charColor(...color);
		t.print(text, left + 3, top + 3 + i, { markup: false });
	});
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	for (const target of [t, ...t.layers.all]) target.fontSize(getFontSize());
});
