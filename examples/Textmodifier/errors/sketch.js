/**
 * @title Textmodifier.errors
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });
const labelLayer = t.layers.add({ fontSize });
const modes = ['ALL BUSES', 'GL CHECK', 'LAYER BUS', 'FAULT TEST'];
const busNames = ['BUS A', 'BUS B', 'BUS C', 'BUS D'];
let modeIndex = 0;
let shouldThrow = false;

t.errors.draw(({ grid, errorTitle, errorMessage }) => {
	const maxLen = Math.max(12, Math.floor(grid.cols * 0.8));
	const msg = errorMessage.length > maxLen ? `${errorMessage.slice(0, maxLen - 3)}...` : errorMessage;
	t.background(28, 10, 16);
	t.printAlign('center', 'middle');
	t.cellColor(46, 14, 24);
	t.charColor(255, 92, 122);
	t.print('[ ! CUSTOM ERROR SCREEN ! ]', 0, -3, { markup: false });
	t.print(errorTitle, 0, -1, { markup: false });
	t.cellColor(28, 10, 16);
	t.charColor(255, 195, 205);
	t.print(msg, 0, 1, { markup: false });
	t.print('HANDLED BY t.errors.draw()', 0, 4, { markup: false });
});

function nextMode() {
	modeIndex = (modeIndex + 1) % modes.length;
}
t.mouseClicked(nextMode);
t.keyPressed((data) => {
	if (data.key === ' ' || data.key === 'ArrowRight' || data.key === 'ArrowLeft') nextMode();
	else if (data.key.toLowerCase() === 'e') shouldThrow = true;
});

t.draw(() => {
	t.background(10, 18, 22);
	const top = -Math.floor(t.grid.rows / 2);
	const busTop = Math.max(top + 13, 0);
	const warnMode = modeIndex === 3;
	t.printAlign('left', 'middle');
	for (let bus = 0; bus < 4; bus++) {
		const y = busTop + bus * 2;
		const packetCol = (Math.floor(t.frameCount * 0.5) + bus * 6) % 24;
		t.cellColor(warnMode ? 48 : 16, warnMode ? 24 : 42, 26);
		t.charColor(warnMode ? 255 : 74, warnMode ? 175 : 222, warnMode ? 92 : 128);
		t.print(`${busNames[bus]} [${warnMode ? 'WRN' : 'OK'}]`, -18, y, { markup: false });
		for (let col = 0; col < 24; col++) {
			const isPacket = col === packetCol;
			t.cellColor(isPacket ? 24 : 12, isPacket ? 68 : 24, isPacket ? 42 : 28);
			t.charColor(isPacket ? 160 : 52, isPacket ? 255 : 135, isPacket ? 190 : 95);
			t.print(isPacket ? '*' : '-', -6 + col, y, { markup: false });
		}
	}
	if (shouldThrow) {
		shouldThrow = false;
		throw new Error('Diagnostic fault thrown via E key.');
	}
});

labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const rows = [
		{ text: 'TEXTMODIFIER.ERRORS', color: [120, 240, 180] },
		{ text: '------------------------------------', color: [70, 100, 140] },
		{ text: 'CONCEPT: CUSTOM ERROR RENDERER', color: [140, 210, 255] },
		{ text: 't.errors.draw overrides crash screen.', color: [140, 160, 190] },
		{ text: `PROBE: ${modes[modeIndex]}  STATUS: OK`, color: [140, 255, 200] },
		{ text: 'SPACE: PROBE | E: THROW ERROR', color: [255, 200, 80] },
	];
	const boxWidth = Math.max(...rows.map((row) => row.text.length)) + 2;
	t.clear();
	t.printAlign('left', 'top');
	t.char(' ');
	t.cellColor(6, 10, 22);
	t.push();
	t.translate(left + 2 + (boxWidth - 1) / 2, top + 2 + (rows.length + 1) / 2);
	t.rect(boxWidth, rows.length + 2);
	t.pop();
	let rowY = top + 3;
	for (const row of rows) {
		t.charColor(row.color[0], row.color[1], row.color[2]);
		t.print(row.text, left + 3, rowY++, { markup: false });
	}
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const nextSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(nextSize);
	for (const layer of t.layers.all) layer.fontSize(nextSize);
});
