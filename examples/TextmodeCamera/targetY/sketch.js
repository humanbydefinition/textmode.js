/**
 * @title TextmodeCamera.targetY
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
let liveTargetY = 0;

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

function drawAltars(aimY) {
	t.perspective(58, 0.1, 4096);
	t.ambientLight(25, 30, 45);
	t.pointLight(255, 210, 60, 0, aimY, 12);

	// Arrange 13 blocks in a spiral that climbs four units per step.
	for (let index = 0; index < 13; index++) {
		const step = index - 6;
		const altarX = Math.sin(step * 0.5) * 12;
		const altarY = step * 4;
		const altarZ = Math.cos(step * 0.5) * 8;

		t.push();
		t.translate(altarX, altarY, altarZ);
		t.charColor(80 + index * 14, 255, 160);
		t.cellColor(25, 10, 35);
		t.char('#');
		t.box(6, 3, 6);
		t.pop();
	}
}

t.draw(() => {
	t.background(12, 6, 24);
	const time = t.frameCount * 0.04;
	const aimY = Math.sin(time) * 18;

	// The eye is fixed, so only the look-at target climbs up and down.
	const cam = t.createCamera().setPosition(28, 4, 32).lookAt(0, aimY, 0);
	liveTargetY = cam.targetY;
	t.setCamera(cam);

	drawAltars(aimY);
	t.resetCamera();
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODECAMERA.TARGETY', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: LOOK-AT POINT CLIMBS IN Y', [140, 210, 255]],
		['Camera eye stays at (28, 4, 32).', [140, 160, 190]],
		['Aim tilts and the point light follows.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`TARGET Y: ${liveTargetY.toFixed(2)}`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
