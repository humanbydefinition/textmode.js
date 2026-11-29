/**
 * @title Textmode.setErrorLevel
 */
// Chooses how the library reports validation failures; the level is global.
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });

// Updates run every 180 frames; a wider spread makes the trail wander further.
const LEVELS = [
	{ name: 'SILENT', value: TextmodeErrorLevel.SILENT, spread: 14, color: [60, 180, 80] },
	{ name: 'WARNING', value: TextmodeErrorLevel.WARNING, spread: 28, color: [125, 133, 138] },
	{ name: 'ERROR', value: TextmodeErrorLevel.ERROR, spread: 55, color: [190, 87, 197] },
	{ name: 'THROW', value: TextmodeErrorLevel.THROW, spread: 115, color: [255, 40, 255] },
];
const SUMMARIES = ['suppresses all output', 'logs warnings', 'logs errors', 'throws on failure'];

let levelIndex = 1;
textmode.setErrorLevel(LEVELS[levelIndex].value);

// Lorenz attractor state; the trail keeps the recent part of its orbit.
const position = { x: 1, y: 1, z: 1 };
const trail = [];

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

t.draw(() => {
	const nextIndex = Math.floor(t.frameCount / 180) % LEVELS.length;
	if (nextIndex !== levelIndex) {
		levelIndex = nextIndex;
		textmode.setErrorLevel(LEVELS[levelIndex].value);
		trail.length = 0;
	}

	const level = LEVELS[levelIndex];
	t.background(18, 20, 28);

	// Three small Lorenz steps per frame trace a longer, smoother orbit.
	for (let step = 0; step < 3; step += 1) {
		position.x += 10 * (position.y - position.x) * 0.005;
		position.y += (position.x * (level.spread - position.z) - position.y) * 0.005;
		position.z += (position.x * position.y - (8 / 3) * position.z) * 0.005;
		trail.push({ x: Math.round(position.x * 0.55), y: Math.round((position.z - level.spread * 0.6) * 0.55) });
	}
	if (trail.length > 130) trail.splice(0, trail.length - 130);

	// The newest points use '@', the middle of the trail '+', and the tail '.'.
	t.cellColor(18, 20, 28);
	t.charColor(level.color[0], level.color[1], level.color[2]);
	trail.forEach((point, index) => {
		const age = index / trail.length;
		let glyph = '.';
		if (age > 0.4) glyph = '+';
		if (age > 0.7) glyph = '@';
		t.print(glyph, point.x, point.y);
	});
});

labelLayer.draw(() => {
	const level = LEVELS[levelIndex];
	const meter = LEVELS.map((_, index) => (index <= levelIndex ? '|' : '.')).join('');
	drawLabel([
		['TEXTMODE.SETERRORLEVEL', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: SET ERROR REPORTING LEVEL', [140, 210, 255]],
		[`${level.name}: ${SUMMARIES[levelIndex]}.`, [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`ACTIVE LEVEL: ${level.name}`, [140, 255, 200]],
		[`LEVEL METER: ${meter}`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
