/**
 * @title TextmodeVideo.pause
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

t.setup(async () => {
	video = await t.loadVideo(VIDEO_URL).catch(() => null);
	if (!video) return;
	video.characters(' .:-=+*#%@').volume(0).loop(true);
	await video.play();
});

t.mouseClicked(async () => {
	if (!video) return;
	if (video.isPlaying) video.pause();
	else await video.play().catch(() => {});
});

t.draw(() => {
	t.background(16, 8, 14);
	t.printAlign('center', 'middle');
	const { cols, rows } = t.grid;
	const playing = video ? video.isPlaying : false;
	const currentTime = video ? video.currentTime : 0;
	const frameHeight = Math.min(Math.max(6, rows - 20), Math.round(((cols - 8) * 9) / 16));
	const frameWidth = Math.round((frameHeight * 16) / 9);
	const frameTop = 3 - Math.floor(frameHeight / 2);
	t.push();
	t.translate(0, 3);
	t.cellColor(playing ? 22 : 46, playing ? 44 : 18, playing ? 30 : 24);
	t.rect(frameWidth + 2, frameHeight + 2);
	if (video) t.image(video, frameWidth, frameHeight);
	t.pop();
	t.charColor(playing ? 110 : 255, playing ? 240 : 120, playing ? 180 : 125);
	let state = playing ? 'LIVE' : 'FROZEN';
	if (!video) state = 'LOADING';
	t.print(`${state} ${currentTime.toFixed(2)}s`, 0, frameTop - 2);
	// The film ticks crawl with the playhead, so they stop when pause() holds it.
	const shift = Math.floor(currentTime * 12) % 4;
	const ticks = Array.from({ length: frameWidth + 4 }, (_, index) => ((index + shift) % 4 === 0 ? '|' : '-'));
	t.charColor(140, 110, 130);
	t.print(ticks.join(''), 0, frameTop + frameHeight + 2);
});
labelLayer.draw(() => {
	t.clear();
	const playing = video ? video.isPlaying : false;
	const currentTime = video ? video.currentTime : 0;
	drawLabel([
		['TEXTMODEVIDEO.PAUSE', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: FREEZE THE CURRENT FRAME', [140, 210, 255]],
		['pause() holds the frame in place.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`STATE: ${playing ? 'PLAYING' : 'PAUSED '} @ ${currentTime.toFixed(2)}s`, [140, 255, 200]],
		[`CLICK: ${playing ? 'pause()' : 'play()'}`, [255, 200, 80]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
