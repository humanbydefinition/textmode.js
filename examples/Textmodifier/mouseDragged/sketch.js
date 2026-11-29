/**
 * @title Textmodifier.mouseDragged
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
const particles = [];
let dragCount = 0;

// Each threshold passed moves the glyph one step along the ramp.
const FIELD_GLYPHS = ['-', '\\', '|', '/'];
const FIELD_THRESHOLDS = [-0.8, 0.2, 1.0];
// A streak fades through three shades, brightest first.
const STREAK_STYLES = [
	{ glyph: '░', charColor: [57, 90, 20], cellColor: [0, 0, 0] },
	{ glyph: '▓', charColor: [57, 255, 20], cellColor: [10, 40, 25] },
	{ glyph: '█', charColor: [163, 255, 206], cellColor: [20, 80, 50] },
];

function drawLabel(rows) {
	const [left, top] = [-Math.floor((labelLayer.grid.cols - 1) / 2), -Math.floor(labelLayer.grid.rows / 2)];
	const width = Math.max(...rows.map(([text]) => [...text].length)) + 2;
	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	t.push();
	t.translate(left + 2 + (width - 1) / 2, top + 2 + (rows.length + 1) / 2);
	t.rect(width, rows.length + 2);
	t.pop();
	rows.forEach(([text, color], rowIndex) => {
		t.charColor(color[0], color[1], color[2]);
		t.print(text, left + 3, top + 3 + rowIndex);
	});
}

// mouseDragged fires continuously while the button is held and moved.
t.mouseDragged(() => {
	if (t.mouse.x === Number.NEGATIVE_INFINITY) return;
	dragCount += 1;
	const velocityX = (t.mouse.x - t.pmouse.x) * 0.3;
	const velocityY = (t.mouse.y - t.pmouse.y) * 0.3;
	particles.unshift({ x: t.mouse.x, y: t.mouse.y, velocityX, velocityY, life: 1 });
	if (particles.length > 80) particles.length = 80;
});

t.draw(() => {
	t.background(8, 12, 20);
	const halfWidth = Math.floor(t.grid.cols / 2);
	const halfHeight = Math.floor(t.grid.rows / 2);
	const time = t.frameCount * 0.02;

	t.charColor(14, 56, 43);
	t.cellColor(0, 0, 0);
	for (let y = -halfHeight; y <= halfHeight; y += 3) {
		for (let x = -halfWidth; x <= halfWidth; x += 3) {
			const wave = Math.sin(x * 0.08 + time) + Math.cos(y * 0.08 - time * 0.8);
			const level = FIELD_THRESHOLDS.filter((limit) => wave > limit).length;
			t.print(FIELD_GLYPHS[level], x, y);
		}
	}

	// Every drag event adds a streak that fades from █ down to ░.
	for (const particle of particles) {
		particle.x += particle.velocityX;
		particle.y += particle.velocityY;
		particle.velocityX *= 0.94;
		particle.velocityY *= 0.94;
		particle.life -= 0.02;
		if (particle.life <= 0) continue;
		const tier = Math.min(2, Math.floor(particle.life * 3));
		const style = STREAK_STYLES[tier];
		t.charColor(...style.charColor);
		t.cellColor(...style.cellColor);
		t.print(style.glyph, Math.round(particle.x), Math.round(particle.y));
	}
	for (let i = particles.length - 1; i >= 0; i--) if (particles[i].life <= 0) particles.splice(i, 1);
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODIFIER.MOUSEDRAGGED', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: CONTINUOUS DRAG EVENT', [140, 210, 255]],
		['Fires while the button moves.', [140, 160, 190]],
		[`EVENTS: ${dragCount % 1000} | STREAKS: ${particles.length}`, [140, 255, 200]],
		['HOLD AND DRAG TO STREAM STREAKS', [255, 200, 80]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
