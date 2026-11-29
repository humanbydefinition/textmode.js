/**
 * @title Textmodifier.point
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });

function drawLabel(rows) {
	const [left, top] = [-Math.floor((labelLayer.grid.cols - 1) / 2), -Math.floor(labelLayer.grid.rows / 2)];
	const width = Math.max(...rows.map(([text]) => [...text].length)) + 2;

	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	t.push();
	t.translate(left + 2 + (width - 1) / 2, top + 2 + (rows.length + 1) / 2);
	t.char(' ');
	t.rect(width, rows.length + 2);
	t.pop();

	rows.forEach(([text, color], rowIndex) => {
		t.charColor(color[0], color[1], color[2]);
		t.print(text, left + 3, top + 3 + rowIndex);
	});
}

const starCount = 640;
let spiralRadius = 0;

// Deterministic hash keeps every star in place between frames.
function randomFrom(seed) {
	const value = Math.sin(seed * 127.1) * 43758.5453;
	return value - Math.floor(value);
}

t.draw(() => {
	t.background(10, 10, 26);
	t.cellColor(10, 10, 26);
	const halfWidth = (t.grid.cols - 5) / 2;
	const halfHeight = (t.grid.rows - 15) / 2;
	const spin = t.frameCount * 0.006;
	spiralRadius = Math.min(halfWidth * 0.95, halfHeight * 2.2);

	// Two spiral arms: every star is one point() at its own transform.
	for (let i = 0; i < starCount; i++) {
		const progress = i / starCount;
		const distance = Math.sqrt(progress) * spiralRadius;
		const arm = i % 2;
		const angle = arm * Math.PI + distance * 0.3 + spin;
		const jitter = (randomFrom(i + 1) - 0.5) * 0.5;
		const x = Math.cos(angle + jitter) * distance * (1 + (randomFrom(i + 3.1) - 0.5) * 0.2);
		const y = 5.5 + Math.sin(angle + jitter) * distance * 0.5 + (randomFrom(i + 5.7) - 0.5) * 1.3;
		const core = 1 - distance / spiralRadius;
		t.push();
		t.translate(Math.round(x), Math.round(y));
		if (progress < 0.2) t.char('*');
		else if (progress < 0.55) t.char('+');
		else t.char('.');
		t.charColor(158 + 97 * core, 172 + 68 * core, 226 + 27 * core);
		t.point();
		t.pop();
	}

	// Sparse field stars keep the night sky from collapsing to one blob.
	t.charColor(62, 62, 104);
	for (let i = 0; i < 140; i++) {
		const x = Math.round((randomFrom(i + 11.1) * 2 - 1) * halfWidth);
		const y = Math.round(5.5 + (randomFrom(i + 17.3) * 2 - 1) * halfHeight);
		t.print('.', x, y);
	}
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODIFIER.POINT', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: ONE CELL PER CALL', [140, 210, 255]],
		['Each star is one point() stamp.', [140, 160, 190]],
		['Translate places every point.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`STARS: ${starCount}`, [140, 255, 200]],
		[`RADIUS: ${Math.round(spiralRadius)} CELLS`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
