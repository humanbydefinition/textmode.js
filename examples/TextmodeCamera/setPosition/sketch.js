/**
 * @title TextmodeCamera.setPosition
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});
const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
t.perspective(58, 0.1, 4096);
const camera = t.createCamera();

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

function drawMonument(time) {
	t.ambientLight(60, 80, 120);
	// The warm light sits above the eye, so the rings stay lit as it orbits.
	t.pointLight(255, 220, 160, camera.eyeX, camera.eyeY + 8, camera.eyeZ);
	t.pointLight(100, 200, 255, Math.sin(time * 2) * 20, 24, Math.cos(time * 2) * 20);

	for (let ring = 3; ring >= 1; ring--) {
		const ringSize = ring * 6;
		t.push();
		t.translate(0, (4 - ring) * 3, 0);
		t.charColor(100 + ring * 40, 200, 255 - ring * 20);
		t.cellColor(12, 22, 38);
		t.char('+');
		t.box(ringSize, 2.5, ringSize);
		t.pop();
	}
}

t.draw(() => {
	t.background(8, 10, 24);
	const time = t.frameCount * 0.03;
	const eyeX = Math.sin(time) * 30;
	const eyeY = Math.cos(time * 0.7) * 15 + 10;
	const eyeZ = Math.cos(time) * 30;

	// setPosition() places the eye on these exact world coordinates.
	camera.setPosition(eyeX, eyeY, eyeZ).lookAt(0, 4, 0);
	t.setCamera(camera);
	drawMonument(time);
	t.resetCamera();
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODECAMERA.SETPOSITION', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: EYE ON EXPLICIT COORDINATES', [140, 210, 255]],
		['cam.setPosition(x, y, z) sets the eye', [140, 160, 190]],
		['to the coordinates given every frame.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`EYE: [${camera.eyeX.toFixed(1)}, ${camera.eyeY.toFixed(1)}, ${camera.eyeZ.toFixed(1)}]`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
