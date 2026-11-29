/**
 * @title TextmodeSource.flipX
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });
const labelLayer = t.layers.add({ fontSize });
// A cyan-to-orange paper glider on a dark sky.
const canvas = Object.assign(document.createElement('canvas'), { width: 200, height: 160 });
const ctx = canvas.getContext('2d');
ctx.fillStyle = '#060a16';
ctx.fillRect(0, 0, 200, 160);
const wing = ctx.createLinearGradient(20, 30, 184, 128);
wing.addColorStop(0, '#3bd4ff');
wing.addColorStop(0.5, '#ff8d4d');
wing.addColorStop(1, '#fff3b8');
ctx.fillStyle = wing;
ctx.beginPath();
ctx.moveTo(182, 82);
ctx.lineTo(34, 24);
ctx.lineTo(68, 76);
ctx.lineTo(22, 134);
ctx.fill();
ctx.fillStyle = '#0d1b36';
ctx.beginPath();
ctx.moveTo(132, 82);
ctx.lineTo(74, 62);
ctx.lineTo(86, 82);
ctx.lineTo(70, 102);
ctx.fill();

const glider = t.createTexture(canvas);
glider.characters(' ./>LFR7#@').charColorMode('sampled');
let flipped = true;

t.mouseClicked(() => {
	flipped = !flipped;
});

t.draw(() => {
	t.background(5, 9, 20);
	const bob = Math.round(Math.sin(t.frameCount * 0.04) * 1.5);
	const scale = Math.min(1, (t.grid.cols * 0.42) / glider.width, (t.grid.rows * 0.7) / glider.height);
	const glyphWidth = Math.max(8, Math.round(glider.width * scale));
	const glyphHeight = Math.max(6, Math.round(glider.height * scale));
	const offset = Math.round(glyphWidth * 0.56);

	t.push();
	t.translate(-offset, 4 + bob);
	glider.flipX(false);
	t.image(glider, glyphWidth, glyphHeight);
	t.pop();

	t.push();
	t.translate(offset, 4 - bob);
	glider.flipX(flipped);
	t.image(glider, glyphWidth, glyphHeight);
	t.pop();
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
		['TEXTMODESOURCE.FLIPX', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: HORIZONTAL GLYPH MIRROR', [140, 210, 255]],
		['Mirrors each glyph inside its cell.', [140, 160, 190]],
		['The image pixels stay in place.', [140, 160, 190]],
		[`RIGHT FLIPX: ${flipped ? 'TRUE' : 'FALSE'}`, [140, 255, 200]],
		['CLICK: TOGGLE FLIPX', [255, 200, 80]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const nextSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(nextSize);
	for (const layer of t.layers.all) layer.fontSize(nextSize);
});
