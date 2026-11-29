/**
 * @title TextmodeCamera.setUp
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});
const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
t.perspective(58, 0.1, 4096);
let upX = 0;
let upY = 0;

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

function drawStation() {
	t.ambientLight(40, 44, 60);
	t.pointLight(255, 220, 170, 14, 18, 30);

	// A cube inside a flat slab: the cube marks the roll, the slab the horizon.
	t.char('#');
	t.charColor(120, 240, 255);
	t.cellColor(10, 24, 40);
	t.box(6, 6, 6);
	t.char('+');
	t.charColor(255, 200, 100);
	t.cellColor(20, 16, 8);
	t.box(16, 2, 16);
}

t.draw(() => {
	t.background(4, 6, 14);
	const time = t.frameCount * 0.03;
	upX = Math.cos(time);
	upY = Math.sin(time);

	// The up vector turns in the view plane, so the whole view rolls.
	const camera = t.createCamera().setPosition(0, 0, 32).lookAt(0, 0, 0).setUp(upX, upY, 0);
	t.setCamera(camera);
	drawStation();
	t.resetCamera();
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODECAMERA.SETUP', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: UP VECTOR ROLLS THE VIEW', [140, 210, 255]],
		['cam.setUp(x, y, z) sets the up vector', [140, 160, 190]],
		['that the camera uses to roll its view.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`UP VECTOR: [${upX.toFixed(2)}, ${upY.toFixed(2)}, 0.00]`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
