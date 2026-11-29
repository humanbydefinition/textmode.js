/**
 * @title TextmodeVideo.speed
 */
const VIDEO_URL = 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4';
const PRESETS = [0.5, 1, 1.5, 2];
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
let rate = 1;
let presetIndex = 1;
t.setup(async () => {
	video = await t.loadVideo(VIDEO_URL).catch(() => null);
	if (!video) return;
	video.characters(' .:-=+*#%@').volume(0).loop(true).speed(rate);
	await video.play();
});

t.mouseMoved(() => {
	if (!Number.isFinite(t.mouse.x)) return;
	const fraction = Math.max(0, Math.min(1, (t.mouse.x + t.grid.cols / 2) / t.grid.cols));
	rate = 0.25 + fraction * 2.25;
	if (video) video.speed(rate);
});
t.mouseClicked(() => {
	presetIndex = (presetIndex + 1) % PRESETS.length;
	rate = PRESETS[presetIndex];
	if (video) video.speed(rate);
});
t.draw(() => {
	t.background(6, 14, 12);
	t.printAlign('center', 'middle');
	const frameHeight = Math.min(Math.max(6, t.grid.rows - 20), Math.round(((t.grid.cols - 8) * 9) / 16));
	const frameWidth = Math.round((frameHeight * 16) / 9);
	let hot = [130, 255, 190];
	if (rate > 1.35) hot = [255, 145, 80];
	else if (rate < 0.8) hot = [100, 200, 255];
	t.push();
	t.translate(0, 3);
	t.cellColor(16, 34, 28);
	t.rect(frameWidth + 2, frameHeight + 2);
	if (video) t.image(video, frameWidth, frameHeight);
	t.pop();
	const lit = Math.round(Math.min(1, rate / 2.5) * 12);
	t.charColor(...hot);
	t.print(`${'#'.repeat(lit)}${'.'.repeat(12 - lit)} ${rate.toFixed(2)}x`, 0, 3 + Math.floor(frameHeight / 2) + 3);
});

labelLayer.draw(() => {
	t.clear();
	const currentTime = video ? video.currentTime : 0;
	drawLabel([
		['TEXTMODEVIDEO.SPEED', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: PLAYBACK RATE', [140, 210, 255]],
		['video.speed(rate) sets the rate.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`SPEED: ${rate.toFixed(2)}x | TIME: ${currentTime.toFixed(1)}s`, [140, 255, 200]],
		['MOVE X: SET RATE  CLICK: PRESET', [255, 200, 80]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
