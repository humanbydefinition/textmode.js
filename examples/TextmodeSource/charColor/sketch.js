/**
 * @title TextmodeSource.charColor
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });

const labelLayer = t.layers.add({ fontSize });

const canvas = Object.assign(document.createElement('canvas'), { width: 240, height: 180 });
const ctx = canvas.getContext('2d');
let jelly;
let inkText = 'CHAR COLOR: RGB(0,0,0)';

// A neon jellyfish on dark water: only the white parts become ink.
function paintJelly(phase) {
	ctx.fillStyle = '#04060e';
	ctx.fillRect(0, 0, 240, 180);

	// A translucent bell with a bright rim.
	const bell = 60 * (1 + 0.05 * Math.sin(phase));
	ctx.beginPath();
	ctx.arc(120, 84, bell, Math.PI, Math.PI * 2);
	ctx.closePath();
	ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
	ctx.fill();
	ctx.strokeStyle = '#ffffff';
	ctx.lineWidth = 10;
	ctx.stroke();
	// Five tentacles hang from the bell and sway in shallow waves.
	ctx.lineWidth = 7;
	for (let i = 0; i < 5; i++) {
		const startX = 120 - bell + 18 + i * ((2 * bell - 36) / 4);
		ctx.beginPath();
		ctx.moveTo(startX, 84);
		for (let y = 90; y < 178; y += 6) {
			const sway = Math.sin(y * 0.045 + phase * 1.2 + i) * (8 + (y - 84) * 0.05);
			ctx.lineTo(startX + sway, y);
		}
		ctx.stroke();
	}
}

t.setup(() => {
	jelly = t.createTexture(canvas).characters(' .:-=+*#%@');
	// Fixed modes: one ink color, and a cell ground that never changes.
	jelly.charColorMode('fixed').cellColorMode('fixed').cellColor(8, 12, 30);
});

t.draw(() => {
	t.background(6, 10, 22);
	const time = t.frameCount * 0.015;
	const red = Math.round(120 + 120 * Math.sin(time));
	const green = Math.round(160 + 90 * Math.sin(time + 2));
	const blue = Math.round(200 + 55 * Math.sin(time + 4));
	jelly.charColor(red, green, blue);
	inkText = `CHAR COLOR: RGB(${red},${green},${blue})`;
	paintJelly(t.frameCount * 0.08);
	const imageWidth = Math.min(t.grid.cols - 4, Math.round(((t.grid.rows - 13) * 4) / 3));
	t.push();
	t.translate(0, 5.5);
	t.image(jelly, imageWidth, Math.round((imageWidth * 3) / 4));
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
		['TEXTMODESOURCE.CHARCOLOR', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: ONE INK COLOR PER GLYPH', [140, 210, 255]],
		['charColor() recolors every glyph.', [140, 160, 190]],
		['The cell ground stays navy.', [140, 160, 190]],
		[inkText, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const nextSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(nextSize);
	for (const layer of t.layers.all) layer.fontSize(nextSize);
});
