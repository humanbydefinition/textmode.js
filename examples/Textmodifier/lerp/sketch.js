/**
 * @title Textmodifier.lerp
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
let blend = 0;
let orbSize = 0;
let orbColor = [0, 0, 0];

t.draw(() => {
	t.background(10, 8, 20);
	const { cols, rows } = t.grid;
	const halfCols = Math.floor(cols / 2);
	const halfRows = Math.floor(rows / 2);
	blend = 0.5 + 0.5 * t.sin(t.frameCount * 0.014);

	// Every sky row blends the same two colors, more rose toward the bottom.
	for (let y = -halfRows; y < halfRows; y++) {
		const depth = (y + halfRows) / rows;
		t.push();
		t.translate(0, y + 0.5);
		t.char(' ');
		t.cellColor(t.lerp(16, 124, depth), t.lerp(22, 54, depth), t.lerp(64, 88, depth));
		t.rect(cols, 1);
		t.pop();
	}

	// Plus signs scatter through the upper sky and fade toward the top.
	t.printAlign('left', 'top');
	for (let index = 0; index < 44; index++) {
		const x = ((index * 37 + index * index * 7) % cols) - halfCols;
		const y = -halfRows + ((index * 53 + index * index * 17) % Math.floor(rows * 0.66));
		const fade = 1 - (y + halfRows) / (rows * 0.66);
		t.charColor(30 + fade * 120, 34 + fade * 128, 46 + fade * 148);
		t.print('+', x, y);
	}

	// Size, position, and channels all read the same amount.
	orbSize = t.lerp(2.6, 5.2, blend);
	orbColor = [
		Math.round(t.lerp(178, 255, blend)),
		Math.round(t.lerp(212, 176, blend)),
		Math.round(t.lerp(255, 120, blend)),
	];
	t.push();
	t.translate(t.lerp(-cols * 0.34, cols * 0.34, blend), t.lerp(rows * 0.02, rows * 0.3, blend));
	t.char(' ');
	t.cellColor(orbColor[0] * 0.55, orbColor[1] * 0.55, orbColor[2] * 0.55);
	t.ellipse(orbSize + 4, orbSize + 4);
	t.cellColor(orbColor[0], orbColor[1], orbColor[2]);
	t.ellipse(orbSize, orbSize);
	t.pop();
});

function drawLabel(rows) {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const width = Math.max(...rows.map(([text]) => [...text].length)) + 2;

	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	t.push();
	t.translate(left + 2 + (width - 1) / 2, top + 2 + (rows.length + 1) / 2);
	t.rect(width, rows.length + 2);
	t.pop();

	rows.forEach(([text, color], rowIndex) => {
		t.charColor(color[0], color[1], color[2]);
		t.print(text, left + 3, top + 3 + rowIndex);
	});
}

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODIFIER.LERP', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: BLENDING TWO VALUES', [140, 210, 255]],
		['lerp(a, b, t) = a + (b - a) * t.', [140, 160, 190]],
		['Sky rows lerp by depth; the orb by t.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`T ${blend.toFixed(2)}  DIAMETER ${orbSize.toFixed(1)}`, [140, 255, 200]],
		[`RGB ${orbColor[0]},${orbColor[1]},${orbColor[2]}`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
