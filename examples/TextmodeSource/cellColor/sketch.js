/**
 * @title TextmodeSource.cellColor
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });

const labelLayer = t.layers.add({ fontSize });

const canvas = Object.assign(document.createElement('canvas'), { width: 240, height: 150 });
const ctx = canvas.getContext('2d');
let weave;
let cellText = 'CELL COLOR: RGB(0,0,0)';

// White threads on black leave the dyed cell color visible between them.
function paintWeave(offset) {
	ctx.fillStyle = '#000000';
	ctx.fillRect(0, 0, 240, 150);
	ctx.lineWidth = 9;
	ctx.strokeStyle = '#ffffff';
	ctx.strokeRect(7, 7, 226, 136);
	ctx.lineWidth = 13;
	for (let x = -180; x < 420; x += 40) {
		ctx.beginPath();
		ctx.moveTo(x + offset, -10);
		ctx.lineTo(x + offset + 120, 160);
		ctx.stroke();
	}
}

t.setup(() => {
	weave = t.createTexture(canvas);
	weave.characters(' .:-=+*#%@');
	weave.charColorMode('fixed').charColor(240, 245, 255);
});

t.draw(() => {
	t.background(6, 10, 22);
	if (!weave) return;

	const time = t.frameCount * 0.01;
	const red = Math.round(120 + 100 * Math.sin(time));
	const green = Math.round(90 + 70 * Math.sin(time + 2.1));
	const blue = Math.round(150 + 80 * Math.sin(time + 4.2));
	weave.cellColor(red, green, blue);
	cellText = `CELL COLOR: RGB(${red},${green},${blue})`;
	paintWeave((t.frameCount * 1.4) % 40);

	const imageWidth = Math.min(t.grid.cols - 4, Math.round((t.grid.rows - 13) * 1.6));
	t.push();
	t.translate(0, 5.5);
	t.image(weave, imageWidth, Math.round(imageWidth / 1.6));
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
		['TEXTMODESOURCE.CELLCOLOR', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: DYED CELL BACKGROUND', [140, 210, 255]],
		['cellColor() dyes every cell it covers.', [140, 160, 190]],
		['Glyph ink stays white over the dye.', [140, 160, 190]],
		[cellText, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const nextSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(nextSize);
	for (const layer of t.layers.all) layer.fontSize(nextSize);
});
