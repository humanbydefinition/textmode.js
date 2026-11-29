/**
 * @title TextmodeVideo.time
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
let beforeTime = 0;
t.setup(async () => {
	video = await t.loadVideo(VIDEO_URL).catch(() => null);
	if (!video) return;
	video.characters(' .:-=+*#%@').volume(0);
	await video.play();
	video.pause();
	video.time(0);
});
t.mouseClicked(() => {
	if (!video || !(video.duration > 0)) return;
	beforeTime = video.currentTime;
	let target = Math.random() * video.duration;
	if (Math.abs(target - beforeTime) < 0.5) target = (target + 1.7) % video.duration;
	video.time(target);
});

t.draw(() => {
	t.background(10, 6, 22);
	const { cols, rows } = t.grid;
	const duration = video && video.duration > 0 ? video.duration : 1;
	const afterTime = video ? video.currentTime : 0;
	const videoHeight = Math.max(8, Math.min(Math.round((cols - 14) * 0.5625), rows - 15));
	const videoWidth = Math.round(videoHeight / 0.5625);
	const videoY = -Math.floor(rows / 2) + 11 + Math.floor(videoHeight / 2);
	t.push();
	t.translate(0, videoY);
	if (video) t.image(video, videoWidth, videoHeight);
	t.pop();
	// The lane records the last seek: B is the old playhead, A the new one.
	const railWidth = Math.min(cols - 8, 44);
	const railStart = -Math.floor(railWidth / 2);
	const railY = videoY + Math.floor(videoHeight / 2) + 3;
	t.printAlign('left', 'middle');
	t.charColor(60, 52, 82);
	t.print('-'.repeat(railWidth), railStart, railY);
	const beforeX = railStart + Math.round(Math.min(1, beforeTime / duration) * (railWidth - 1));
	const afterX = railStart + Math.round(Math.min(1, afterTime / duration) * (railWidth - 1));
	t.charColor(255, 120, 200);
	t.print('~'.repeat(Math.abs(afterX - beforeX) + 1), Math.min(beforeX, afterX), railY);
	t.charColor(180, 150, 255);
	t.print('B', beforeX, railY - 1);
	t.print('A', afterX, railY - 1);
});
labelLayer.draw(() => {
	t.clear();
	const afterTime = video ? video.currentTime : 0;
	drawLabel([
		['TEXTMODEVIDEO.TIME', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: SEEK TO A TIME (SETTER)', [140, 210, 255]],
		['time(seconds) jumps; video is paused.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`B ${beforeTime.toFixed(2)}s  A ${afterTime.toFixed(2)}s`, [140, 255, 200]],
		[`DELTA ${(afterTime - beforeTime).toFixed(2)}s`, [140, 255, 200]],
		['CLICK: SEEK TO RANDOM TIME', [255, 200, 80]],
	]);
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
