/**
 * @title TextmodeVideo.play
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
	// The deck stays cued until the viewer asks play() to start decoding.
	video = await t.loadVideo(VIDEO_URL).catch(() => null);
	if (!video) return;
	video.characters(' .:-=+*#%@').volume(0).loop(true);
});

t.mouseClicked(async () => {
	if (!video) return;
	video.time(0);
	await video.play().catch(() => {});
});
function drawReel(centerX, centerY, step, active) {
	const spinner = ['|', '/', '-', '\\'][Math.floor(step) % 4];
	const art = [' .oOo. ', `o  ${spinner}  o`, `o ${spinner}@${spinner} o`, `o  ${spinner}  o`, " 'oOo' "];
	t.charColor(active ? 120 : 255, active ? 255 : 195, active ? 160 : 90);
	art.forEach((row, index) => t.print(row, centerX, centerY - 2 + index));
}
t.draw(() => {
	t.background(12, 10, 6);
	t.printAlign('center', 'middle');
	const playing = video ? video.isPlaying : false;
	const frameHeight = Math.min(Math.max(6, t.grid.rows - 20), Math.round(((t.grid.cols - 22) * 9) / 16));
	const frameWidth = Math.round((frameHeight * 16) / 9);
	const spin = t.secs * (playing ? 4 : 0.8);
	t.push();
	t.translate(0, 3);
	t.cellColor(playing ? 22 : 34, playing ? 54 : 28, playing ? 34 : 18);
	t.rect(frameWidth + 2, frameHeight + 2);
	if (video) t.image(video, frameWidth, frameHeight);
	t.pop();
	drawReel(-Math.floor(frameWidth / 2) - 5, 3, spin, playing);
	drawReel(Math.floor(frameWidth / 2) + 5, 3, spin + 2, playing);
	let message = playing ? '|> TRANSPORT ENGAGED' : 'CUED - CLICK TO PLAY';
	if (!video) message = 'LOADING PROJECTOR...';
	t.charColor(playing ? 120 : 255, playing ? 255 : 200, playing ? 160 : 90);
	t.print(message, 0, 3 + Math.floor(frameHeight / 2) + 3);
});

labelLayer.draw(() => {
	t.clear();
	const playing = video ? video.isPlaying : false;
	const currentTime = video ? video.currentTime : 0;
	drawLabel([
		['TEXTMODEVIDEO.PLAY', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: START PLAYBACK', [140, 210, 255]],
		['await play() starts media decoding.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`TRANSPORT: ${playing ? 'PLAYING' : 'CUED   '} ${currentTime.toFixed(2)}s`, [140, 255, 200]],
		['CLICK: CUE 0 s, THEN play()', [255, 200, 80]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
