/**
 * @title Textmodifier.resetMatrix
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });
const labelLayer = t.layers.add({ fontSize });

const ORBIT_RADIUS = 10;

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

let orbitDegrees = 0;

t.draw(() => {
	t.background(6, 10, 24);
	const time = t.frameCount * 0.04;
	orbitDegrees = (time * 40) % 360;
	const halfWidth = Math.floor(t.grid.cols / 2);
	const offsetX = halfWidth > 26 ? 10 : 0;

	// A rotated, translated frame moves the pink block around the origin.
	t.push();
	t.translate(offsetX, 0);
	t.rotateZ(orbitDegrees);
	t.translate(ORBIT_RADIUS, 0);
	t.charColor(244, 114, 182);
	t.char('*');
	t.rect(4, 3);

	// resetMatrix() discards that rotation and offset, so the blue block
	// starts again at the identity origin instead of orbiting.
	t.resetMatrix();
	t.translate(offsetX, 0);
	t.charColor(56, 189, 248);
	t.char('+');
	t.rect(6, 4);
	t.pop();
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODIFIER.RESETMATRIX', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: IDENTITY MATRIX RESET', [140, 210, 255]],
		['resetMatrix() clears rotation, scale', [140, 160, 190]],
		['and translation in one call.', [140, 160, 190]],
		['The blue block resets to the origin.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`ORBIT ANGLE: ${orbitDegrees.toFixed(0)} DEG`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const nextSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(nextSize);
	for (const layer of t.layers.all) layer.fontSize(nextSize);
});
