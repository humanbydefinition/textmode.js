/**
 * @title TextmodeVideo.currentTime
 */
const VIDEO_URL = 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4';
const initialFontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: initialFontSize });
const labelLayer = t.layers.add({ fontSize: initialFontSize });

function drawLabel(rows) {
	const { cols, rows: totalRows } = labelLayer.grid;
	const left = -Math.floor((cols - 1) / 2);
	const top = -Math.floor(totalRows / 2);
	const width = Math.max(...rows.map(([text]) => [...text].length)) + 2;
	t.push();
	t.translate(left + 2 + (width - 1) / 2, top + 2 + (rows.length + 1) / 2);
	t.cellColor(6, 10, 22);
	t.rect(width, rows.length + 2);
	t.resetMatrix();
	t.printAlign('left', 'top');
	rows.forEach(([text, color], rowIndex) => {
		t.charColor(color[0], color[1], color[2]);
		t.print(text, left + 3, top + 3 + rowIndex);
	});
	t.pop();
}

let video = null;
let slowMotion = false;
t.setup(async () => {
	video = await t.loadVideo(VIDEO_URL).catch(() => null);
	if (!video) return;
	video.characters(' .:-=+*#%@').volume(0).loop(true);
	await video.play();
});

t.mouseClicked(() => {
	if (!video) return;
	slowMotion = !slowMotion;
	video.speed(slowMotion ? 0.4 : 1);
});
t.draw(() => {
	t.background(6, 9, 16);
	t.printAlign('center', 'middle');
	const { cols, rows } = t.grid;
	const elapsed = video ? video.currentTime : 0;
	const stripWidth = Math.min(Math.round(cols * 0.7), cols - 6);
	const frameHeight = Math.max(7, Math.min(rows - 20, Math.round(((stripWidth - 4) * 9) / 32)));
	const stripTop = -Math.floor(rows / 2) + 12 + Math.max(0, Math.floor((rows - 17 - frameHeight) / 2));
	const centerY = stripTop + 1 + Math.floor(frameHeight / 2);
	t.push();
	t.translate(0, centerY);
	if (video) t.image(video, stripWidth - 4, frameHeight);
	t.pop();
	// Sprocket holes drift with the playhead, so the strip reads as moving film.
	const shift = Math.floor(elapsed * 12) % 4;
	const holes = Array.from({ length: stripWidth }, (_, column) => ((column + shift) % 4 === 0 ? '#' : '-')).join('');
	const bottomEdge = centerY + Math.ceil(frameHeight / 2);
	t.charColor(95, 115, 155);
	t.print(holes, 0, centerY - Math.floor(frameHeight / 2) - 1);
	t.print(holes, 0, bottomEdge);
	// The timecode scale scrolls under the fixed head; one second is ten ticks.
	const tickShift = Math.round(elapsed * 10);
	const rulerTicks = '|....:....'.repeat(Math.ceil(stripWidth / 10) + 1);
	const phase = (((tickShift - Math.floor(stripWidth / 2)) % 10) + 10) % 10;
	const ruler = rulerTicks.slice(phase, phase + stripWidth);
	t.charColor(140, 210, 255);
	t.print('v   HEAD   v', 0, bottomEdge + 2);
	t.print(ruler, 0, bottomEdge + 3);
});

labelLayer.draw(() => {
	t.clear();
	const elapsed = video ? video.currentTime : 0;
	drawLabel([
		['TEXTMODEVIDEO.CURRENTTIME', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: LIVE PLAYHEAD TIMECODE', [140, 210, 255]],
		['currentTime reports elapsed seconds.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`TIME: ${video ? `${elapsed.toFixed(2)}s` : '--'}`, [140, 255, 200]],
		[`CLICK: SWITCH TO ${slowMotion ? '1.0x' : '0.4x'} PACE`, [255, 200, 80]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
