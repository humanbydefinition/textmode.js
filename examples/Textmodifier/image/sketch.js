/**
 * @title Textmodifier.image
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });
const labelLayer = t.layers.add({ fontSize });
// A 64x44 canvas is the live source for both copies below.
const feedCanvas = document.createElement('canvas');
feedCanvas.width = 64;
feedCanvas.height = 44;
const feedContext = feedCanvas.getContext('2d');
const feed = t.createTexture(feedCanvas);
feed.characters(' .:-=+*#%@');
// Green range rings, a white sweep, and one amber blip.
function paintRadar(time) {
	const { width, height } = feedCanvas;
	feedContext.fillStyle = '#0a2e1c';
	feedContext.fillRect(0, 0, width, height);
	feedContext.strokeStyle = '#7bf0ad';
	feedContext.lineWidth = 2;
	feedContext.beginPath();
	for (let radius = 6; radius < width; radius += 9) {
		feedContext.moveTo(width / 2 + radius, height / 2);
		feedContext.arc(width / 2, height / 2, radius, 0, Math.PI * 2);
	}
	feedContext.stroke();
	feedContext.strokeStyle = '#e6fff0';
	feedContext.lineWidth = 3;
	feedContext.beginPath();
	feedContext.moveTo(width / 2, height / 2);
	feedContext.lineTo(width / 2 + Math.cos(time * 1.1) * width, height / 2 + Math.sin(time * 1.1) * height);
	feedContext.stroke();
	feedContext.fillStyle = '#ffcf7a';
	feedContext.fillRect(width / 2 + Math.cos(time) * 14, height / 2 + Math.sin(time) * 10, 3, 3);
}
function drawPanel(x, y, width, height, tag) {
	const bar = '+' + '-'.repeat(width - 2) + '+';
	t.charColor(34, 104, 64);
	for (const offset of [0, height - 1]) t.print(bar, x, y + offset);
	// Each \n drops one cell, so a column prints as a single string.
	for (const column of [x, x + width - 1]) t.print('|\n'.repeat(height - 2), column, y + 1);
	t.push();
	t.translate(x + width / 2, y + height / 2);
	t.image(feed, width - 2, height - 2);
	t.pop();
	t.charColor(86, 158, 108);
	t.print(`${tag} ${width - 2}x${height - 2}`, x + 1, y + height + 1);
}
t.draw(() => {
	const { cols, rows } = t.grid;
	t.background(4, 14, 10);
	paintRadar(t.frameCount / 60);
	// Large copy beside a small one in landscape, stacked in portrait.
	const top = -Math.floor(rows / 2) + 15;
	const wide = rows < cols;
	const mainHeight = wide ? Math.min(rows - 18, 14) : Math.min(rows - 45, Math.round((cols - 10) / 1.45));
	const mainWidth = Math.round(mainHeight * 1.45);
	const thumbHeight = wide ? Math.floor((mainHeight - 3) / 2) : Math.round((mainWidth - 2) / 2.9);
	const thumbWidth = Math.round(thumbHeight * 1.45);
	const x0 = -Math.floor((wide ? mainWidth + 3 + thumbWidth : mainWidth) / 2);
	const blockHeight = wide ? mainHeight + 2 : mainHeight + thumbHeight + 5;
	const y0 = top + Math.max(0, Math.floor((rows - 17 - blockHeight) / 2));
	drawPanel(x0, y0, mainWidth, mainHeight, 'FEED A');
	if (wide) {
		drawPanel(x0 + mainWidth + 3, y0, thumbWidth, thumbHeight, 'B');
	} else {
		drawPanel(x0 + Math.floor((mainWidth - thumbWidth) / 2), y0 + mainHeight + 4, thumbWidth, thumbHeight, 'B');
	}
});

labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const rows = [
		['TEXTMODIFIER.IMAGE', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: RESIZE A TEXTURE', [140, 210, 255]],
		['image(source, width, height) resizes.', [140, 160, 190]],
		['FEED 64x44 | TWO CELL SIZES', [140, 255, 200]],
	];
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
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
