/**
 * @title LayerManager.clear
 */
const currentFontSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: currentFontSize() });

const REGIMES = [
	{ name: 'RAIN', glyph: '|', rises: false, speed: 0.9, sway: 0, tint: [150, 190, 255] },
	{ name: 'EMBERS', glyph: '*', rises: true, speed: 0.3, sway: 2, tint: [255, 170, 60] },
	{ name: 'SNOW', glyph: '*', rises: false, speed: 0.14, sway: 2, tint: [225, 235, 255] },
];

let regimeIndex = 0;
let regime = REGIMES[0];
let labelLayer = null;

// Same cell, same value: a cheap deterministic hash.
const hash = (x, y) => Math.abs(Math.sin(x * 127.1 + y * 311.7) * 43758.5453) % 1;
// Ridge height in rows, measured from the center of the grid.
const ridgeAt = (x) => Math.floor(t.grid.rows / 2) * 0.45 + Math.sin(x * 0.05 + 1) * 3 + Math.sin(x * 0.13) * 2;

function drawLabel(rows) {
	const [left, top] = [-Math.floor((labelLayer.grid.cols - 1) / 2), -Math.floor(labelLayer.grid.rows / 2)];
	const width = Math.max(...rows.map(([text]) => [...text].length)) + 2;

	t.clear();
	t.printAlign('left', 'top');
	t.push();
	t.translate(left + 2 + (width - 1) / 2, top + 2 + (rows.length + 1) / 2);
	t.cellColor(6, 10, 22);
	t.rect(width, rows.length + 2);
	t.resetMatrix();
	rows.forEach(([text, color], rowIndex) => {
		t.charColor(color[0], color[1], color[2]);
		t.print(text, left + 3, top + 3 + rowIndex);
	});
	t.pop();
}

function drawLabelPanel() {
	drawLabel([
		['LAYERMANAGER.CLEAR', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: WIPE ALL USER LAYERS', [140, 210, 255]],
		['clear() disposes every user layer.', [140, 160, 190]],
		[`REGIME: ${regime.name}`, [140, 255, 200]],
	]);
}

function addWeatherLayer() {
	const layer = t.layers.add({ fontSize: currentFontSize(), blendMode: t.BLEND_ADDITIVE, opacity: 0.8 });
	layer.draw(() => {
		t.clear();
		const halfCols = Math.floor(t.grid.cols / 2);
		const halfRows = Math.floor(t.grid.rows / 2);
		for (let i = 0; i < 50; i += 1) {
			const seed = hash(i, 7);
			const travel = (seed * t.grid.rows + t.frameCount * regime.speed * (0.6 + seed)) % t.grid.rows;
			const sway = Math.round(Math.sin(t.frameCount * 0.03 + i) * regime.sway);
			const x = Math.floor(hash(i, 11) * t.grid.cols) - halfCols + sway;
			const y = regime.rises ? ridgeAt(x) - travel : Math.min(travel - halfRows, ridgeAt(x));
			t.charColor(regime.tint[0], regime.tint[1], regime.tint[2]);
			t.print(regime.glyph, Math.round(x), Math.round(y));
		}
	});
}

// clear() removes every user layer, so the whole stack is created again.
function rebuildStack() {
	t.layers.clear();
	regimeIndex = (regimeIndex + 1) % REGIMES.length;
	regime = REGIMES[regimeIndex];
	addWeatherLayer();
	labelLayer = t.layers.add({ fontSize: currentFontSize() });
	labelLayer.draw(drawLabelPanel);
}

t.draw(() => {
	t.background(4, 8, 12);
	const halfCols = Math.floor(t.grid.cols / 2);
	const halfRows = Math.floor(t.grid.rows / 2);
	// Dark ground fills every row below the ridge line.
	t.charColor(16, 34, 30);
	for (let x = -halfCols; x < halfCols; x += 1) {
		const ridge = Math.round(ridgeAt(x));
		for (let y = ridge + 1; y < halfRows; y += 1) t.print(y - ridge > 4 ? '#' : ':', x, y);
	}
	if (t.frameCount > 0 && t.frameCount % 240 === 0) rebuildStack();
});

t.setup(rebuildStack);

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const nextSize = currentFontSize();
	t.fontSize(nextSize);
	for (const layer of t.layers.all) layer.fontSize(nextSize);
});
