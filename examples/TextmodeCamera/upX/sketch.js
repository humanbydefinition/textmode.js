/**
 * @title TextmodeCamera.upX
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
const cam = t.createCamera();
let phase = 0.4;

t.perspective(58, 0.1, 4096);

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

// The nose points up along -Y, so the rocket's lean shows how far the view banks.
function drawRocket() {
	t.push();
	t.char('@');
	t.charColor(255, 130, 105);
	t.cellColor(48, 18, 24);
	t.sphere(3.6);
	t.translate(0, -8, 0);
	t.charColor(255, 190, 130);
	t.cylinder(1.4, 14);
	t.translate(0, -9, 0);
	t.cone(2.4, 5);
	t.pop();
}

t.draw(() => {
	t.background(6, 12, 18);
	phase += 0.025;
	// With the mouse down, the pointer X position sets upX; otherwise it swings.
	const dragX = t.mouseIsPressed && Number.isFinite(t.mouse.x) ? (t.mouse.x / (t.grid.cols / 2)) * 1.15 : null;
	const upX = dragX === null ? Math.sin(phase) * 1.15 : Math.max(-1.15, Math.min(1.15, dragX));
	cam.setPosition(0, -6, 36).lookAt(0, -3, 0).setUp(upX, 1, 0);
	t.setCamera(cam);
	t.ambientLight(30, 40, 55);
	t.pointLight(255, 170, 130, 18, -20, 30);
	// The ring is the gyroscope; it leans with the rocket as the view rolls.
	t.push();
	t.rotateX(72 + Math.sin(t.frameCount * 0.02) * 18);
	t.rotateY(t.frameCount * 0.05);
	t.char('#');
	t.charColor(140, 220, 240);
	t.cellColor(10, 24, 38);
	t.torus(13, 1.4);
	t.pop();
	drawRocket();
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODECAMERA.UPX', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: GYROSCOPE BANK', [140, 210, 255]],
		['Up X leans sideways, so the view rolls.', [140, 160, 190]],
		[`UP: [${cam.upX.toFixed(2)}, 1.00, 0.00]`, [140, 255, 200]],
		['DRAG X TO BANK THE VIEW', [255, 200, 80]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
