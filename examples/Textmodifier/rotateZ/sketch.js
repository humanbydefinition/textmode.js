/**
 * @title Textmodifier.rotateZ
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });
const labelLayer = t.layers.add({ fontSize });

const BEZEL_RADIUS = 9;
const CENTRE_X = 5;
const CENTRE_Y = 5;
const HEADINGS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];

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

let rollDegrees = 0;

t.draw(() => {
	t.background(4, 10, 12);
	rollDegrees = (t.frameCount * 0.7) % 360;
	// Faint chart lines settle the instrument into the page.
	t.charColor(20, 42, 44);
	t.char('.');
	for (let y = -12; y <= 15; y += 6) t.line(-24, y, 24, y);
	t.translate(CENTRE_X, CENTRE_Y); // Right of centre, clear of the label panel.
	// Fixed bezel: a dotted ring and an orange north index.
	t.charColor(70, 96, 78);
	t.char('+');
	for (let mark = 0; mark < 64; mark++) {
		const markAngle = (mark / 64) * Math.PI * 2;
		const x = Math.round(Math.cos(markAngle) * (BEZEL_RADIUS + 1));
		const y = Math.round(Math.sin(markAngle) * (BEZEL_RADIUS + 1));
		t.push();
		t.translate(x, y);
		t.point();
		t.pop();
	}
	t.charColor(255, 200, 80);
	t.char('V');
	t.push();
	t.translate(0, -BEZEL_RADIUS - 2);
	t.point();
	t.pop();

	// rotateZ() rolls the card inside the fixed bezel.
	t.push();
	t.rotateZ(rollDegrees);
	for (let tick = 0; tick < 8; tick++) {
		t.push();
		t.rotateZ(tick * 45);
		const isNorth = tick === 0;
		t.charColor(isNorth ? 255 : 64, isNorth ? 210 : 118, isNorth ? 120 : 154);
		t.char(isNorth ? '*' : '.');
		t.line(0, 0, 0, -(BEZEL_RADIUS - 1));
		t.pop();
	}

	t.charColor(255, 220, 150);
	t.char('O');
	t.point();
	t.pop();
});
labelLayer.draw(() => {
	// Each sector is centred on its heading, so shift by half a sector.
	const heading = HEADINGS[Math.floor(((rollDegrees + 22.5) % 360) / 45)];
	drawLabel([
		['TEXTMODIFIER.ROTATEZ', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: ROLL IN THE SCREEN PLANE', [140, 210, 255]],
		['The card rolls; the bezel stays fixed.', [140, 160, 190]],
		['No perspective, so size never changes.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`ROLL: ${rollDegrees.toFixed(1)} DEG`, [140, 255, 200]],
		[`HEADING: ${heading}`, [140, 255, 200]],
	]);
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const nextSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(nextSize);
	for (const layer of t.layers.all) layer.fontSize(nextSize);
});
