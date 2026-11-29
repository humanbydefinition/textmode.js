/**
 * @title TextmodeFont.maxGlyphDimensions
 */
const QUARTETS = [
	['i', 'W', '.', '@'],
	['l', 'M', ',', '#'],
	['!', 'Q', ':', '%'],
	['1', '8', '-', '&'],
];
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});
const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
let manualCycle = 0;

t.keyPressed((e) => e.key === ' ' && (manualCycle += 1));
t.mouseClicked(() => (manualCycle += 1));

function drawCrate(x, y, innerW, innerH, glyphChar, atlas, pixels) {
	const atlasCols = t.font.textureColumns;
	const [tileW, tileH] = [atlas.width / atlasCols, atlas.height / t.font.textureRows];
	const idx = Math.max(0, t.font.characters.indexOf(t.font.characterMap.get(glyphChar)));
	const [ox, oy] = [(idx % atlasCols) * tileW, Math.floor(idx / atlasCols) * tileH];
	let inkCount = 0;

	t.cellColor(24, 28, 20);
	t.charColor(242, 205, 55);
	t.print(`+${'-'.repeat(innerW)}+`, x, y);
	t.print(`+${'-'.repeat(innerW)}+`, x, y + innerH + 1);
	for (let r = 0; r < innerH; r++) t.print(`|${' '.repeat(innerW)}|`, x, y + 1 + r);
	for (let r = 0; r < innerH; r++) {
		const py = Math.floor(oy + ((r + 0.5) / innerH) * tileH);
		for (let c = 0; c < innerW; c++) {
			const lit = pixels[(py * atlas.width + Math.floor(ox + ((c + 0.5) / innerW) * tileW)) * 4] > 128;
			if (lit) inkCount++;
			t.cellColor(lit ? 155 : 20, lit ? 240 : 25, lit ? 95 : 18);
			t.charColor(70, 82, 72);
			t.print(lit ? ' ' : '.', x + 1 + c, y + 1 + r);
		}
	}
	const tag = `'${glyphChar}' ${Math.round((inkCount / (innerW * innerH)) * 100)}%`;
	t.cellColor(16, 20, 14);
	t.charColor(155, 240, 95);
	t.print(tag, x + 1, y + innerH + 2, { markup: false });
}

t.draw(() => {
	t.background(16, 20, 14);
	const atlas = t.font.framebuffer;
	if (!atlas) return;
	const { width, height } = t.font.maxGlyphDimensions;
	const { cols, rows } = t.grid;
	const quartet = QUARTETS[(Math.floor(t.frameCount / 180) + manualCycle) % QUARTETS.length];
	const innerW = Math.max(5, Math.min(8, Math.floor((cols - 12) / 4)));
	const innerH = Math.max(6, Math.min(10, Math.round(innerW * (height / Math.max(1, width)))));
	const crateW = innerW + 2;
	const startX = -Math.floor((crateW * 4 + 3) / 2);
	const baseY = -Math.floor(rows / 2) + 13;
	const pixels = atlas.readPixels(0);

	t.printAlign('left', 'top');
	t.cellColor(16, 20, 14);
	t.charColor(242, 205, 55);
	t.print(`UNIFORM CRATE: ${width}x${height}PX`, startX, baseY - 2);
	for (let i = 0; i < 4; i++) {
		const floatY = Math.round(Math.sin(t.frameCount * 0.05 + i * 1.2));
		drawCrate(startX + i * (crateW + 1), baseY + floatY, innerW, innerH, quartet[i], atlas, pixels);
	}
});
labelLayer.draw(() => {
	const [left, top] = [-Math.floor((labelLayer.grid.cols - 1) / 2), -Math.floor(labelLayer.grid.rows / 2)];
	const { width, height } = t.font.maxGlyphDimensions;
	const qIdx = (Math.floor(t.frameCount / 180) + manualCycle) % QUARTETS.length;
	const rows = [
		['TEXTMODEFONT.MAXGLYPHDIMENSIONS', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: UNIFORM GLYPH CELL BOX', [140, 210, 255]],
		['Every glyph shares one crate size.', [140, 160, 190]],
		[`CRATE ${width}x${height}PX | SET ${qIdx + 1}: ${QUARTETS[qIdx].join(' ')}`, [140, 255, 200]],
		['CLICK OR SPACE: CYCLE QUARTETS', [255, 200, 80]],
	];
	const boxW = Math.max(...rows.map(([text]) => [...text].length)) + 2;
	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	for (let r = 0; r < rows.length + 2; r++) t.print(' '.repeat(boxW), left + 2, top + 2 + r);
	for (let i = 0; i < rows.length; i++) {
		t.charColor(...rows[i][1]);
		t.print(rows[i][0], left + 3, top + 3 + i, { markup: false });
	}
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
