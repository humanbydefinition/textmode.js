/**
 * @title TextmodeVideo.volume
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
let level = 0.6;
t.setup(async () => {
	video = await t.loadVideo(VIDEO_URL).catch(() => null);
	if (!video) return;
	video.characters(' .:-=+*#%@').loop(true).volume(level);
	await video.play();
});
t.mouseMoved(() => {
	if (!Number.isFinite(t.mouse.y)) return;
	const fraction = Math.max(0, Math.min(1, (t.grid.rows / 2 - t.mouse.y) / t.grid.rows));
	level = fraction;
	if (video) video.volume(level);
});
t.mouseClicked(() => {
	if (!video) return;
	video.videoElement.muted = !video.videoElement.muted;
});
t.draw(() => {
	t.background(7, 10, 20);
	t.printAlign('center', 'middle');
	const muted = !video || video.videoElement.muted;
	const frameHeight = Math.min(Math.max(6, t.grid.rows - 20), Math.round(((t.grid.cols - 8) * 9) / 16));
	const frameWidth = Math.round((frameHeight * 16) / 9);
	const meterY = 3 + Math.floor(frameHeight / 2) + 3;
	const barLength = Math.min(14, frameWidth);
	const leftLit = Math.round(level * barLength * (0.7 + 0.3 * Math.sin(t.secs * 6)));
	const rightLit = Math.round(level * barLength * (0.7 + 0.3 * Math.cos(t.secs * 5.4)));
	t.push();
	t.translate(0, 3);
	t.cellColor(18, 26, 46);
	t.rect(frameWidth + 2, frameHeight + 2);
	if (video) t.image(video, frameWidth, frameHeight);
	t.pop();
	t.charColor(...(muted ? [90, 110, 150] : [110, 235, 175]));
	t.print(`L ${'#'.repeat(leftLit)}${'.'.repeat(barLength - leftLit)}`, 0, meterY);
	t.print(`R ${'#'.repeat(rightLit)}${'.'.repeat(barLength - rightLit)}`, 0, meterY + 1);
	t.print(`LEVEL ${Math.round(level * 100)}%  ${muted ? 'MUTED' : 'LIVE'}`, 0, meterY + 3);
});

labelLayer.draw(() => {
	t.clear();
	const muted = !video || video.videoElement.muted;
	drawLabel([
		['TEXTMODEVIDEO.VOLUME', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: OUTPUT GAIN AND MUTE', [140, 210, 255]],
		['volume(level) sets the gain 0..1.', [140, 160, 190]],
		['The clip starts muted; click unmutes.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`LEVEL: ${Math.round(level * 100)}%  ${muted ? 'MUTED' : 'LIVE'}`, [140, 255, 200]],
		['MOVE Y: SET GAIN  CLICK: MUTE', [255, 200, 80]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
