/**
 * @title Textmodifier.beginShape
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

let points = 0;

t.draw(() => {
	t.background(6, 10, 22);
	const time = t.frameCount * 0.025;
	const spikes = 7;
	const outer = 16 + Math.sin(time) * 2;
	const inner = 6 + Math.cos(time * 1.4) * 1.5;
	points = spikes * 2;

	t.push();
	t.rotateZ(time * 18);
	t.char('*');
	t.charColor(255, 220, 96);
	t.cellColor(24, 16, 4);
	t.lineWeight(1.4);
	t.beginShape();
	for (let i = 0; i < points; i++) {
		const angle = t.radians(i * (360 / points) - 90);
		const radius = i % 2 === 0 ? outer : inner;
		t.vertex(Math.cos(angle) * radius, Math.sin(angle) * radius);
	}
	t.endShape('close');
	t.pop();
});

labelLayer.draw(() => {
	t.clear();
	drawLabel([
		['TEXTMODIFIER.BEGINSHAPE', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: CUSTOM 2D POLYGON', [140, 210, 255]],
		['Recorded vertices form one loop.', [140, 160, 190]],
		['Line state is captured per vertex.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`VERTICES: ${points}`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
