/**
 * @title TextmodeVideo.stop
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
let stoppedFromTime = 0;

t.setup(async () => {
	video = await t.loadVideo(VIDEO_URL).catch(() => null);
	if (!video) return;
	video.characters(' .:-=+*#%@').volume(0).loop(true);
	await video.play();
});
t.mouseClicked(() => {
	if (!video) return;
	if (!video.isPlaying) {
		video.play().catch(() => {});
		return;
	}
	// Remember the playhead so the rail can show where stop() came from.
	stoppedFromTime = video.currentTime;
	video.stop();
});
t.draw(() => {
	t.background(16, 7, 10);
	t.printAlign('center', 'middle');
	const { cols, rows } = t.grid;
	const playing = video ? video.isPlaying : false;
	const progress = video && video.duration > 0 ? Math.min(1, video.currentTime / video.duration) : 0;
	const frameHeight = Math.min(Math.max(6, rows - 20), Math.round(((cols - 12) * 9) / 16));
	const frameWidth = Math.round((frameHeight * 16) / 9);
	t.push();
	t.translate(0, 3);
	if (video) t.image(video, frameWidth, frameHeight);
	t.pop();
	const railWidth = Math.min(cols - 8, frameWidth + 8);
	const railStart = -Math.floor(railWidth / 2);
	const railY = 3 + Math.floor(frameHeight / 2) + 3;
	t.charColor(75, 42, 48);
	t.print('-'.repeat(railWidth), 0, railY);
	t.charColor(playing ? 120 : 255, playing ? 210 : 95, playing ? 255 : 85);
	t.print(playing ? '@' : '|', railStart + Math.round(progress * (railWidth - 1)), railY);
	t.print(playing ? 'PLAYING' : `STOPPED FROM ${stoppedFromTime.toFixed(1)}s`, 0, railY + 2);
});

labelLayer.draw(() => {
	t.clear();
	const playing = video ? video.isPlaying : false;
	const currentTime = video ? video.currentTime : 0;
	drawLabel([
		['TEXTMODEVIDEO.STOP', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: HALT AND RESET THE TIME', [140, 210, 255]],
		['stop() pauses and seeks to 0 s.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`STATE: ${playing ? 'PLAYING' : 'STOPPED'}  TIME: ${currentTime.toFixed(2)}s`, [140, 255, 200]],
		[`CLICK: ${playing ? 'stop()' : 'play()'}`, [255, 200, 80]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
