/**
 * @title TextmodeCamera.copy
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});
const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
t.perspective(58, 0.1, 4096);
const liveCamera = t.createCamera();
let frozenCamera = null;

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

t.mousePressed(() => {
	// Hold a clone of the live camera, or drop it to resume the orbit.
	frozenCamera = frozenCamera ? null : liveCamera.copy();
});

function drawFortress(time) {
	t.ambientLight(30, 20, 40);
	t.pointLight(255, 180, 100, Math.sin(time) * 16, 14, Math.cos(time) * 16);

	t.push();
	t.translate(0, 4, 0);
	t.char('#');
	t.charColor(240, 180, 100);
	t.cellColor(24, 14, 8);
	t.box(10, 8, 10);
	t.pop();
	// One corner tower per quarter turn around the keep.
	t.char('+');
	t.charColor(100, 220, 255);
	t.cellColor(10, 20, 35);
	for (let tower = 0; tower < 4; tower++) {
		t.push();
		t.rotateY(tower * 90);
		t.translate(7, 7, 0);
		t.box(3, 14, 3);
		t.pop();
	}
}

t.draw(() => {
	t.background(14, 8, 20);
	const time = t.frameCount * 0.03;

	liveCamera.setPosition(Math.sin(time) * 32, 16, Math.cos(time) * 32).lookAt(0, 4, 0);
	t.setCamera(frozenCamera ? frozenCamera : liveCamera);
	drawFortress(time);
	t.resetCamera();
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODECAMERA.COPY', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: FREEZE THE VIEW WITH COPY', [140, 210, 255]],
		['cam.copy() clones the current camera.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`VIEW: ${frozenCamera ? 'FROZEN COPY' : 'LIVE ORBIT'}`, [140, 255, 200]],
		['CLICK CANVAS TO HOLD OR RESUME', [255, 200, 80]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
