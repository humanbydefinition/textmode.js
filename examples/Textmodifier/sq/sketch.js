/**
 * @title Textmodifier.sq
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
let sampleX = 0;
let squared = 0;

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

t.draw(() => {
	t.background(4, 9, 16);
	const halfWidth = Math.floor(t.grid.cols / 2);
	const halfHeight = Math.floor(t.grid.rows / 2);
	const top = -halfHeight + 14;
	const vertexY = halfHeight - 2;
	const curveWidth = Math.max(6, Math.min(halfWidth - 4, 18));
	const curveDepth = Math.max(4, Math.round(curveWidth * 0.4));
	const focusY = vertexY - Math.round((curveWidth * curveWidth) / (4 * curveDepth));
	// sq() squares the normalized x to make the parabola.
	const curveY = (x) => vertexY - Math.round(t.sq(x / curveWidth) * curveDepth);
	t.beginShape(t.LINE_STRIP);
	t.char('=');
	t.charColor(80, 210, 220);
	for (let x = -curveWidth; x <= curveWidth; x++) t.vertex(x, curveY(x));
	t.endShape();
	// Parallel vertical rays reflect through the focus.
	for (let i = 0; i <= 6; i++) {
		const rayX = Math.round((i / 3 - 1) * curveWidth);
		const hitY = curveY(rayX);
		t.char('.');
		t.charColor(32, 52, 84);
		t.line(rayX, top, rayX, hitY);
		t.charColor(180, 130, 60);
		t.line(rayX, hitY, 0, focusY);
		// A pulse travels down, then reflects into the focus.
		const progress = (t.frameCount * 0.012 + i * 0.13) % 1;
		const pulseX = progress < 0.5 ? rayX : rayX * (1 - (progress - 0.5) * 2);
		const pulseY =
			progress < 0.5 ? top + (hitY - top) * progress * 2 : hitY + (focusY - hitY) * (progress - 0.5) * 2;
		t.charColor(255, 225, 150);
		t.print('+', pulseX, pulseY);
	}
	// The focus where every reflected ray crosses.
	t.charColor(255, 245, 200);
	t.print('O', 0, focusY);
	// The marker squares one normalized x and lands on the curve.
	sampleX = Math.sin(t.frameCount * 0.05) * 0.94;
	squared = t.sq(sampleX);
	const markerX = Math.round(sampleX * curveWidth);
	const markerY = curveY(markerX);
	t.char(':');
	t.charColor(40, 90, 100);
	t.line(markerX, markerY, markerX, vertexY);
	t.charColor(150, 255, 190);
	t.print('@', markerX, markerY);
});
labelLayer.draw(() => {
	drawLabel([
		['TEXTMODIFIER.SQ', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: PARABOLIC CURVE', [140, 210, 255]],
		['sq(x) multiplies x by itself.', [140, 160, 190]],
		['Rays above reflect into the focus.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`X ${sampleX.toFixed(2)}   SQ ${squared.toFixed(2)}`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
