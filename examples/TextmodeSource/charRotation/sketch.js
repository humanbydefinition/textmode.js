/**
 * @title TextmodeSource.charRotation
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });
const labelLayer = t.layers.add({ fontSize });
// The four rotations the glyphs snap through, in degrees.
const rotations = [0, 90, 180, 270];
let step = 1;
// A sun-like astrolabe disc: warm glow, dark rings, and eight cream spokes.
const canvas = Object.assign(document.createElement('canvas'), { width: 180, height: 180 });
const ctx = canvas.getContext('2d');
const glow = ctx.createRadialGradient(90, 90, 8, 90, 90, 84);
glow.addColorStop(0, '#fff2b2');
glow.addColorStop(0.45, '#f29f4b');
glow.addColorStop(0.85, '#3b6ea5');
glow.addColorStop(1, '#081020');
ctx.fillStyle = glow;
ctx.fillRect(0, 0, 180, 180);
ctx.strokeStyle = '#0b1326';
ctx.lineWidth = 4;
for (let radius = 22; radius <= 76; radius += 18) {
	ctx.beginPath();
	ctx.arc(90, 90, radius, 0, Math.PI * 2);
	ctx.stroke();
}

// Eight tapered spokes, wide at the rim and narrow at the hub.
ctx.fillStyle = '#fff9df';
for (let spoke = 0; spoke < 8; spoke++) {
	const angle = (spoke * Math.PI) / 4;
	ctx.beginPath();
	ctx.moveTo(90 + Math.cos(angle) * 78, 90 + Math.sin(angle) * 78);
	ctx.lineTo(90 + Math.cos(angle + 0.16) * 28, 90 + Math.sin(angle + 0.16) * 28);
	ctx.lineTo(90 + Math.cos(angle - 0.16) * 28, 90 + Math.sin(angle - 0.16) * 28);
	ctx.fill();
}
const astrolabe = t.createTexture(canvas);
astrolabe.characters(' ./>L7TF#@').charColorMode('sampled');
t.mouseClicked(() => {
	step = (step + 1) % rotations.length;
});

t.draw(() => {
	t.background(5, 8, 18);
	// The right dial also turns on its own, one quarter turn at a time.
	if (t.frameCount % 80 === 0 && t.frameCount > 0) step = (step + 1) % rotations.length;
	const scale = Math.min(1, (t.grid.cols * 0.42) / astrolabe.width, (t.grid.rows * 0.7) / astrolabe.height);
	const glyphWidth = Math.max(10, Math.round(astrolabe.width * scale));
	const glyphHeight = Math.max(8, Math.round(astrolabe.height * scale));
	const offset = Math.round(glyphWidth * 0.56);

	for (const [x, rotation] of [
		[-offset, rotations[0]],
		[offset, rotations[step]],
	]) {
		t.push();
		t.translate(x, 4);
		astrolabe.charRotation(rotation);
		t.image(astrolabe, glyphWidth, glyphHeight);
		t.pop();
	}
});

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

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODESOURCE.CHARROTATION', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: QUARTER-TURN ROTATION', [140, 210, 255]],
		['Rotates glyphs by 0/90/180/270 deg.', [140, 160, 190]],
		[`LEFT: 0 DEG  RIGHT: ${rotations[step]} DEG`, [140, 255, 200]],
		['CLICK: NEXT 90-DEGREE TURN', [255, 200, 80]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const nextSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(nextSize);
	for (const layer of t.layers.all) layer.fontSize(nextSize);
});
