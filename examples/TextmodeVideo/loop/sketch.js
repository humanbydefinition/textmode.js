/**
 * @title TextmodeVideo.loop
 */
const VIDEO_URL = 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4';
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});
const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });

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
let loopEnabled = true;
t.setup(async () => {
	video = await t.loadVideo(VIDEO_URL).catch(() => null);
	if (!video) return;
	video.characters(' .:-=+*#%@').volume(0).loop(loopEnabled);
	await video.play();
});

t.mouseClicked(async () => {
	if (!video) return;
	loopEnabled = !loopEnabled;
	video.loop(loopEnabled);
	// A finished one-shot clip restarts from the start when play() runs again.
	if (!video.isPlaying) await video.play().catch(() => {});
});

t.draw(() => {
	t.background(6, 10, 18);
	t.printAlign('center', 'middle');
	const deckHeight = Math.min(Math.max(6, t.grid.rows - 20), Math.round(((t.grid.cols - 16) * 9) / 16));
	const deckWidth = Math.round((deckHeight * 16) / 9);
	const progress = video && video.duration > 0 ? Math.min(1, video.currentTime / video.duration) : 0;
	const barY = 4 + Math.floor(deckHeight / 2) + 3;
	t.push();
	t.translate(0, 4);
	t.cellColor(loopEnabled ? 16 : 36, loopEnabled ? 42 : 24, loopEnabled ? 34 : 18);
	t.rect(deckWidth + 2, deckHeight + 2);
	if (video) t.image(video, deckWidth, deckHeight);
	t.pop();
	const barWidth = Math.max(8, deckWidth - 10);
	const filled = Math.round(progress * barWidth);
	const track = `${'='.repeat(filled)}${'-'.repeat(barWidth - filled)}`;
	t.charColor(loopEnabled ? 120 : 255, loopEnabled ? 245 : 200, loopEnabled ? 190 : 80);
	if (video) t.print(`[${track}] ${Math.round(progress * 100)}%`, -3, barY);
	// The bar returns to zero whenever the clip repeats.
	let message = loopEnabled ? 'AUTO-LOOP ON' : 'ONE-SHOT MODE';
	if (!video) message = 'LOADING DECK...';
	else if (video.videoElement.ended) message = 'ENDED - CLICK TO REPLAY';
	t.print(message, 0, barY + 2);
});
labelLayer.draw(() => {
	t.clear();
	const currentTime = video ? video.currentTime : 0;
	drawLabel([
		['TEXTMODEVIDEO.LOOP', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: REPEAT PLAYBACK', [140, 210, 255]],
		['video.loop(flag) repeats the clip.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`LOOP: ${loopEnabled ? 'ON ' : 'OFF'} | TIME: ${currentTime.toFixed(1)}s`, [140, 255, 200]],
		['CLICK: TOGGLE video.loop()', [255, 200, 80]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
