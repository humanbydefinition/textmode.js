/**
 * @title plugins.TextmodePluginContext.on (preSetup)
 */
let rainSeed = 0;
let preSetupRan = false;

const seedPlugin = {
	name: 'rain-seed',
	install(_textmodifier, context) {
		context.on('preSetup', () => {
			preSetupRan = true;
			// A fixed row offset, so the columns do not start aligned.
			rainSeed = 1337;
		});
	},
};

const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
	plugins: [seedPlugin],
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });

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

function wrap(value, size) {
	return ((value % size) + size) % size;
}

t.draw(() => {
	t.background(4, 16, 8);
	const { cols, rows } = t.grid;
	const left = -Math.floor((cols - 1) / 2);
	const top = -Math.floor(rows / 2);
	const fall = t.frameCount * 0.75;

	for (let x = left; x <= left + cols - 1; x += 1) {
		const dropRow = top + wrap(Math.floor(x * 17.3 + fall + rainSeed), rows);
		for (let y = top; y <= top + rows - 1; y += 1) {
			const distance = Math.abs(y - dropRow);
			const level = Math.max(0, 1 - distance / 12);
			const isHead = distance === 0;
			let glyph = '.';
			if (isHead) glyph = '@';
			else if (level > 0.6) glyph = '#';
			else if (level > 0.3) glyph = '|';

			if (isHead) t.charColor(255, 255, 200);
			else t.charColor(Math.floor(40 + level * 140), Math.floor(180 + level * 75), Math.floor(60 + level * 80));
			t.cellColor(Math.floor(4 + level * 8), Math.floor(12 + level * 20), Math.floor(6 + level * 10));
			t.print(glyph, x, y);
		}
	}
});

labelLayer.draw(() => {
	drawLabel([
		['PLUGINCONTEXT.ON (PRESETUP)', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['SEEDS STATE BEFORE t.setup()', [140, 210, 255]],
		['The hook sets a fixed rain offset;', [140, 160, 190]],
		['every frame reuses the value.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`PRE-SETUP RAN: ${preSetupRan}   SEED: ${rainSeed}`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
