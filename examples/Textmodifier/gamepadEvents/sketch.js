/**
 * @title Textmodifier.gamepadEvents
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });
const labelLayer = t.layers.add({ fontSize });
const samples = new Array(40).fill(0);
const badges = [];
let latestEvent = 'none yet';
let eventCount = 0;
let spike = 0;

// Levels -2..2 map onto the five waveform glyphs.
const glyphs = 'v_.-^';

function recordEvent(text, level) {
	latestEvent = text.slice(0, 26);
	eventCount += 1;
	spike = level;
	badges.unshift(text.slice(0, 9));
	if (badges.length > 3) badges.length = 3;
}
function buttonLabel(data) {
	return data.standardButtonName || `button ${data.buttonIndex}`;
}
// Every event name runs through the same bus that t.on() exposes.
t.on('gamepadConnected', (data) => recordEvent(`CONNECT #${data.gamepad.index}`, 2));
t.on('gamepadDisconnected', (data) => recordEvent(`DISCONNECT #${data.gamepad.index}`, -2));
t.on('gamepadButtonPressed', (data) => recordEvent(`DOWN ${buttonLabel(data)}`, 2));
t.on('gamepadButtonReleased', (data) => recordEvent(`UP ${buttonLabel(data)}`, -1));
t.on('gamepadAxisChanged', (data) =>
	recordEvent(`AXIS ${data.axisIndex} ${data.value.toFixed(1)}`, Math.round(data.value * 2))
);

t.draw(() => {
	t.background(6, 12, 16);
	const { cols, rows } = t.grid;
	const yMax = Math.floor(rows / 2) - 4;
	const span = Math.min(34, cols - 8);
	t.printAlign('center', 'middle');

	// Scroll one sample every other frame; a fresh event becomes its level.
	if (t.frameCount % 2 === 0) {
		samples.shift();
		const wave = Math.sin(t.secs * 3.7) * 1.1 + Math.cos(t.secs * 1.9) * 0.8;
		samples.push(spike !== 0 ? spike : Math.max(-2, Math.min(2, Math.round(wave))));
		spike = 0;
	}
	t.charColor(35, 65, 80);
	t.print('-'.repeat(span), 0, 4);

	const head = t.frameCount % span;
	for (let index = 0; index < span; index += 1) {
		const level = samples[samples.length - span + index];
		const hot = Math.abs(level) >= 2;
		const glow = Math.abs(index - head) <= 2;
		t.charColor(hot || glow ? 255 : 70, hot || glow ? 255 : 210, hot ? 85 : glow ? 235 : 195);
		t.print(glyphs[level + 2], index - Math.floor(span / 2), Math.min(yMax - 3, 4 - level));
	}
	t.charColor(160, 255, 220);
	t.print('|', head - Math.floor(span / 2), 4);

	for (let index = 0; index < 3; index += 1) {
		const badge = badges[index];
		const idle = Math.floor(t.secs * 2 + index) % 2 === 0 ? '[ * IDLE ]' : '[ . IDLE ]';
		t.charColor(badge ? 140 : 65, badge ? 245 : 100, badge ? 200 : 120);
		t.print(badge ? `[${badge}]` : idle, (index - 1) * 14, Math.min(yMax, 8));
	}
});
labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const rows = [
		['TEXTMODIFIER.GAMEPADEVENTS', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: GAMEPAD EVENT BUS', [140, 210, 255]],
		['t.on() listens to five gamepad events.', [140, 160, 190]],
		[`LATEST: ${latestEvent}`, [140, 255, 200]],
		[`EVENTS: ${eventCount} PADS: ${t.gamepads.length}`, [140, 255, 200]],
		['Connect a pad or press a button.', [255, 200, 80]],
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
	const nextSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(nextSize);
	for (const layer of t.layers.all) layer.fontSize(nextSize);
});
