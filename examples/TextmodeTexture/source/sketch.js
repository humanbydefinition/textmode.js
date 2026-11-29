/**
 * @title TextmodeTexture.source
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });

const canvas = Object.assign(document.createElement('canvas'), { width: 44, height: 22 });
const texture = t.createTexture(canvas);
texture.characters(' .:-=+*#%@');
// Paint the 2D artwork here: source is the canvas this texture converts.
const context = texture.source.getContext('2d');
const centerX = canvas.width / 2;
const centerY = canvas.height / 2;
let splitColumn = centerX;

function paintRadar(sweepAngle) {
	context.clearRect(0, 0, canvas.width, canvas.height);
	context.strokeStyle = '#1f9c50';
	context.beginPath();
	context.arc(centerX, centerY, 10, 0, Math.PI * 2);
	context.stroke();
	context.fillStyle = '#32f078';
	context.beginPath();
	context.moveTo(centerX, centerY);
	context.arc(centerX, centerY, 10, sweepAngle - 0.8, sweepAngle);
	context.fill();
}

t.draw(() => {
	t.background(6, 12, 8);
	paintRadar(t.frameCount * 0.06);
	t.image(texture, canvas.width, canvas.height);
	// The pointer moves the curtain; before it enters, the curtain stays centered.
	const pointerColumn = Number.isFinite(t.mouse.x) ? Math.round(t.mouse.x + centerX) : centerX;
	splitColumn = Math.max(0, Math.min(canvas.width, pointerColumn));

	// Overwrite the left side with the raw canvas pixels for comparison.
	const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
	t.printAlign('left', 'top');
	t.cellColor(6, 12, 8);
	for (let row = 0; row < canvas.height; row++) {
		for (let col = 0; col < splitColumn; col++) {
			const offset = (row * canvas.width + col) * 4;
			const color = [pixels[offset], pixels[offset + 1], pixels[offset + 2]];
			t.charColor(...color);
			t.print(color[0] + color[1] + color[2] > 30 ? '#' : ' ', col - centerX, row - centerY);
		}
	}

	// The curtain marks where the raw pixels meet the converted glyphs.
	t.char('|');
	t.charColor(50, 240, 120);
	t.line(splitColumn - centerX, -centerY, splitColumn - centerX, canvas.height - centerY);
});

function drawLabel(rows) {
	const [left, top] = [-Math.floor((labelLayer.grid.cols - 1) / 2), -Math.floor(labelLayer.grid.rows / 2)];
	const width = Math.max(...rows.map(([text]) => [...text].length)) + 2;

	t.clear();
	t.printAlign('left', 'top');
	t.push();
	t.cellColor(6, 10, 22);
	t.translate(left + 2 + (width - 1) / 2, top + 2 + (rows.length + 1) / 2);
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
		['TEXTMODETEXTURE.SOURCE', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['texture.source: PAINT PIXELS TO GLYPHS', [140, 210, 255]],
		[`SOURCE ${texture.source.width}x${texture.source.height} PX | SPLIT ${splitColumn}`, [140, 255, 200]],
		['MOVE POINTER: RAW LEFT, GLYPHS RIGHT', [255, 200, 80]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
