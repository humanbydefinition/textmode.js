/**
 * @title Textmodifier.rotateY
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });
const labelLayer = t.layers.add({ fontSize });

// One name per 45-degree sector around the planet, starting at the right.
const DIRECTIONS = ['RIGHT', 'BACK-RIGHT', 'BACK', 'BACK-LEFT', 'LEFT', 'FRONT-LEFT', 'FRONT', 'FRONT-RIGHT'];
const ORBIT_RADIUS = 14;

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

let yaw = 0;

t.draw(() => {
	t.resetCamera();
	t.background(3, 6, 14);
	yaw = (t.frameCount * 0.6) % 360;
	// A fixed star field gives the yaw a screen-space reference.
	t.charColor(32, 52, 86);
	for (let i = 0; i < 34; i++) {
		const x = ((i * 37) % 46) - 23;
		const y = ((i * 19) % 20) - 15;
		t.print(i % 7 === 0 ? '+' : '.', x, y);
	}
	t.perspective(55, 0.1, 4096);
	t.camera(0, -12, 38, 0, 7, 0);
	t.ambientLight(16, 22, 36);
	t.pointLight([255, 230, 170], { x: 14, y: -18, z: 22 });
	// The planet stays fixed at the orbit centre.
	t.push();
	t.translate(0, 7, 0);
	t.char('#');
	t.charColor(255, 150, 110);
	t.cellColor(48, 20, 14);
	t.sphere(6);
	t.pop();
	// The dotted ring marks the orbit path in world space.
	t.charColor(34, 62, 88);
	t.char('.');
	for (let dot = 0; dot < 64; dot++) {
		const dotAngle = (dot / 64) * Math.PI * 2;
		t.push();
		t.translate(Math.cos(dotAngle) * ORBIT_RADIUS, 7, Math.sin(dotAngle) * ORBIT_RADIUS);
		t.point();
		t.pop();
	}
	// rotateY() yaws the moon frame, so the moon circles the planet.
	t.push();
	t.translate(0, 7, 0);
	t.rotateY(yaw);
	t.translate(ORBIT_RADIUS, 0, 0);
	t.char('#');
	t.charColor(175, 220, 255);
	t.cellColor(16, 30, 48);
	t.sphere(3);
	t.pop();
});

labelLayer.draw(() => {
	// Each sector is centred on its heading, so shift by half a sector.
	const sector = Math.floor(((yaw + 22.5) % 360) / 45);
	drawLabel([
		['TEXTMODIFIER.ROTATEY', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: YAW AROUND THE Y AXIS', [140, 210, 255]],
		['The moon orbits the fixed planet.', [140, 160, 190]],
		['The far pass hides it behind the world.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`YAW: ${yaw.toFixed(1)} DEG`, [140, 255, 200]],
		[`MOON: ${DIRECTIONS[sector]}`, [140, 255, 200]],
	]);
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const nextSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(nextSize);
	for (const layer of t.layers.all) layer.fontSize(nextSize);
});
