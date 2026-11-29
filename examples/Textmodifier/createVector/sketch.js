/**
 * @title Textmodifier.createVector
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });
const labelLayer = t.layers.add({ fontSize });

// createVector returns a mutable vector with chainable math methods.
const position = t.createVector(-18, -6);
const velocity = t.createVector(0.5, 0.12);
const target = t.createVector();
const trail = [];

function plot(point, glyph, r, g, b) {
	t.charColor(r, g, b);
	t.print(glyph, Math.round(point.x), Math.round(point.y));
}

function drawLabel(rows) {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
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

t.draw(() => {
	t.background(4, 7, 16);
	const time = t.frameCount * 0.045;
	const radiusX = Math.max(8, t.grid.cols / 4);
	const radiusY = Math.max(4, t.grid.rows / 4);
	target.set(Math.cos(time) * radiusX, Math.sin(time * 0.8) * radiusY);
	// Steer toward the target: copy it, set the speed, subtract, then limit.
	const toTarget = target.copy().sub(position);
	const speed = t.map(Math.min(toTarget.mag(), 20), 0, 20, 0.08, 0.74);
	const desired = toTarget.copy().setMag(speed);
	const steering = desired.sub(velocity).limit(0.045);
	velocity.add(steering).limit(0.82);
	position.add(velocity);
	trail.push(position.copy());
	if (trail.length > 28) trail.shift();

	// Older trail points fade out and use lighter glyphs.
	for (let i = 0; i < trail.length; i += 1) {
		const fade = i / trail.length;
		let glyph = '.';
		if (fade > 0.72) glyph = '*';
		else if (fade > 0.42) glyph = '+';
		plot(trail[i], glyph, 70 + fade * 120, 120 + fade * 120, 255);
	}
	// Short ray along the current velocity.
	const unitVelocity = velocity.copy().setMag(1);
	for (let step = 1; step <= 5; step += 1) {
		plot(position.copy().add(unitVelocity.copy().setMag(step)), '-', 120, 255, 180);
	}

	plot(target, 'x', 255, 120, 150);
	// Small crosshair marks the moving target.
	plot(target.copy().add(0, -1), '|', 255, 80, 120);
	plot(target.copy().add(-1, 0), '-', 255, 80, 120);
	plot(target.copy().add(1, 0), '-', 255, 80, 120);
	plot(position, '@', 110, 255, 170);
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODIFIER.CREATEVECTOR', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: SEEKING MOTION', [140, 210, 255]],
		['Target minus position is desired.', [140, 160, 190]],
		['setMag, sub and limit steer it.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`DIST: ${position.dist(target).toFixed(1)}  SPEED: ${velocity.mag().toFixed(2)}`, [140, 255, 200]],
		[`HEADING: ${((velocity.heading() + 360) % 360).toFixed(0)} DEG`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
	trail.length = 0;
});
