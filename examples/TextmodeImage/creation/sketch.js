/**
 * @title TextmodeImage.creation
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});
const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
const planet = { image: null, width: 0, height: 0 };

// Stroke one half of the ring; the halves sit behind and in front of the planet.
function strokeRing(context, color, lineWidth, startAngle) {
	context.strokeStyle = color;
	context.lineWidth = lineWidth;
	context.beginPath();
	context.ellipse(60, 40, 46, 14, -0.32, startAngle, startAngle + Math.PI);
	context.stroke();
}

t.setup(async () => {
	const canvas = Object.assign(document.createElement('canvas'), { width: 120, height: 80 });
	const context = canvas.getContext('2d');
	context.fillStyle = '#050a18';
	context.fillRect(0, 0, canvas.width, canvas.height);

	strokeRing(context, '#6ce6ff', 4, Math.PI);
	const glow = context.createRadialGradient(51, 30, 3, 60, 40, 23);
	glow.addColorStop(0, '#fff4b8');
	glow.addColorStop(0.5, '#f29a4b');
	glow.addColorStop(1, '#311a4f');
	context.fillStyle = glow;
	context.beginPath();
	context.arc(60, 40, 22, 0, Math.PI * 2);
	context.fill();

	strokeRing(context, '#ffe594', 5, 0);
	planet.image = await t.loadImage(canvas.toDataURL());
	planet.image.characters(' .:-=+*#%@').cellColorMode('sampled');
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

t.draw(() => {
	t.background(5, 10, 22);
	const fitHeight = Math.min(t.grid.rows - 16, (t.grid.cols - 14) / 1.6);
	planet.height = Math.max(8, Math.round(fitHeight * (1 + Math.sin(t.secs * 2.2) * 0.08)));
	planet.width = Math.round(planet.height * 1.6);
	const halfWidth = Math.floor(planet.width / 2) + 2;
	const halfHeight = Math.floor(planet.height / 2) + 1;
	t.push();
	t.translate(0, 5); // keep the planet below the label panel
	if (planet.image) t.image(planet.image, planet.width, planet.height);
	t.pop();

	// Corner caps frame the planet; the sliding arrows read as a scan beam.
	const cap = `+--${' '.repeat(planet.width - 2)}--+`;
	const beamY = 5 + Math.round(Math.sin(t.secs * 2.6) * (halfHeight - 1));
	t.cellColor(5, 10, 22);
	t.printAlign('center', 'middle');
	t.charColor(100, 225, 255);
	for (const y of [5 - halfHeight, 5 + halfHeight]) t.print(cap, 0, y);
	t.charColor(255, 210, 105);
	t.print('>>', -halfWidth, beamY);
	t.print('<<', halfWidth, beamY);
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODEIMAGE.CREATION', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: CANVAS PIXELS TO CELLS', [140, 210, 255]],
		['loadImage(dataURL) builds the image.', [140, 160, 190]],
		[`cellColorMode('sampled') tints cells.`, [140, 160, 190]],
		[`PLANET: ${planet.width}x${planet.height} CELLS`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
