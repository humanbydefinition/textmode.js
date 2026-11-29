/**
 * @title Textmodifier.setUniform
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});
const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
const sonarShaderSource = `#version 300 es
precision highp float;
in vec2 v_uv;
uniform float u_time;
uniform vec2 u_focus;
layout(location = 0) out vec4 o_character;
layout(location = 1) out vec4 o_primaryColor;
layout(location = 2) out vec4 o_secondaryColor;
void main() {
	// Rings spread from u_focus and a beacon glows at its center.
	float focusDistance = length(v_uv - u_focus);
	float centerDistance = length(v_uv - vec2(0.5));
	float rings = 0.5 + 0.5 * sin(focusDistance * 32.0 - u_time * 3.4);
	float pulse = 0.5 + 0.5 * cos(centerDistance * 20.0 + u_time * 2.1);
	float beacon = exp(-focusDistance * 9.0);
	float energy = clamp((rings * 0.65 + pulse * 0.35) * smoothstep(0.52, 0.44, centerDistance) + beacon * 0.85, 0.0, 0.99);
	int glyph = energy > 0.8 ? 37 : energy > 0.66 ? 35 : energy > 0.52 ? 64 : energy > 0.38 ? 42 : energy > 0.24 ? 61 : energy > 0.1 ? 46 : 32;
	vec3 color = mix(vec3(0.14, 0.58, 0.96), vec3(1.0, 0.72, 0.25), clamp(beacon + 0.35 * rings, 0.0, 1.0));
	o_character = vec4(float(glyph % 256) / 255.0, float(glyph / 256) / 255.0, 0.0, 0.0);
	o_primaryColor = vec4(color * (0.25 + 0.85 * energy), 1.0);
	o_secondaryColor = vec4(0.02, 0.04, 0.10, 1.0);
}`;
let sonarShader = null;
t.setup(async () => {
	sonarShader = await t.createMaterialShader(sonarShaderSource);
});
// The portal is a fixed rectangle below the label panel.
const portalGeometry = () => ({
	width: Math.max(20, Math.min(34, t.grid.cols - 8)),
	height: Math.max(12, Math.min(16, t.grid.rows - 15)),
	centerY: Math.floor(t.grid.rows * 0.14),
});

// Convert the pointer to texture coordinates inside the portal.
function focusPoint(width, height, centerY) {
	if (!Number.isFinite(t.mouse.x) || !Number.isFinite(t.mouse.y)) {
		return [0.5 + 0.24 * Math.cos(t.secs * 0.9), 0.5 + 0.22 * Math.sin(t.secs * 1.2)];
	}
	const focusX = Math.min(0.88, Math.max(0.12, (t.mouse.x + width / 2) / width));
	const focusY = Math.min(0.88, Math.max(0.12, (t.mouse.y - centerY + height / 2) / height));
	return [focusX, focusY];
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
	t.background(6, 8, 20);
	if (!sonarShader) return;
	const { width, height, centerY } = portalGeometry();
	const [focusX, focusY] = focusPoint(width, height, centerY);
	t.shader(sonarShader);
	t.setUniform('u_time', t.secs);
	t.setUniform('u_focus', [focusX, focusY]);
	t.translate(0, centerY);
	t.rect(width, height);
	t.resetShader();
});
labelLayer.draw(() => {
	const { width, height, centerY } = portalGeometry();
	const [focusX, focusY] = focusPoint(width, height, centerY);
	drawLabel([
		['TEXTMODIFIER.SETUNIFORM', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: ONE VALUE PER CALL', [140, 210, 255]],
		['u_time and u_focus steer the rings.', [140, 160, 190]],
		[`U_FOCUS: (${focusX.toFixed(2)}, ${focusY.toFixed(2)})`, [140, 255, 200]],
		['MOVE POINTER TO STEER FOCUS', [255, 200, 80]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
