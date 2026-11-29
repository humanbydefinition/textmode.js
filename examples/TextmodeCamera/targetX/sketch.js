/**
 * @title TextmodeCamera.targetX
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
let liveTargetX = 0;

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

function drawAltars(aimX) {
	t.perspective(58, 0.1, 4096);
	t.ambientLight(25, 45, 30);
	t.pointLight(120, 240, 255, aimX, 12, 10);

	// Spread five altars evenly along X, from -20 to 20.
	const altarCount = 5;
	for (let index = 0; index < altarCount; index++) {
		const altarX = (index - (altarCount - 1) / 2) * 10;

		t.push();
		t.translate(altarX, 4, 0);
		t.charColor(100 + index * 35, 240, 180);
		t.cellColor(8, 24, 16);
		t.char('#');
		t.box(5, 8, 5);
		t.pop();
	}
}

t.draw(() => {
	t.background(4, 14, 10);
	const time = t.frameCount * 0.04;
	const aimX = Math.sin(time) * 24;

	// The eye is fixed, so only the look-at target pans across the altars.
	const cam = t.createCamera().setPosition(0, 12, 36).lookAt(aimX, 4, 0);
	liveTargetX = cam.targetX;
	t.setCamera(cam);

	drawAltars(aimX);
	t.resetCamera();
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODECAMERA.TARGETX', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: LOOK-AT POINT SLIDES IN X', [140, 210, 255]],
		['Camera eye stays at (0, 12, 36).', [140, 160, 190]],
		['Aim turns and the point light follows.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`TARGET X: ${liveTargetX.toFixed(2)}`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
