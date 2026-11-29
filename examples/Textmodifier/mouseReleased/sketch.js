/**
 * @title Textmodifier.mouseReleased
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
const sparks = [];
let tension = 0;
let lastRelease = 'NONE';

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

// mouseReleased fires on the up-stroke and reports the release cell.
t.mouseReleased(() => {
	if (t.mouse.x === Number.NEGATIVE_INFINITY) return;
	lastRelease = `(${t.mouse.x}, ${t.mouse.y})`;
	for (let i = 0; i < 14; i++) {
		const angle = (i / 14) * Math.PI * 2;
		const speed = (0.8 + Math.random()) * (0.4 + tension * 0.8);
		sparks.push({ x: t.mouse.x, y: t.mouse.y, angle, speed, life: 1 });
	}
	tension = 0;
	if (sparks.length > 70) sparks.length = 70;
});

t.draw(() => {
	t.background(8, 8, 16);
	const isHeld = t.mouseIsPressed && t.mouse.x !== Number.NEGATIVE_INFINITY;
	tension = isHeld ? Math.min(1, tension + 0.04) : Math.max(0, tension - 0.08);
	const halfWidth = Math.floor(t.grid.cols / 2);
	const halfHeight = Math.floor(t.grid.rows / 2);

	// A dim plus lattice marks the field where each charge is spent.
	t.charColor(30, 40, 70);
	for (let y = -halfHeight; y <= halfHeight; y += 2) t.print('+ '.repeat(t.grid.cols), -halfWidth, y);

	// Sparks fly outward from the release cell and cool as they fade.
	t.push();
	t.cellColor(0, 70, 90);
	for (let i = sparks.length - 1; i >= 0; i--) {
		const spark = sparks[i];
		spark.x += Math.cos(spark.angle) * spark.speed;
		spark.y += Math.sin(spark.angle) * spark.speed;
		spark.speed *= 0.93;
		spark.life -= 0.025;
		if (spark.life <= 0) {
			sparks.splice(i, 1);
			continue;
		}

		t.charColor(spark.life > 0.6 ? 255 : 0, spark.life > 0.6 ? 255 : 235, 255);
		const glyph = spark.life > 0.7 ? '@' : spark.life > 0.4 ? 'O' : '*';
		t.print(glyph, Math.round(spark.x), Math.round(spark.y));
	}
	t.pop();
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODIFIER.MOUSERELEASED', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: UP-STROKE RELEASE EVENT', [140, 210, 255]],
		['Fires when the button is released.', [140, 160, 190]],
		[`CHARGE: ${Math.floor(tension * 100)}%  LAST: ${lastRelease}`, [140, 255, 200]],
		['RELEASE THE BUTTON FOR SPARKS', [255, 200, 80]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
