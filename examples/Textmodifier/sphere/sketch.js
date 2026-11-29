/**
 * @title Textmodifier.sphere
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
	t.char(' ');
	t.rect(width, rows.length + 2);
	t.pop();
	rows.forEach(([text, color], rowIndex) => {
		t.charColor(color[0], color[1], color[2]);
		t.print(text, left + 3, top + 3 + rowIndex);
	});
}

let planetRadius = 0;

function drawMoon(angle, orbit, tilt, radius, glyph, color, background) {
	t.push();
	t.translate(Math.cos(angle) * orbit, 5.5 + Math.sin(angle) * tilt, Math.sin(angle) * orbit);
	t.char(glyph);
	t.charColor(color[0], color[1], color[2]);
	t.cellColor(background[0], background[1], background[2]);
	t.sphere(radius);
	t.pop();
}

t.draw(() => {
	t.background(6, 8, 20);
	const scale = Math.min((t.grid.rows - 15) / 18, (t.grid.cols - 8) / 34);
	const viewDistance = (t.grid.rows * 0.5) / Math.tan((54 * Math.PI) / 360);
	const time = t.frameCount * 0.024;
	const sunAngle = time * 0.55;
	planetRadius = 5 * scale;
	t.perspective(54, 0.1, viewDistance * 20);
	t.camera(0, -viewDistance * 0.12, viewDistance, 0, 0, 0);
	t.ambientLight(16, 24, 46);
	t.pointLight([255, 224, 150], {
		x: Math.cos(sunAngle) * 28 * scale,
		y: 5.5 - 12 * scale,
		z: Math.sin(sunAngle) * 18 * scale + 20 * scale,
	});
	// The featured call: one sphere of the given radius.
	t.push();
	t.translate(0, 5.5, 0);
	t.rotateY(time * 22);
	t.rotateX(14);
	t.char('#');
	t.charColor(110, 215, 255);
	t.cellColor(12, 34, 62);
	t.sphere(planetRadius);
	t.pop();
	// Two moons orbit on tilted paths, passing in front and behind.
	drawMoon(time * 1.05, 10.5 * scale, 2.1 * scale, 1.8 * scale, '#', [255, 200, 125], [46, 28, 16]);
	drawMoon(-time * 1.45 + 1.8, 13.8 * scale, -2.7 * scale, 1.25 * scale, '*', [205, 188, 255], [30, 24, 52]);

	// A fixed starfield sits behind the planet.
	t.noLights();
	t.char('.');
	t.charColor(68, 86, 132);
	t.cellColor(6, 8, 20);
	for (let i = 0; i < 18; i++) {
		t.push();
		t.translate((((i * 29 + 11) % 31) - 15) * scale, 5.5 + (((i * 19 + 5) % 15) - 7), -12 * scale);
		t.point();
		t.pop();
	}
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODIFIER.SPHERE', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: RADIUS ONLY', [140, 210, 255]],
		['t.sphere(radius) builds a 3D ball.', [140, 160, 190]],
		[`R ${planetRadius.toFixed(1)} CELLS   MOONS 2`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
