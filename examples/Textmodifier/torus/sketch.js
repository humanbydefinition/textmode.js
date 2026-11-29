/**
 * @title Textmodifier.torus
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });

function drawLabel(lines) {
	const { cols, rows } = labelLayer.grid;
	const [left, top] = [-Math.floor((cols - 1) / 2), -Math.floor(rows / 2)];
	const width = Math.max(...lines.map(([text]) => [...text].length)) + 2;
	t.cellColor(6, 10, 22);
	t.push();
	t.translate(left + (width + 3) / 2, top + (lines.length + 5) / 2);
	t.rect(width, lines.length + 2);
	t.pop();
	t.printAlign('left', 'top');
	lines.forEach(([text, color], i) => {
		t.charColor(...color);
		t.print(text, left + 3, top + 3 + i);
	});
}

t.draw(() => {
	t.background(4, 12, 14);
	// World units per cell; match both grid dimensions so the layout holds.
	const u = (53 / t.grid.rows) * Math.min(1.8, t.grid.cols / 50);
	const time = t.frameCount * 0.02;
	const tilt = 45 + Math.sin(time) * 12;
	t.perspective(58, 0.1, 4096);
	t.camera(0, -16, 44, 0, 3, 0);
	t.ambientLight(10, 22, 24);
	t.pointLight([150, 255, 214], { x: -26 * u, y: -28 * u, z: 24 * u });
	t.char('#');
	t.cellColor(6, 24, 26);
	t.push();
	t.translate(0, 5 * u, 0);
	t.rotateX(tilt);
	t.charColor(150, 255, 222);
	t.torus(11.5 * u, 2.4 * u);
	t.pop();
	t.push();
	t.translate(0, 5 * u, 0);
	t.rotateZ(90);
	t.rotateX(time * 25);
	t.charColor(92, 214, 190);
	t.torus(7.5 * u, 1.3 * u);
	t.pop();
});

labelLayer.draw(() => {
	t.clear();
	drawLabel([
		['TEXTMODIFIER.TORUS', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: RING + TUBE RADIUS', [140, 210, 255]],
		['torus(R, tube): R sets the loop,', [140, 160, 190]],
		['tube sets the wire. Rings cross.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		['R11.5 T2.4 THICK / R7.5 T1.3 THIN', [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
