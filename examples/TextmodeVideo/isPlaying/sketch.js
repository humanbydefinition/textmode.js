/**
 * @title TextmodeVideo.isPlaying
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
	t.background(8, 6, 14);
	t.printAlign('center', 'middle');
	const { cols, rows } = t.grid;
	const playing = video ? video.isPlaying : false;
	const lensHeight = Math.max(8, Math.min(Math.round((cols - 16) * 0.5625), rows - 17));
	const lensWidth = Math.round(lensHeight / 0.5625);
	const bodyHeight = lensHeight + 4;
	const bodyY =
		-Math.floor(rows / 2) + 11 + Math.floor(bodyHeight / 2) + Math.max(0, Math.floor((rows - lensHeight - 17) / 2));
	// The lens is the live video; the body tint and lamp ring follow isPlaying.
	t.push();
	t.translate(0, bodyY);
	t.cellColor(playing ? 34 : 40, playing ? 92 : 38, playing ? 66 : 50);
	t.rect(lensWidth + 8, bodyHeight);
	if (video) t.image(video, lensWidth, lensHeight);
	t.pop();
	if (playing) {
		t.charColor(255, 214, 120);
		for (let lamp = 0; lamp < 12; lamp += 1) {
			const angle = (lamp / 12) * Math.PI * 2 + performance.now() / 900;
			const lampX = Math.round(Math.cos(angle) * (lensWidth / 2 + 3));
			t.print('*', lampX, bodyY + Math.round(Math.sin(angle) * (lensHeight / 2 + 1)));
		}
	}
	t.charColor(playing ? 140 : 190, playing ? 255 : 150, playing ? 190 : 90);
	t.print(playing ? '*  [<]  [||]  [>]  *' : 'o  [<]  [||]  [>]  o', 0, bodyY + Math.ceil(bodyHeight / 2) + 1);
});

labelLayer.draw(() => {
	t.clear();
	const playing = video ? video.isPlaying : false;
	drawLabel([
		['TEXTMODEVIDEO.ISPLAYING', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: PLAYING-STATE FLAG', [140, 210, 255]],
		['Getter flips as transport changes.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`isPlaying ${playing}`, [140, 255, 200]],
		['CLICK: TOGGLE PLAYBACK', [255, 200, 80]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
