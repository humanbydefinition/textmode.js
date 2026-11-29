/**
 * @title Textmodifier.createShader
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});
const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
const PATTERNS = ['VORTEX EMITTER', 'DIPOLE STREAM', 'CRYSTAL FIELD'];
let flowShader = null;
let rampColors = [];
let patternIndex = 0;
const vertexSource = `#version 300 es
in vec4 a_position;
in vec2 a_texCoord; out vec2 v_uv;
void main() {
	gl_Position = vec4(a_position.xy * 2.0, 0.0, 1.0);
	v_uv = a_texCoord;
}`;
const fragmentSource = `#version 300 es
precision highp float;
in vec2 v_uv;
uniform float u_time;
uniform float u_pattern;
uniform vec2 u_mouse;
uniform float u_aspect;
uniform vec3 u_ramp[6];
layout(location = 0) out vec4 o_character;
layout(location = 1) out vec4 o_primaryColor; layout(location = 2) out vec4 o_secondaryColor;
void main() {
	vec2 point = (v_uv - 0.5) * vec2(u_aspect, 1.0);
	vec2 mouse = (u_mouse - 0.5) * vec2(u_aspect, 1.0);
	float distance = length(point - mouse);
	float field = sin(distance * 18.0 - u_time * 3.0 + atan(point.y - mouse.y, point.x - mouse.x) * 4.0) * exp(-distance * 1.5) + sin(point.x * 10.0 + u_time) * 0.25;
	if (u_pattern > 0.5) field = sin((distance - length(point + mouse * 0.8)) * 14.0 - u_time * 2.5) * 0.5 + 0.3 / (distance + 0.2) * sin(distance * 20.0 - u_time * 4.0);
	if (u_pattern > 1.5) field = sin(point.x * 8.0 + sin(point.y * 8.0 + u_time * 1.5)) * cos(point.y * 8.0 - u_time) + max(0.0, 1.0 - distance * 2.5);
	float value = clamp(field * 0.5 + 0.5, 0.0, 0.999);
	vec3 glyph = u_ramp[int(value * 6.0)];
	vec3 color = mix(mix(vec3(0.824, 0.843, 0.882), vec3(0.941, 0.255, 0.333), smoothstep(0.3, 0.75, value)), vec3(1.0), smoothstep(0.8, 1.0, value));
	vec3 background = mix(vec3(0.039, 0.039, 0.055), vec3(0.18, 0.03, 0.05), value * 0.45);
	o_character = vec4(glyph.xy, 0.0, 0.0);
	o_primaryColor = vec4(color, 1.0);
	o_secondaryColor = vec4(background, 1.0);
}`;
t.setup(async () => {
	rampColors = [' ', '.', ':', '+', '*', '#'].map((character) => t.font.characterMap.get(character).color);
	flowShader = await t.createShader(vertexSource, fragmentSource);
});
function cyclePattern() {
	patternIndex = (patternIndex + 1) % PATTERNS.length;
}
t.mousePressed(cyclePattern);
t.keyPressed(cyclePattern);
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
t.draw(() => {
	if (!flowShader) return;
	const mouseX = Number.isFinite(t.mouse.x) ? t.mouse.x / t.grid.cols + 0.5 : 0.5 + Math.sin(t.secs * 0.7) * 0.35;
	const mouseY = Number.isFinite(t.mouse.y) ? 0.5 - t.mouse.y / t.grid.rows : 0.5 + Math.cos(t.secs * 0.9) * 0.35;
	t.shader(flowShader);
	t.setUniforms({
		u_time: t.frameCount * 0.02,
		u_pattern: patternIndex,
		u_ramp: rampColors,
		u_mouse: [mouseX, mouseY],
		u_aspect: t.grid.cols / t.grid.rows,
	});
	t.rect(t.grid.cols, t.grid.rows);
	t.resetShader();
});
labelLayer.draw(() => {
	drawLabel([
		['TEXTMODIFIER.CREATESHADER', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: RAW VERTEX + FRAGMENT', [140, 210, 255]],
		['Shader sets glyph and both colors.', [140, 160, 190]],
		[`PATTERN: ${PATTERNS[patternIndex]}`, [140, 255, 200]],
		['CLICK OR PRESS KEY TO CYCLE', [255, 200, 80]],
	]);
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
