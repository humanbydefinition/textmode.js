/**
 * @title Textmodifier.gamepad
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });
const labelLayer = t.layers.add({ fontSize });

function drawBox(centerX, centerY, width, height, color) {
	const halfHeight = Math.floor(height / 2);
	const bar = '+' + '-'.repeat(width - 2) + '+';
	t.charColor(color[0], color[1], color[2]);
	t.print(bar, centerX, centerY - halfHeight);
	t.print(bar, centerX, centerY + halfHeight);
	for (let y = -halfHeight + 1; y < halfHeight; y += 1) {
		t.print('|' + ' '.repeat(width - 2) + '|', centerX, centerY + y);
	}
}
t.draw(() => {
	const { cols, rows } = t.grid;
	t.background(6, 12, 24);
	t.cellColor(6, 12, 24);
	t.printAlign('center', 'middle');

	// Poll browser slot 0 each frame; an empty slot returns undefined.
	const pad = t.gamepad(0);
	const centerY = Math.max(-Math.floor(rows / 2) + 20, 5);
	const bayWidth = Math.min(37, cols % 2 === 0 ? cols - 5 : cols - 4);
	const scopeX = -Math.floor(bayWidth / 4);
	const buttonX = Math.floor(bayWidth / 4) - 1;

	// A brighter bay border means slot 0 holds a live gamepad.
	drawBox(0, centerY, bayWidth, 11, pad ? [90, 235, 180] : [55, 115, 160]);
	t.charColor(pad ? 140 : 100, pad ? 255 : 190, pad ? 210 : 240);
	t.print(pad ? ' SLOT 0 // LIVE ' : ' SLOT 0 // SCAN ', 0, centerY - 5);
	// Sweep a standby scanner across the bay while slot 0 is empty.
	if (!pad) {
		const scanX = Math.round(Math.sin(t.secs * 2.2) * Math.max(4, Math.floor(bayWidth / 2) - 4));
		t.charColor(70, 185, 245);
		t.print('::=::', scanX, centerY - 4);
	}
	// The sonar box plots the stick position around its crosshair.
	drawBox(scopeX, centerY + 1, 13, 7, pad ? [110, 220, 255] : [50, 100, 145]);
	t.charColor(40, 80, 115);
	t.print('.........', scopeX, centerY + 1);
	for (let dy = -2; dy <= 2; dy += 1) t.print(':', scopeX, centerY + 1 + dy);
	const stickX = pad?.axes[0] ?? Math.cos(t.secs * 1.8);
	const stickY = pad?.axes[1] ?? Math.sin(t.secs * 1.8);
	t.charColor(pad ? 120 : 90, pad ? 255 : 200, pad ? 190 : 255);
	t.print(pad ? '@' : 'o', scopeX + Math.round(stickX * 4), centerY + 1 + Math.round(stickY * 2));
	// Each readout fills with the button's analog level.
	for (let index = 0; index < 4; index += 1) {
		const button = pad?.buttons[index];
		const level = button ? button.value : 0.5 + 0.5 * Math.sin(t.secs * 3 - index * 0.9);
		const lit = level > 0.65;
		const filled = Math.round(level * 4);
		t.charColor(lit ? 130 : 75, lit ? 255 : 140, lit ? 195 : 185);
		t.print(`B${index} [${'#'.repeat(filled)}${'.'.repeat(4 - filled)}]`, buttonX, centerY - 1 + index);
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
	// Polling works in any callback, so the label reads the same slot live.
	const pad = t.gamepad(0);
	const stick = pad ? `${(pad.axes[0] ?? 0).toFixed(2)}, ${(pad.axes[1] ?? 0).toFixed(2)}` : '0.00, 0.00';
	drawLabel([
		['TEXTMODIFIER.GAMEPAD', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: POLL ONE SLOT', [140, 210, 255]],
		['t.gamepad(0) reads a slot each frame.', [140, 160, 190]],
		[`SLOT 0: ${pad ? 'CONNECTED' : 'STANDBY'}`, [140, 255, 200]],
		[`STICK: ${stick}`, [140, 255, 200]],
		['Connect a controller to slot 0.', [255, 200, 80]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const nextSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(nextSize);
	for (const layer of t.layers.all) layer.fontSize(nextSize);
});
