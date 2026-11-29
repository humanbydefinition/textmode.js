/**
 * @title Textmodifier.lookAt
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});
const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });

let tx = 0;
let ty = 0;
let tz = 0;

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
		t.charColor(color[0], color[1], color[2]);
		t.print(text, left + 3, top + 3 + i);
	});
}

t.draw(() => {
	t.background(6, 10, 24);
	const time = t.frameCount * 0.035;

	// Orbiting target beacon coordinates
	tx = Math.sin(time) * 16;
	ty = Math.sin(time * 1.6) * 6;
	tz = Math.cos(time) * 12;

	t.perspective(60, 0.1, 4096);
	t.camera(0, -8, 38);
	t.lookAt(tx, ty, tz);

	// 3D scene lighting
	t.ambientLight(25, 30, 45);
	t.pointLight([255, 215, 140], { x: 18, y: -16, z: 28 });

	// Fixed perimeter landmark pillars to demonstrate parallax
	for (let i = 0; i < 6; i++) {
		const a = (i * Math.PI * 2) / 6;
		t.push();
		t.translate(Math.cos(a) * 20, 0, Math.sin(a) * 20);
		t.charColor(30, 58, 138);
		t.cellColor(10, 20, 42, 140);
		t.char('|');
		t.box(2, 14, 2);
		t.pop();
	}

	// Dynamic lit target beacon
	t.push();
	t.translate(tx, ty, tz);
	t.charColor(250, 204, 21);
	t.char('*');
	t.box(4, 4, 4);
	t.pop();
});

labelLayer.draw(() => {
	t.clear();
	drawLabel([
		['TEXTMODIFIER.LOOKAT', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: DYNAMIC FOCAL TRACKING', [140, 210, 255]],
		['Camera eye stays fixed at (0,-8,38).', [140, 160, 190]],
		['View matrix turns toward the beacon.', [140, 160, 190]],
		[`TARGET X: ${tx.toFixed(1)}`, [140, 255, 200]],
		[`TARGET Y: ${ty.toFixed(1)}`, [140, 255, 200]],
		[`TARGET Z: ${tz.toFixed(1)}`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
