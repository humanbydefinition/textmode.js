/**
 * @title Textmodifier.cylinder
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });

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

let rockDegrees = 0;

t.draw(() => {
	t.background(6, 9, 20);
	// World units per cell, so both pipes fit the grid at any size.
	const worldScale = (53 / t.grid.rows) * Math.min(1.8, t.grid.cols / 50);
	rockDegrees = Math.sin(t.frameCount * 0.02) * 8;
	t.perspective(58);
	t.camera(0, -16, 46, 0, 4, 0);
	t.ambientLight(24, 30, 46);
	t.pointLight([255, 200, 130], -32 * worldScale, -20 * worldScale, 24 * worldScale);
	t.char('#');
	t.cellColor(10, 18, 32);

	// Tall pipe: radius 4.5 and height 30, leaning left and rocking.
	t.push();
	t.translate(12.5 * worldScale, 4 * worldScale, 0);
	t.rotateZ(-40 - rockDegrees);
	t.rotateY(t.frameCount * 0.3);
	t.charColor(152, 218, 255);
	t.cylinder(4.5 * worldScale, 30 * worldScale);
	t.pop();

	// Short pipe: radius 5.5 and height 12, leaning right.
	t.push();
	t.translate(-13 * worldScale, 8 * worldScale, 0);
	t.rotateZ(18 + rockDegrees * 0.3);
	t.rotateY(t.frameCount * 0.3);
	t.charColor(255, 182, 100);
	t.cylinder(5.5 * worldScale, 12 * worldScale);
	t.pop();
});

labelLayer.draw(() => {
	t.clear();
	drawLabel([
		['TEXTMODIFIER.CYLINDER', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: RADIUS + HEIGHT', [140, 210, 255]],
		['cylinder(radius, height) builds a 3D', [140, 160, 190]],
		['cylinder. Radius sets the width;', [140, 160, 190]],
		['height sets the length.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`PIPE ROCK ${Math.round(rockDegrees)} DEG`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
