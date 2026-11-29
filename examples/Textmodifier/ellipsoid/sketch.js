/**
 * @title Textmodifier.ellipsoid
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

let rx = 9;
let ry = 8;
let rz = 7;

t.draw(() => {
	t.background(10, 6, 18);
	// World units per cell; fit both grid dimensions so the layout holds.
	const u = (53 / t.grid.rows) * Math.min(1.8, t.grid.cols / 50);
	const time = t.frameCount * 0.02;
	// Each radius breathes on its own clock: one call, three separate scales.
	rx = 13 + Math.sin(time) * 3;
	ry = 8 + Math.sin(time * 1.4 + 1) * 3;
	rz = 10 + Math.cos(time * 0.8) * 2.5;
	t.perspective(58, 0.1, 4096);
	t.camera(0, -20, 46, 0, 4, 0);
	t.ambientLight(16, 10, 30);
	t.pointLight([205, 150, 255], { x: -30 * u, y: -26 * u, z: 26 * u });
	t.push();
	t.translate(0, 3 * u, 0);
	t.rotateY(time * 30);
	t.rotateX(14);
	t.char('#');
	t.charColor(255, 192, 236);
	t.cellColor(26, 8, 26);
	t.ellipsoid(rx * u, ry * u, rz * u);
	t.pop();
});

labelLayer.draw(() => {
	t.clear();
	drawLabel([
		['TEXTMODIFIER.ELLIPSOID', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: THREE RADII', [140, 210, 255]],
		['ellipsoid(rx, ry, rz) bends each', [140, 160, 190]],
		['axis on its own clock.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`RX ${rx.toFixed(1)} RY ${ry.toFixed(1)} RZ ${rz.toFixed(1)}`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
