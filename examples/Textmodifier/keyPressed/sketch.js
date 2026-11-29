/**
 * @title Textmodifier.keyPressed
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});
const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
const trackNames = ['KICK ', 'SNARE', 'HAT  ', 'SYNTH'];
const railText = '+---+---+---+---+---+---+---';
const packets = [{ track: 0, offset: 3 }];
let pressCount = 0;
let lastKey = 'NONE';

function triggerPulse(trackIndex, rawKey) {
	pressCount += 1;
	lastKey = (rawKey.trim() || 'SPACE').toUpperCase().slice(0, 10);
	// One pulse packet per down-stroke; holding a key does not retrigger.
	packets.push({ track: trackIndex, offset: 0 });
	if (packets.length > 24) packets.shift();
}
t.keyPressed((data) => triggerPulse((data.key.charCodeAt(0) + data.key.length) % 4, data.key));
t.mouseClicked(() => triggerPulse(pressCount % 4, trackNames[pressCount % 4]));

t.draw(() => {
	t.background(10, 20, 16);
	const laneTop = Math.max(13 - Math.floor(t.grid.rows / 2), 0);
	const sweep = Math.floor(t.frameCount * 0.45) % railText.length;
	t.printAlign('left', 'middle');
	for (let track = 0; track < 4; track++) {
		const y = laneTop + track * 3;
		const active = packets.some((pkt) => pkt.track === track && pkt.offset < 4);
		t.cellColor(active ? 26 : 16, active ? 78 : 38, active ? 52 : 28);
		t.charColor(active ? 255 : 140, active ? 225 : 230, active ? 115 : 175);
		t.print(`${trackNames[track]}|`, -18, y, { markup: false });
		t.cellColor(12, 26, 20);
		t.charColor(48, 115, 82);
		t.print(railText, -12, y, { markup: false });
		t.cellColor(22, 60, 42);
		t.charColor(145, 255, 185);
		t.print('|', -12 + sweep, y, { markup: false });
	}
	for (const pkt of packets) {
		pkt.offset += 0.55;
		for (let trail = 0; trail < 3; trail++) {
			const step = Math.floor(pkt.offset) - trail;
			if (step < 0 || step >= railText.length) continue;
			t.cellColor(trail === 0 ? 78 : 22, trail === 0 ? 54 : 68, trail === 0 ? 18 : 42);
			t.charColor(trail === 0 ? 255 : 115, trail === 0 ? 215 : 245, trail === 0 ? 95 : 165);
			t.print('*=.'[trail], -12 + step, laneTop + pkt.track * 3, { markup: false });
		}
	}
	if (packets[0] && packets[0].offset - 2 >= railText.length) packets.shift();
});

labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const rows = [
		{ text: 'TEXTMODIFIER.KEYPRESSED', color: [120, 240, 180] },
		{ text: '------------------------------------', color: [70, 100, 140] },
		{ text: 'CONCEPT: 4-TRACK DRUM SEQUENCER', color: [140, 210, 255] },
		{ text: 'Fires once per key down-stroke.', color: [140, 160, 190] },
		{ text: `PRESSES: ${Math.min(pressCount, 9999)}  LAST: ${lastKey}`, color: [140, 255, 200] },
		{ text: 'PRESS ANY KEY OR CLICK TO TRIGGER', color: [255, 200, 80] },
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
	const size = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
