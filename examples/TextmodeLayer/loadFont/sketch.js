/**
 * @title TextmodeLayer.loadFont
 */
const FONT_URL = 'https://cdn.jsdelivr.net/gh/humanbydefinition/textmode.js@main/examples/assets/Bescii-Mono.ttf';
const size = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: size });

const accentLayer = t.layers.add({ fontSize: size });
const labelLayer = t.layers.add({ fontSize: size });

const SPECIMEN = 'AaBbCc 0123 TEXTMODE';
const CARET_COLOR = [255, 240, 160];
let status = 'LOADING';
t.setup(async () => {
	try {
		// Only this layer swaps its glyph atlas; the base layer keeps Ursa.
		await accentLayer.loadFont(FONT_URL);
		accentLayer.fontSize(size);
		status = 'BESCII READY';
	} catch {
		status = 'LOAD FAILED';
	}
});

function drawSpecimen(y, color) {
	const start = -Math.floor(SPECIMEN.length / 2);
	const caret = Math.floor(t.frameCount * 0.15) % SPECIMEN.length;
	for (let index = 0; index < SPECIMEN.length; index++) {
		const glyphColor = index === caret ? CARET_COLOR : color;
		t.charColor(glyphColor[0], glyphColor[1], glyphColor[2]);
		t.print(SPECIMEN[index], start + index, y);
	}
	// A caret marks the same glyph index in both atlases.
	t.charColor(CARET_COLOR[0], CARET_COLOR[1], CARET_COLOR[2]);
	t.print('^', start + caret, y + 1);
}

t.draw(() => {
	t.background(6, 10, 22);
	const ruleLength = Math.max(16, t.grid.cols - 10);
	t.charColor(120, 210, 255);
	t.print('DEFAULT ATLAS', -6, -6);
	drawSpecimen(-4, [120, 210, 255]);
	t.charColor(45, 60, 90);
	t.print('-'.repeat(ruleLength), -Math.floor(ruleLength / 2), 0);
});

accentLayer.draw(() => {
	t.clear();
	if (status !== 'BESCII READY') return;
	t.charColor(255, 170, 110);
	t.print('BESCII ATLAS', -6, 2);
	drawSpecimen(4, [255, 180, 120]);
});

function drawLabel(rows) {
	const [left, top] = [-Math.floor((labelLayer.grid.cols - 1) / 2), -Math.floor(labelLayer.grid.rows / 2)];
	const width = Math.max(...rows.map(([text]) => [...text].length)) + 2;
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
	t.clear();
	const glyphCount = status === 'BESCII READY' ? Math.min(9999, accentLayer.font.characters.length) : 0;
	drawLabel([
		['TEXTMODELAYER.LOADFONT', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: FONT PER LAYER', [140, 210, 255]],
		['Base keeps the default Ursa atlas.', [140, 160, 190]],
		['Accent layer loads a web font.', [140, 160, 190]],
		[`STATUS: ${status}`, [140, 255, 200]],
		[`GLYPHS: ${glyphCount}`, [140, 255, 200]],
	]);
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const nextSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(nextSize);
	for (const layer of t.layers.all) layer.fontSize(nextSize);
});
