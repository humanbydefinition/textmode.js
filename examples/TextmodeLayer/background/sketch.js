/**
 * @title TextmodeLayer.background
 */
const fontSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: fontSize() });
const veilLayer = t.layers.add({ fontSize: fontSize() });
const labelLayer = t.layers.add({ fontSize: fontSize() });
const PILLARS = [
	[4, 6, [255, 108, 128], '|Y*'],
	[13, 4, [255, 160, 80], '#@*'],
	[22, 7, [85, 220, 175], '|#Y'],
];
let seaFog = true;

t.mouseClicked(() => (seaFog = !seaFog));
t.keyPressed((e) => e.key === ' ' && (seaFog = !seaFog));

t.draw(() => {
	t.background(14, 38, 52);
	t.printAlign('left', 'top');
	const { cols, rows } = t.grid;
	const reefW = Math.min(34, cols - 6);
	const leftEdge = -Math.floor(reefW / 2);
	const topRow = -Math.floor(rows / 2) + 11 + Math.max(0, Math.floor((rows - 32) / 2));
	const floorRow = topRow + 11;
	for (const [offset, height, color, glyphs] of PILLARS) {
		if (offset >= reefW - 2) continue;
		t.charColor(...color);
		t.cellColor(18, 48, 64);
		for (let step = 0; step < height; step++) {
			const sway = Math.round(Math.sin(t.secs * 1.4 + step + offset) * 0.6);
			t.print(glyphs[step % 3] + glyphs[(step + 1) % 3], leftEdge + offset + sway, floorRow - 1 - step);
		}
	}
	t.charColor(195, 168, 118);
	t.cellColor(52, 48, 34);
	t.print('~.'.repeat(Math.floor(reefW / 2)), leftEdge, floorRow);
	for (let f = 0; f < 3; f++) {
		const swim = Math.floor(t.secs * (4 + f) + f * 9) % Math.max(6, reefW - 4);
		const fishX = f % 2 === 0 ? leftEdge + swim : leftEdge + reefW - 4 - swim;
		t.charColor(255, 215, 80);
		t.cellColor(14, 38, 52);
		t.print(f % 2 === 0 ? '><>' : '<><', fishX, topRow + 2 + f * 2, { markup: false });
	}
});

veilLayer.draw(() => {
	if (!seaFog) return t.clear();
	t.background(140, 215, 235, 115);
	t.printAlign('left', 'top');
	const { cols, rows } = veilLayer.grid;
	const reefW = Math.min(34, cols - 6);
	const leftEdge = -Math.floor(reefW / 2);
	const topRow = -Math.floor(rows / 2) + 11 + Math.max(0, Math.floor((rows - 32) / 2));
	t.charColor(235, 250, 255);
	t.cellColor(140, 215, 235, 115);
	for (let i = 0; i < 6; i++) {
		const bx = leftEdge + ((i * 6 + Math.floor(Math.sin(t.secs + i) * 2)) % reefW);
		const by = topRow + 10 - (Math.floor(t.secs * 2.2 + i * 3) % 10);
		t.print(i % 2 === 0 ? 'o' : '.', bx, by);
	}
});

labelLayer.draw(() => {
	const [left, top] = [-Math.floor((labelLayer.grid.cols - 1) / 2), -Math.floor(labelLayer.grid.rows / 2)];
	const baseBg = t.layers.base.background;
	const veilBg = veilLayer.background;
	const rows = [
		['TEXTMODELAYER.BACKGROUND', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: REEF & SEA-FOG VEIL', [140, 210, 255]],
		['clear() resets background to null.', [140, 160, 190]],
		[`BASE: ${baseBg ? baseBg.rgba.join(',') : 'NONE'}`, [140, 255, 200]],
		[`VEIL: ${veilBg ? veilBg.rgba.join(',') : 'CLEAR'} | CLICK/SPACE`, [255, 200, 80]],
	];
	const width = Math.max(...rows.map(([text]) => text.length)) + 2;
	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	t.char(' ');
	t.translate(left + 2 + (width - 1) / 2, top + 2 + (rows.length + 1) / 2);
	t.rect(width, rows.length + 2);
	t.resetMatrix();
	for (let i = 0; i < rows.length; i++) {
		t.charColor(...rows[i][1]);
		t.print(rows[i][0], left + 3, top + 3 + i);
	}
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const nextSize = fontSize();
	t.fontSize(nextSize);
	for (const layer of t.layers.all) layer.fontSize(nextSize);
});
