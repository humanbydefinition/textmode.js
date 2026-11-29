/**
 * @title TextmodeSource.conversionMode
 */
const getFontSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: getFontSize() });
const labelLayer = t.layers.add({ fontSize: getFontSize() });
const contourShader = `#version 300 es
precision highp float; in vec2 v_uv;
uniform sampler2D u_image, u_charPaletteTexture; uniform int u_charCount; uniform ivec2 u_charPaletteDimensions;
layout(location = 0) out vec4 o_character; layout(location = 1) out vec4 o_primaryColor; layout(location = 2) out vec4 o_secondaryColor;
void main() {
	vec2 uv = vec2(v_uv.x, 1.0 - v_uv.y), stepUv = 1.0 / vec2(textureSize(u_image, 0));
	float c = dot(texture(u_image, uv).rgb, vec3(0.299, 0.587, 0.114));
	float rx = dot(texture(u_image, uv + vec2(stepUv.x, 0.0)).rgb, vec3(0.299, 0.587, 0.114));
	float dy = dot(texture(u_image, uv + vec2(0.0, stepUv.y)).rgb, vec3(0.299, 0.587, 0.114));
	float signal = clamp(max(length(vec2(rx - c, dy - c)) * 4.0, smoothstep(0.60, 0.95, abs(fract(c * 5.0) - 0.5) * 2.0) * 0.8), 0.0, 1.0);
	int idx = clamp(int(signal * float(u_charCount)), 0, max(u_charCount - 1, 0)), cols = max(u_charPaletteDimensions.x, 1);
	o_character = vec4(texelFetch(u_charPaletteTexture, ivec2(idx % cols, idx / cols), 0).rg, 0.0, 0.0);
	o_primaryColor = vec4(mix(vec3(0.22, 0.90, 1.0), vec3(1.0, 0.72, 0.25), smoothstep(0.25, 0.85, c)) * (0.28 + 0.72 * signal), 1.0);
	o_secondaryColor = vec4(0.047, 0.063, 0.102, 1.0);
}`;
const canvas = Object.assign(document.createElement('canvas'), { width: 160, height: 96 });
const ctx = canvas.getContext('2d');
let source = null;
let mode = 'contour';
function toggleMode() {
	mode = mode === 'contour' ? 'brightness' : 'contour';
	if (source) source.conversionMode(mode);
}
function paintTurbines(seconds) {
	const bg = ctx.createLinearGradient(0, 0, 160, 96);
	bg.addColorStop(0, '#0d1a2e');
	bg.addColorStop(0.5, '#193554');
	bg.addColorStop(1, '#0c101a');
	ctx.fillStyle = bg;
	ctx.fillRect(0, 0, 160, 96);
	for (let dir = -1; dir <= 1; dir += 2) {
		const cx = dir < 0 ? 44 : 116;
		const glow = ctx.createRadialGradient(cx, 48, 3, cx, 48, 44);
		glow.addColorStop(0, '#fff5cc');
		glow.addColorStop(0.45, '#ff9f43');
		glow.addColorStop(1, 'rgba(12, 16, 26, 0)');
		ctx.fillStyle = glow;
		ctx.fillRect(cx - 44, 4, 88, 88);
		for (let b = 0; b < 6; b++) {
			ctx.save();
			ctx.translate(cx, 48);
			ctx.rotate(seconds * 1.15 * dir + (b * Math.PI) / 3);
			ctx.fillStyle = b % 2 === 0 ? '#ffe082' : '#74e8ff';
			ctx.fillRect(6, -5, 36, 10);
			ctx.restore();
		}
	}
}
t.setup(async () => {
	const shader = await t.createMaterialShader(contourShader);
	const createUniforms = (c) => c.createBaseUniforms();
	t.conversions.register({ id: 'contour', createShader: () => shader, createUniforms });
	source = t.createTexture(canvas).characters(' .:-=+*#%@').cellColor(12, 16, 26).conversionMode(mode);
});
t.mouseClicked(toggleMode);
t.keyPressed((e) => e.key === ' ' && toggleMode());
t.draw(() => {
	t.background(12, 16, 26);
	if (!source) return;
	paintTurbines(t.secs);
	const safeTop = -Math.floor(t.grid.rows / 2) + 11;
	const viewH = Math.max(8, Math.floor(t.grid.rows / 2) - safeTop - 1);
	t.translate(0, safeTop + Math.floor(viewH / 2) + 1);
	t.image(source, t.grid.cols - 4, viewH);
});
labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	t.clear();
	t.printAlign('left', 'top');
	t.char(' ');
	t.cellColor(6, 10, 22);
	t.translate(left + 20.5, top + 5.5);
	t.rect(38, 8);
	t.resetMatrix();
	t.charColor(120, 240, 180);
	t.print('TEXTMODESOURCE.CONVERSIONMODE', left + 3, top + 3);
	t.charColor(70, 100, 140);
	t.print('------------------------------------', left + 3, top + 4);
	t.charColor(140, 210, 255);
	t.print('CONCEPT: TURBINE CONTOUR SCOPE', left + 3, top + 5);
	t.charColor(140, 160, 190);
	t.print('conversionMode() swaps GPU shader.', left + 3, top + 6);
	const modeLine = mode === 'contour' ? 'MODE: contour (EDGE ISOLINES)' : 'MODE: brightness (SOLID PLASMA)';
	t.charColor(140, 255, 200);
	t.print(modeLine, left + 3, top + 7);
	t.charColor(255, 200, 80);
	t.print('CLICK OR SPACE: SWITCH MODE', left + 3, top + 8);
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	t.fontSize(getFontSize());
	labelLayer.fontSize(getFontSize());
});
