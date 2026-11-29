/**
 * @title TextmodeSource.dispose
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});
const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });

const RAMP = ' .+*^v<>#';
// An inline SVG glow loads without a network request; loadImage() takes the data URL.
const sunUrl = `data:image/svg+xml,${encodeURIComponent(
	`<svg xmlns="http://www.w3.org/2000/svg" width="64" height="48"><radialGradient id="glow">
		<stop offset="0" stop-color="#fff5d7"/><stop offset=".4" stop-color="#ffc337"/>
		<stop offset=".7" stop-color="#ff5546"/><stop offset="1" stop-color="#10060a"/>
	</radialGradient><rect width="64" height="48" fill="url(#glow)"/></svg>`
)}`;
let source = null;

async function loadSource() {
	const image = await t.loadImage(sunUrl);
	return image.characters(RAMP).charColorMode('sampled').cellColorMode('fixed').cellColor(16, 6, 10);
}

t.setup(async () => {
	source = await loadSource();
});

t.mouseClicked(async () => {
	if (source) {
		source.dispose(); // Frees the GPU texture; the handle becomes stale.
		source = null;
		return;
	}
	source = await loadSource(); // A new load allocates a fresh texture.
});
t.draw(() => {
	t.background(16, 6, 10);
	const width = Math.floor(t.grid.cols * 0.55);
	const height = Math.floor(t.grid.rows * 0.55);
	const left = -Math.floor(width / 2);
	const top = -Math.floor(height / 2);
	if (source) {
		t.push();
		t.rotateZ(Math.sin(t.frameCount * 0.032) * 0.06); // Gentle sway around the grid center.
		t.image(source, width, height);
		t.pop();
		return;
	}
	// A polar wave fills the space the disposed texture used to occupy.
	const time = t.frameCount * 0.04;
	for (let row = 0; row < height; row += 1) {
		const ny = (row / height - 0.5) * 2;
		let line = '';
		for (let column = 0; column < width; column += 1) {
			const nx = (column / width - 0.5) * 2;
			const distance = Math.hypot(nx, ny * 1.3);
			const tone = Math.sin(distance * 8 - time * 3 + Math.sin(nx * 4 + time));
			line += RAMP[Math.floor(((tone + 1) / 2) * (RAMP.length - 1))];
		}
		// White every fourth row, then amber and red stripes.
		const warm = row % 4 === 0 ? [255, 245, 215] : row % 2 === 0 ? [255, 195, 55] : [255, 85, 70];
		t.charColor(warm[0], warm[1], warm[2]);
		t.print(line, left, top + row);
	}
});

labelLayer.draw(() => {
	const [left, top] = [-Math.floor((labelLayer.grid.cols - 1) / 2), -Math.floor(labelLayer.grid.rows / 2)];
	const textureState = source ? 'SOURCE: ACTIVE | TEXTURE: ON GPU' : 'SOURCE: DISPOSED | TEXTURE: FREED';
	const rows = [
		['TEXTMODESOURCE.DISPOSE', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: GPU RESOURCE CLEANUP', [140, 210, 255]],
		['dispose() frees the GPU texture.', [140, 160, 190]],
		[textureState, [140, 255, 200]],
		['CLICK TO DISPOSE / RELOAD', [255, 200, 80]],
	];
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
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
