/**
 * @title TextmodeSource.texture
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});
const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });

// Paint ripples into a small 2D canvas; the texture uploads it every frame.
const canvasWidth = 64;
const canvasHeight = 36;
const canvas = Object.assign(document.createElement('canvas'), { width: canvasWidth, height: canvasHeight });
const context = canvas.getContext('2d');
const source = t.createTexture(canvas);
source.characters(' .,:;+=xX$#').charColorMode('sampled').cellColorMode('fixed');
source.cellColor(6, 12, 8);

let ripples = [];
let centerX = canvasWidth / 2;
let centerY = canvasHeight / 2;

t.mouseClicked(() => ripples.push({ x: centerX, y: centerY, radius: 1, alpha: 1.2 }));

t.draw(() => {
	t.background(6, 12, 8);
	let targetX = canvasWidth / 2 + Math.cos(t.frameCount * 0.04) * canvasWidth * 0.32;
	let targetY = canvasHeight / 2 + Math.sin(t.frameCount * 0.084) * canvasHeight * 0.32;
	if (Number.isFinite(t.mouse.x) && (t.mouse.x !== 0 || t.mouse.y !== 0)) {
		targetX = ((t.mouse.x + t.grid.cols / 2) / t.grid.cols) * canvasWidth;
		targetY = ((t.mouse.y + t.grid.rows / 2) / t.grid.rows) * canvasHeight;
	}
	centerX += (targetX - centerX) * 0.2;
	centerY += (targetY - centerY) * 0.2;

	// Fade the old ripples instead of clearing, so their trails stay visible.
	context.fillStyle = 'rgba(6, 12, 8, 0.12)';
	context.fillRect(0, 0, canvasWidth, canvasHeight);
	if (t.frameCount % 18 === 0) {
		ripples.push({ x: centerX, y: centerY, radius: 1, alpha: 0.95 });
	}

	for (const ripple of ripples) {
		ripple.radius += 0.65;
		ripple.alpha -= 0.022;
		let color = '20, 130, 65';
		if (ripple.alpha > 0.55) color = '210, 255, 220';
		else if (ripple.alpha > 0.25) color = '50, 240, 120';
		context.lineWidth = 1.6;
		context.strokeStyle = `rgba(${color}, ${Math.min(1, ripple.alpha * 1.5)})`;
		context.beginPath();
		context.arc(ripple.x, ripple.y, ripple.radius, 0, Math.PI * 2);
		context.stroke();
	}
	ripples = ripples.filter((ripple) => ripple.alpha > 0 && ripple.radius <= Math.max(canvasWidth, canvasHeight));

	// Sample the GPU texture as glyphs, shifted to clear the label panel.
	t.push();
	t.translate(4, 2);
	t.image(source, Math.floor(t.grid.cols * 0.72), Math.floor(t.grid.rows * 0.72));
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
		['TEXTMODESOURCE.TEXTURE', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: UNDERLYING GPU TEXTURE', [140, 210, 255]],
		['source.texture is a live WebGLTexture.', [140, 160, 190]],
		[`GPU: ${source.texture ? 'ACTIVE' : 'NULL'} | RES: ${canvasWidth}x${canvasHeight}`, [140, 255, 200]],
		['CLICK: NEW RIPPLE | IDLE: DRIFT', [255, 200, 80]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
