/**
 * @title TextmodeCamera.targetZ
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
let liveTargetZ = 0;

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

function drawTunnel(aimZ) {
	t.perspective(58, 0.1, 4096);
	t.ambientLight(15, 30, 45);
	t.pointLight(0, 220, 240, 0, 0, aimZ);

	// Nine rings form a tunnel; rings near the aim point glow brighter.
	for (let ringZ = -28; ringZ <= 28; ringZ += 7) {
		const distanceToTarget = Math.abs(ringZ - aimZ);
		const glow = Math.max(0, 1 - distanceToTarget / 20);
		t.push();
		t.translate(0, 0, ringZ);
		t.charColor(20 + glow * 80, 140 + glow * 115, 180 + glow * 75);
		t.cellColor(4, 16, 28);
		t.char(distanceToTarget < 5 ? 'O' : 'o');
		t.ellipse(14, 10);
		t.pop();
	}
	// A marker box sits at the aim point to show where the target is.
	t.push();
	t.translate(0, 0, aimZ);
	t.charColor(140, 255, 240);
	t.cellColor(10, 40, 60);
	t.char('*');
	t.box(4, 4, 1);
	t.pop();
}

t.draw(() => {
	t.background(4, 12, 22);
	const aimZ = Math.sin(t.frameCount * 0.03) * 20;

	// The eye is fixed, so only the look-at target slides in depth.
	const cam = t.createCamera().setPosition(18, 12, 38).lookAt(0, 0, aimZ);
	liveTargetZ = cam.targetZ;
	t.setCamera(cam);

	drawTunnel(aimZ);
	t.resetCamera();
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODECAMERA.TARGETZ', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: LOOK-AT POINT SLIDES IN Z', [140, 210, 255]],
		['Camera eye stays at (18, 12, 38).', [140, 160, 190]],
		['Ring nearest the aim point glows.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`TARGET Z: ${liveTargetZ.toFixed(2)}`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
