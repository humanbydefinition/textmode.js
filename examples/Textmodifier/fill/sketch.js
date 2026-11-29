/**
 * @title Textmodifier.fill
 */
const cellSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: cellSize() });
const labelLayer = t.layers.add({ fontSize: cellSize() });

const PALETTES = [
	{ name: 'MEDITERRANEAN', glazes: [230, 118, 72, 242, 198, 92, 56, 158, 168, 34, 72, 118] },
	{ name: 'FOREST', glazes: [188, 224, 122, 86, 176, 108, 38, 118, 86, 24, 62, 54] },
	{ name: 'NIGHTFALL', glazes: [242, 152, 192, 158, 112, 228, 76, 98, 196, 32, 42, 98] },
];
const MOTIFS = ['+', 'x', '*', '.'];
const state = { palette: 0, activeRgb: [230, 118, 72] };

function cyclePalette() {
	state.palette = (state.palette + 1) % PALETTES.length;
}
t.mouseClicked(cyclePalette);
t.keyPressed((event) => {
	if (event.key === ' ') cyclePalette();
});

t.draw(() => {
	t.background(14, 15, 22);
	const { rows } = t.grid;
	const safeTop = -Math.floor(rows / 2) + 10;
	const areaH = Math.max(10, Math.floor(rows / 2) - safeTop - 1);
	const centerY = safeTop + Math.floor((areaH - 2) / 2);
	const radius = Math.max(4, Math.min(8, Math.floor((areaH - 4) / 2)));
	const glazes = PALETTES[state.palette].glazes;
	const cosA = Math.cos(t.secs * 0.45);
	const sinA = Math.sin(t.secs * 0.45);
	const focusBand = Math.floor(t.secs * 1.4) % 4;

	for (let dy = -radius; dy <= radius; dy += 1) {
		for (let dx = -radius; dx <= radius; dx += 1) {
			if (Math.abs(dx) + Math.abs(dy) > radius + 2) continue;
			const rx = dx * cosA - dy * sinA;
			const ry = dx * sinA + dy * cosA;
			const band = Math.floor(Math.abs(rx) + Math.abs(ry)) % 4;
			const offset = band * 3;
			t.push();
			t.translate(dx, centerY + dy);
			t.fill(glazes[offset], glazes[offset + 1], glazes[offset + 2]);
			t.charColor(band === focusBand ? 255 : 22, band === focusBand ? 255 : 26, band === focusBand ? 255 : 36);
			t.char(band === focusBand ? '#' : MOTIFS[band]);
			t.point();
			t.pop();
		}
	}

	const focusOffset = focusBand * 3;
	t.fill(glazes[focusOffset], glazes[focusOffset + 1], glazes[focusOffset + 2]);
	const active = t.fill();
	state.activeRgb = [active.r, active.g, active.b];
	const badgeY = safeTop + areaH - 1;
	t.push();
	t.translate(-7, badgeY);
	t.fill(active);
	t.char(' ');
	t.rect(6, 1);
	t.pop();
	t.printAlign('left', 'middle');
	t.charColor(230, 240, 255);
	t.cellColor(14, 15, 22);
	t.print(`LIVE FILL RGB(${active.r}, ${active.g}, ${active.b})`, -2, badgeY);
});

labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	t.clear();
	t.printAlign('left', 'top');
	t.char(' ');
	t.cellColor(6, 10, 22);
	t.translate(left + 20.5, top + 5);
	t.rect(38, 7);
	t.resetMatrix();
	t.charColor(120, 240, 180);
	t.print('TEXTMODIFIER.FILL', left + 3, top + 3);
	t.charColor(70, 100, 140);
	t.print('------------------------------------', left + 3, top + 4);
	t.charColor(140, 210, 255);
	t.print('t.fill() sets & reads cell glaze', left + 3, top + 5);
	t.charColor(140, 255, 200);
	t.print(`${PALETTES[state.palette].name} | RGB(${state.activeRgb.join(',')})`, left + 3, top + 6);
	t.charColor(255, 200, 80);
	t.print('CLICK/SPACE: CYCLE GLAZE PALETTE', left + 3, top + 7);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = cellSize();
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
