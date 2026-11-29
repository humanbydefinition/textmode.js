/**
 * @title Textmodifier.gamepadAxisChanged
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });
const labelLayer = t.layers.add({ fontSize });

const axisValues = [0, 0, 0, 0];
const lastAxisEvent = { axisName: 'NONE', value: 0, delta: 0 };
// Axis callbacks are derived from polling; each one reports a real change.
t.gamepadAxisChanged((data) => {
	if (data.axisIndex < axisValues.length) axisValues[data.axisIndex] = data.value;
	lastAxisEvent.axisName = data.standardAxisName || `axis ${data.axisIndex}`;
	lastAxisEvent.value = data.value;
	lastAxisEvent.delta = data.delta;
});
t.draw(() => {
	t.background(10, 8, 22);
	const { cols, rows } = t.grid;
	const halfScopeWidth = Math.max(7, Math.min(14, Math.floor(cols * 0.21)));
	const halfScopeHeight = Math.max(4, Math.min(10, Math.floor((rows - 21) / 2)));
	const barHalf = Math.max(2, Math.min(6, Math.floor(cols * 0.1)));
	const scopeX = -Math.floor((halfScopeWidth * 2 + barHalf * 2 + 9) / 2) + halfScopeWidth;
	const barX = scopeX + halfScopeWidth + 3;
	const centerY = 5;

	// The scope is an opaque panel, so the marker stays readable.
	t.push();
	t.translate(scopeX, centerY);
	t.char(' ');
	t.cellColor(16, 18, 42);
	t.rect(halfScopeWidth * 2 + 1, halfScopeHeight * 2 + 1);
	t.pop();

	// Before the first event, a demo orbit shows what the scope plots.
	const idle = lastAxisEvent.axisName === 'NONE';
	const phase = t.frameCount * 0.05;
	const markerX = idle ? Math.sin(phase) * 0.8 : axisValues[0];
	const markerY = idle ? Math.sin(phase * 2 + 0.5) * 0.75 : axisValues[1];

	t.printAlign('center', 'middle');
	t.charColor(75, 95, 145);
	for (let x = -halfScopeWidth + 1; x < halfScopeWidth; x += 1) t.print('-', scopeX + x, centerY);
	for (let y = -halfScopeHeight + 1; y < halfScopeHeight; y += 1) t.print(y === 0 ? '+' : '|', scopeX, centerY + y);
	t.cellColor(45, 115, 195);
	t.charColor(255, 255, 255);
	t.print(
		'@',
		scopeX + Math.round(markerX * (halfScopeWidth - 1)),
		centerY + Math.round(markerY * (halfScopeHeight - 1))
	);

	// One bar per axis; "+" marks center and "|" the reported value.
	t.printAlign('left', 'top');
	t.cellColor(10, 8, 22);
	for (let index = 0; index < 4; index += 1) {
		const value = idle ? Math.sin(phase * (index + 1) * 0.6 + index) * 0.75 : axisValues[index];
		const marker = barHalf + Math.round(value * barHalf);
		let bar = '';
		for (let cell = 0; cell <= barHalf * 2; cell += 1) {
			bar += cell === marker ? '|' : cell === barHalf ? '+' : '-';
		}
		t.charColor(140, 235, 215);
		t.print(`A${index} [${bar}]`, barX, centerY - 3 + index * 2);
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
	const delta = lastAxisEvent.delta >= 0 ? `+${lastAxisEvent.delta.toFixed(2)}` : lastAxisEvent.delta.toFixed(2);
	drawLabel([
		['TEXTMODIFIER.GAMEPADAXISCHANGED', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: AXIS CHANGE CALLBACK', [140, 210, 255]],
		['Fires when a stick or trigger moves.', [140, 160, 190]],
		[`AXIS: ${lastAxisEvent.axisName}`, [140, 255, 200]],
		[`VALUE: ${lastAxisEvent.value.toFixed(2)} DELTA: ${delta}`, [140, 255, 200]],
	]);
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const nextSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(nextSize);
	for (const layer of t.layers.all) layer.fontSize(nextSize);
});
