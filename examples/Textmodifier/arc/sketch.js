/**
 * @title Textmodifier.arc
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });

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

const targetAngles = [24, 78, 136, 195, 254, 312];
let startDegrees = 0;
let stopDegrees = 0;
let sweepDegrees = 80;

t.draw(() => {
	t.background(5, 14, 14);
	const { cols, rows } = t.grid;
	const radiusX = Math.min(Math.max(18, cols - 8) * 0.44, Math.max(8, rows - 15) * 0.92);
	const radiusY = Math.min(Math.max(8, rows - 15) * 0.44, radiusX * 0.62);
	stopDegrees = Math.round((t.frameCount * 1.6) % 360);
	sweepDegrees = Math.round(80 + 40 * Math.sin(t.frameCount * 0.03));
	startDegrees = (stopDegrees + sweepDegrees) % 360;

	t.push();
	t.translate(0, 5.5);
	// The wide dim arc is the radar dish; the bright arc is the sweep sector.
	t.char('+');
	t.charColor(46, 200, 150);
	t.cellColor(10, 48, 42);
	t.arc(radiusX * 2, radiusY * 2, startDegrees, stopDegrees);

	t.char('#');
	t.charColor(130, 255, 205);
	t.cellColor(18, 76, 60);
	t.arc(radiusX * 1.1, radiusY * 1.1, startDegrees, stopDegrees);

	// A dotted rim marks the screen, and blips light up under the sweep.
	t.cellColor(5, 14, 14);
	t.charColor(48, 92, 86);
	for (let i = 0; i < 36; i++) {
		const rimAngle = t.radians(i * 10);
		t.print(i % 9 === 0 ? '+' : '.', Math.cos(rimAngle) * (radiusX + 0.8), Math.sin(rimAngle) * (radiusY + 0.5));
	}
	for (const targetAngle of targetAngles) {
		const insideSweep = (startDegrees - targetAngle + 360) % 360 <= sweepDegrees;
		const angle = t.radians(targetAngle);
		const color = insideSweep ? [255, 215, 95] : [64, 130, 120];
		t.charColor(color[0], color[1], color[2]);
		t.print(insideSweep ? '@' : 'o', Math.cos(angle) * radiusX * 0.72, Math.sin(angle) * radiusY * 0.72);
	}
	// The two rays mark the edges of the sector.
	t.char('*');
	t.charColor(255, 210, 100);
	t.line(0, 0, Math.cos(t.radians(startDegrees)) * radiusX, Math.sin(t.radians(startDegrees)) * radiusY);
	t.char('-');
	t.charColor(120, 240, 255);
	t.line(0, 0, Math.cos(t.radians(stopDegrees)) * radiusX, Math.sin(t.radians(stopDegrees)) * radiusY);
	t.pop();
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODIFIER.ARC', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: ELLIPSE SECTOR', [140, 210, 255]],
		['t.arc(w, h, start, stop) fills the', [140, 160, 190]],
		['sector between two angles in degrees.', [140, 160, 190]],
		[`START ${startDegrees} DEG  STOP ${stopDegrees} DEG`, [140, 255, 200]],
		[`SWEEP ${sweepDegrees} DEG   TARGETS 6`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
