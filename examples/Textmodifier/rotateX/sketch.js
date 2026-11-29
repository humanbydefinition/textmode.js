/**
 * @title Textmodifier.rotateX
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });
const labelLayer = t.layers.add({ fontSize });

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

let pitch = 0;

t.draw(() => {
	t.resetCamera();
	t.background(2, 5, 14);
	pitch = (t.frameCount * 0.7) % 360;
	// A fixed star field keeps the pitched scene grounded.
	t.charColor(36, 58, 96);
	for (let i = 0; i < 32; i++) {
		const x = ((i * 37) % 46) - 23;
		const y = ((i * 23) % 25) - 12;
		t.print(i % 6 === 0 ? '+' : '.', x, y);
	}
	// A small constellation marks the top-right corner.
	t.charColor(255, 210, 130);
	for (let i = 0; i < 25; i++) {
		const dx = Math.abs((i % 5) - 2);
		const dy = Math.abs(Math.floor(i / 5) - 2);
		if (dx + dy < 3) t.print('*', 17 + (i % 5), -11 + Math.floor(i / 5));
	}

	t.perspective(55, 0.1, 4096);
	t.camera(0, -12, 38, 0, 4, 0);
	t.ambientLight(10, 16, 28);
	t.pointLight([255, 220, 170], { x: 18, y: -18, z: 22 });

	// rotateX() pitches everything drawn below around the X axis.
	t.push();
	t.translate(0, 4, 0); // Push the scene down, clear of the label panel.
	t.rotateX(pitch);
	t.char('#');
	t.charColor(120, 200, 255);
	t.cellColor(10, 26, 46);
	t.sphere(9);

	// The ring starts edge-on and opens as the pitch passes 90 DEG.
	t.rotateX(90);
	t.charColor(255, 210, 140);
	t.cellColor(40, 28, 10);
	t.torus(15, 2);
	t.pop();
});

labelLayer.draw(() => {
	const ringAngle = (pitch + 90) % 360;
	const ringOpen = Math.round(Math.abs(Math.cos((ringAngle * Math.PI) / 180)) * 100);
	drawLabel([
		['TEXTMODIFIER.ROTATEX', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: PITCH AROUND THE X AXIS', [140, 210, 255]],
		['The planet tips forward and back.', [140, 160, 190]],
		['The ring opening follows the pitch.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`PITCH: ${pitch.toFixed(1)} DEG`, [140, 255, 200]],
		[`RING OPEN: ${ringOpen}%`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const nextSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(nextSize);
	for (const layer of t.layers.all) layer.fontSize(nextSize);
});
