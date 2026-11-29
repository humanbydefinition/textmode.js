/**
 * @title Textmodifier.loadImage
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });

// An inline SVG needs no network request; loadImage() accepts it as a URL.
const landscapeUrl = `data:image/svg+xml,${encodeURIComponent(
	`<svg xmlns="http://www.w3.org/2000/svg" width="120" height="80">
		<rect width="120" height="48" fill="#e87a5d"/>
		<circle cx="86" cy="24" r="10" fill="#fff6c8"/>
		<rect y="48" width="120" height="32" fill="#09253f"/>
		<path d="M0 48 L20 25 L38 37 L58 16 L82 34 L102 22 L120 48 Z" fill="#2d3f73"/>
		<path d="M0 48 L20 63 L38 55 L58 69 L82 57 L102 65 L120 48 Z" fill="#1b365e"/>
	</svg>`
)}`;
let source = null;
t.setup(async () => {
	source = await t.loadImage(landscapeUrl);
	source.characters(' .:-=+*#%@');
});

t.draw(() => {
	t.background(6, 10, 20);
	if (!source) return;
	// Two panels share one image; only the conversion differs.
	const { cols, rows } = t.grid;
	const sideBySide = cols >= 46;
	const panelWidth = sideBySide ? Math.min(28, Math.floor((cols - 10) / 2)) : Math.min(34, cols - 8);
	const maxHeight = sideBySide ? rows - 19 : Math.floor((rows - 20) / 2);
	const panelHeight = Math.max(6, Math.min(maxHeight, Math.round(panelWidth * 0.62)));
	const wiper = Math.round(Math.sin(t.secs * 1.8) * Math.floor(panelWidth / 2 - 1));

	for (let index = 0; index < 2; index++) {
		const besideX = index === 0 ? -Math.floor(panelWidth / 2) - 2 : Math.floor(panelWidth / 2) + 2;
		const stackedY = 5 + (index === 0 ? -1 : 1) * (Math.floor(panelHeight / 2) + 2);
		const x = sideBySide ? besideX : 0;
		const y = sideBySide ? 5 : stackedY;
		t.push();
		t.translate(x, y);
		t.char(' ');
		t.cellColor(14, 22, 40);
		t.rect(panelWidth + 2, panelHeight + 2);
		// A: cells take their color from the image. B: cells stay navy.
		source.cellColorMode(index === 0 ? 'sampled' : 'fixed');
		t.image(source, panelWidth, panelHeight);
		t.pop();

		// The amber marks slide along the frame as a conversion wiper.
		t.cellColor(6, 10, 20);
		t.printAlign('center', 'middle');
		t.charColor(255, 205, 95);
		t.print('[v]', x + wiper, y - Math.floor(panelHeight / 2) - 1);
		t.print('[^]', x + wiper, y + Math.floor(panelHeight / 2) + 1);
		const caption = index === 0 ? 'CELL + GLYPH' : 'GLYPH RAMP';
		const captionColor = index === 0 ? [120, 240, 180] : [140, 210, 255];
		t.charColor(captionColor[0], captionColor[1], captionColor[2]);
		t.print(caption, x, y + Math.floor(panelHeight / 2) + 2);
	}
});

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

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODIFIER.LOADIMAGE', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: CONVERT AN IMAGE', [140, 210, 255]],
		['Left samples colors; right maps', [140, 160, 190]],
		['brightness to ramp glyphs.', [140, 160, 190]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
