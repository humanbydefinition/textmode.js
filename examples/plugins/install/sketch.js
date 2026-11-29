/**
 * @title plugins.TextmodePlugin.install
 */
// Lamp position in grid cells, relative to the grid center.
const lampPosition = (cols, rows) => [Math.round(cols * 0.36), -Math.floor(rows * 0.2)];
// A plugin is an object with a unique name and an install() method.
const lighthousePlugin = {
	name: 'lighthouse',
	install(textmodifier, context) {
		// defineExtension() adds t.beam() to the Textmodifier that install() receives.
		context.defineExtension('textmodifier', 'beam', {
			value(angle, span) {
				const { cols, rows } = textmodifier.grid;
				const [lampX, lampY] = lampPosition(cols, rows);
				for (let y = -Math.floor(rows / 2); y <= Math.floor(rows / 2); y += 1) {
					for (let x = -Math.floor(cols / 2); x <= Math.floor(cols / 2); x += 1) {
						const offsetAngle = Math.atan2(y - lampY, x - lampX) - angle;
						const fromBeam = Math.abs(Math.atan2(Math.sin(offsetAngle), Math.cos(offsetAngle)));
						// 1 on the beam axis, fading with both angle and distance.
						const reach = Math.max(0, 1 - Math.hypot(x - lampX, y - lampY) / cols);
						const glow = Math.max(0, 1 - fromBeam / span) * reach;
						if (glow <= 0.05) continue;
						textmodifier.charColor(255, 170 + glow * 85, 70 + glow * 130);
						let glyph = '.';
						if (glow > 0.3) glyph = '*';
						if (glow > 0.6) glyph = '#';
						textmodifier.print(glyph, x, y);
					}
				}
			},
		});
	},
};

const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
	plugins: [lighthousePlugin],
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

t.draw(() => {
	const { cols, rows } = t.grid;
	const seaRow = Math.floor(rows * 0.2);
	const [lampX, lampY] = lampPosition(cols, rows);
	t.background(4, 6, 14);
	// Every beam cell is drawn by the method that install() registered.
	t.beam(Math.PI * 0.93 + Math.sin(t.secs * 0.8) * 0.5, 0.5);
	// Rippling sea below the horizon, then the braced tower above it.
	for (let y = seaRow; y <= Math.floor(rows / 2); y += 1) {
		const wave = Math.sin(y * 0.9 + t.secs * 2.2);
		t.charColor(20, 60 + wave * 24, 104 + wave * 36);
		t.print((wave > 0 ? '~' : '-').repeat(cols), -Math.floor((cols - 1) / 2), y);
	}
	t.charColor(196, 176, 146);
	for (let y = lampY + 1; y <= seaRow; y += 1) {
		t.print(y % 3 === 0 ? '|---|' : '|   |', lampX - 2, y);
	}
	t.charColor(255, 250, 200);
	t.print('@', lampX, lampY);
});
labelLayer.draw(() => {
	drawLabel([
		['PLUGINS.TEXTMODEPLUGIN.INSTALL', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['INSTALL ADDS A t.beam() METHOD', [140, 210, 255]],
		['create() runs it once, before drawing.', [140, 160, 190]],
		[`BEAM METHOD: ${typeof t.beam}`, [140, 255, 200]],
	]);
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
