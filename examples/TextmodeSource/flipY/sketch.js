/**
 * @title TextmodeSource.flipY
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });
const labelLayer = t.layers.add({ fontSize });

// A lighthouse on a night sky: the beam and tower make the mirror easy to see.
const canvas = Object.assign(document.createElement('canvas'), { width: 200, height: 160 });
const ctx = canvas.getContext('2d');
const sky = ctx.createLinearGradient(0, 0, 0, 160);
sky.addColorStop(0, '#091229');
sky.addColorStop(0.68, '#17365e');
sky.addColorStop(0.72, '#0b223d');
sky.addColorStop(1, '#061124');
ctx.fillStyle = sky;
ctx.fillRect(0, 0, 200, 160);
const beam = ctx.createLinearGradient(58, 36, 195, 16);
beam.addColorStop(0, 'rgba(255, 232, 138, 0.95)');
beam.addColorStop(1, 'rgba(255, 200, 90, 0.08)');
ctx.fillStyle = beam;
ctx.beginPath();
ctx.moveTo(58, 36);
ctx.lineTo(195, 8);
ctx.lineTo(195, 62);
ctx.fill();
ctx.fillStyle = '#e7edf7';
ctx.fillRect(46, 36, 22, 82);
ctx.fillStyle = '#e34b4b';
ctx.fillRect(46, 62, 22, 24);
ctx.fillStyle = '#ffe58f';
ctx.fillRect(49, 26, 16, 12);
ctx.fillStyle = '#24304a';
ctx.fillRect(16, 114, 168, 12);
const lighthouse = t.createTexture(canvas);
lighthouse.characters(' ._v^AVLT7#').charColorMode('sampled');
let flipped = true;
t.mouseClicked(() => {
	flipped = !flipped;
});

t.draw(() => {
	t.background(5, 9, 20);
	const scale = Math.min(1, (t.grid.cols * 0.42) / lighthouse.width, (t.grid.rows * 0.7) / lighthouse.height);
	const width = Math.max(8, Math.round(lighthouse.width * scale));
	const height = Math.max(6, Math.round(lighthouse.height * scale));
	const offset = Math.round(width * 0.56);

	// Left copy: the usual mapping, with no mirroring.
	t.push();
	t.translate(-offset, 4);
	lighthouse.flipY(false);
	t.image(lighthouse, width, height);

	// Right copy: flipY turns each glyph upside down inside its own cell.
	t.translate(offset * 2, 0);
	lighthouse.flipY(flipped);
	t.image(lighthouse, width, height);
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
		['TEXTMODESOURCE.FLIPY', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: VERTICAL GLYPH MIRROR', [140, 210, 255]],
		['Mirrors each glyph inside its cell.', [140, 160, 190]],
		['Pixel positions do not move.', [140, 160, 190]],
		[`RIGHT COPY FLIPY: ${flipped ? 'ON' : 'OFF'}`, [140, 255, 200]],
		['CLICK: TOGGLE FLIPY', [255, 200, 80]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const nextSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(nextSize);
	for (const layer of t.layers.all) layer.fontSize(nextSize);
});
