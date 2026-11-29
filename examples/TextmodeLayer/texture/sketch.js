/**
 * @title TextmodeLayer.texture
 */
const getFontSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: getFontSize() });
const portalLayer = t.layers.add({ fontSize: getFontSize() });
portalLayer.opacity(0);
const labelLayer = t.layers.add({ fontSize: getFontSize() });
let lensShader = null;
let glyphRamp = [];
let zoomed = false;

const LENS_SHADER = `#version 300 es
precision highp float;
in vec2 v_uv;
uniform sampler2D u_portalTex;
uniform vec3 u_ramp[8];
uniform float u_scale, u_twist;
layout(location = 0) out vec4 o_character;
layout(location = 1) out vec4 o_primaryColor;
layout(location = 2) out vec4 o_secondaryColor;
void main() {
	vec2 d = (v_uv - 0.5) * 2.0;
	float r = length(d);
	if (r > 1.0) discard;
	float angle = atan(d.y, d.x) + u_twist * (1.0 - r);
	vec4 tex = texture(u_portalTex, vec2(0.5 + cos(angle) * r * u_scale, 0.5 - sin(angle) * r * u_scale));
	float bezel = step(0.88, r);
	float glass = clamp(max(tex.r, max(tex.g, tex.b)) * 1.25, 0.0, 1.0);
	o_character = vec4(u_ramp[clamp(int(mix(glass, 0.6 + 0.3 * sin(angle * 8.0), bezel) * 7.9), 0, 7)], 0.0);
	o_primaryColor = vec4(mix(tex.rgb * 1.2, vec3(0.92, 0.71, 0.37), bezel), 1.0);
	o_secondaryColor = vec4(mix(tex.rgb * 0.42 + vec3(0.02, 0.08, 0.10), vec3(0.18, 0.12, 0.04), bezel), 1.0);
}`;
t.setup(async () => {
	glyphRamp = [...' .:-=+*#'].map((ch) => t.font.characterMap.get(ch).color);
	lensShader = await t.createMaterialShader(LENS_SHADER);
});
t.mouseClicked(() => (zoomed = !zoomed));
t.keyPressed((event) => event.key === ' ' && (zoomed = !zoomed));
portalLayer.draw(() => {
	t.background(6, 20, 24);
	const span = Math.min(portalLayer.grid.cols, portalLayer.grid.rows);
	t.char('#');
	t.charColor(150, 255, 225);
	t.cellColor(32, 138, 132);
	t.ellipse(span * 0.9, span * 0.9);
	t.rotateZ(t.secs * 38);
	t.char('+');
	t.charColor(255, 235, 135);
	t.cellColor(190, 122, 26);
	t.rect(span * 0.86, Math.max(4, span * 0.24));
	t.rect(Math.max(4, span * 0.24), span * 0.86);
});
t.draw(() => {
	t.background(6, 20, 24);
	if (!lensShader || !portalLayer.texture) return;
	const { cols, rows } = t.grid;
	const safeTop = -Math.floor(rows / 2) + 11;
	const availH = Math.max(12, Math.floor(rows / 2) - safeTop);
	const lensSize = Math.min(availH - 1, Math.floor((cols - 5) / 2));
	t.shader(lensShader);
	t.setUniforms({ u_portalTex: portalLayer.texture, u_ramp: glyphRamp, u_scale: zoomed ? 0.25 : 0.45 });
	for (const side of [-1, 1]) {
		t.setUniform('u_twist', side * 0.45);
		t.translate(side * (Math.floor(lensSize * 0.54) + 1), safeTop + Math.floor(availH / 2));
		t.rect(lensSize, lensSize);
		t.resetMatrix();
	}
	t.resetShader();
});
labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const rows = [
		['TEXTMODELAYER.TEXTURE', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: DUAL PERISCOPE LENSES', [140, 210, 255]],
		['Shader samples portalLayer.texture.', [140, 160, 190]],
		[`TEX: ${portalLayer.texture ? 'BOUND' : 'WAIT'} | MAG: ${zoomed ? '2X' : '1X'}`, [140, 255, 200]],
		['CLICK OR SPACE: TOGGLE 1X / 2X', [255, 200, 80]],
	];
	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	t.char(' ');
	t.translate(left + 20.5, top + 5.5);
	t.rect(38, 8);
	t.resetMatrix();
	rows.forEach(([text, color], i) => {
		t.charColor(...color);
		t.print(text, left + 3, top + 3 + i, { markup: false });
	});
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = getFontSize();
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
