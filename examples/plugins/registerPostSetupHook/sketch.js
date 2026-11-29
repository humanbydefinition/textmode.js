/**
 * @title plugins.TextmodePluginContext.on (postSetup)
 */
const fontSize = () => (window.innerWidth < 700 ? 8 : 16);
const starBands = [
	{ limit: 0.25, color: [255, 235, 190], glyph: 'o' },
	{ limit: 0.6, color: [255, 150, 140], glyph: '*' },
	{ limit: 0.85, color: [130, 215, 255], glyph: ':' },
	{ limit: 1.0, color: [130, 215, 255], glyph: '.' },
];
const bandFor = (radius) => starBands.find((band) => radius < band.limit) ?? starBands[starBands.length - 1];

let t;
let seedRuns = 0;
let stars = [];

const nebulaPlugin = {
	name: 'nebula-seed',
	install(_textmodifier, context) {
		context.on('postSetup', () => {
			seedRuns += 1;
			// Golden-angle seeding: one static list, reused by every frame.
			stars = Array.from({ length: 420 }, (_, index) => {
				const radius = Math.sqrt((index + 1) / 420);
				const band = bandFor(radius);
				return { angle: index * 2.39996, radius, color: band.color, glyph: band.glyph };
			});
		});
	},
};
t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: fontSize(),
	plugins: [nebulaPlugin],
});
const labelLayer = t.layers.add({ fontSize: fontSize() });

function drawLabel(rows) {
	const [left, top] = [-Math.floor((labelLayer.grid.cols - 1) / 2), -Math.floor(labelLayer.grid.rows / 2)];
	const width = Math.max(...rows.map(([text]) => [...text].length)) + 2;
	t.clear();
	t.printAlign('left', 'top');
	t.push();
	t.translate(left + 2 + (width - 1) / 2, top + 2 + (rows.length + 1) / 2);
	t.cellColor(6, 10, 22);
	t.rect(width, rows.length + 2);
	t.resetMatrix();
	rows.forEach(([text, color], rowIndex) => {
		t.charColor(color[0], color[1], color[2]);
		t.print(text, left + 3, top + 3 + rowIndex);
	});
	t.pop();
}

t.draw(() => {
	t.background(5, 6, 20);
	const halfWidth = Math.floor(t.grid.cols / 2);
	const halfHeight = Math.floor(t.grid.rows / 2);
	const spin = t.secs * 0.18;
	// The seed list expands into place over the first 90 frames.
	const grow = Math.min(1, t.frameCount / 90);

	t.charColor(255, 236, 200);
	t.cellColor(64, 44, 44);
	t.print('@', 0, 0);
	t.cellColor(5, 6, 20);
	for (const star of stars) {
		const x = Math.round(Math.cos(star.angle + spin) * star.radius * grow * halfWidth * 0.95);
		const y = Math.round(Math.sin(star.angle + spin) * star.radius * grow * halfHeight * 0.95);
		t.charColor(star.color[0], star.color[1], star.color[2]);
		t.print(star.glyph, x, y);
	}
});

labelLayer.draw(() => {
	drawLabel([
		['PLUGINCONTEXT.ON (POSTSETUP)', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['ONE-TIME SEED AFTER setup()', [140, 210, 255]],
		['Hook seeds once; frames only animate.', [140, 160, 190]],
		[`SEED RUNS: ${seedRuns}   STARS: ${stars.length}`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	t.fontSize(fontSize());
	for (const layer of t.layers.all) layer.fontSize(fontSize());
});
