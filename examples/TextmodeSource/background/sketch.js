/**
 * @title TextmodeSource.background
 */
const fontSize = () => (window.innerWidth < 700 ? 8 : 16);
const PRESETS = [
	[215, 78, 72, 'CORAL'],
	[52, 182, 138, 'MINT'],
	[58, 108, 212, 'BLUE'],
	[195, 138, 42, 'AMBER'],
];
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: fontSize() });
const labelLayer = t.layers.add({ fontSize: fontSize() });
const canvasArt = Object.assign(document.createElement('canvas'), { width: 96, height: 96 });
const ctx = canvasArt.getContext('2d');
const fragSrc = `#version 300 es
precision highp float; in vec2 v_uv;
uniform sampler2D u_image; uniform vec4 u_backgroundColor; uniform vec3 u_glyphs[3];
layout(location = 0) out vec4 o_char; layout(location = 1) out vec4 o_fg; layout(location = 2) out vec4 o_bg;
void main() {
	vec4 tex = texture(u_image, vec2(v_uv.x, 1.0 - v_uv.y)); bool m = tex.a < 0.45;
	float lum = dot(tex.rgb, vec3(0.299, 0.587, 0.114));
	o_char = vec4(u_glyphs[m ? 0 : (lum > 0.85 ? 2 : 1)].xy, 0.0, 0.0);
	o_fg = vec4(m ? min(vec3(1.0), u_backgroundColor.rgb * 1.35 + 0.08) : tex.rgb, 1.0);
	o_bg = vec4(m ? u_backgroundColor.rgb * 0.72 : vec3(0.04, 0.06, 0.14), 1.0);
}`;
let badgeTex = null;
let colorIndex = 0;
const cycleColor = () => (colorIndex = (colorIndex + 1) % PRESETS.length);
t.setup(async () => {
	const shader = await t.createMaterialShader(fragSrc);
	const glyphs = ['.', '#', '@'].map((ch) => t.font.characterMap.get(ch).color);
	t.conversions.register({
		id: 'alpha-matte',
		createShader: () => shader,
		createUniforms: (context) => ({ ...context.createBaseUniforms(), u_glyphs: glyphs }),
	});
	badgeTex = t.createTexture(canvasArt).conversionMode('alpha-matte');
});
t.mouseClicked(cycleColor);
t.keyPressed((event) => {
	if (event.key === 'ArrowRight' || event.key === 'ArrowLeft' || event.key === ' ') cycleColor();
});
t.draw(() => {
	t.background(8, 12, 26);
	if (!badgeTex) return;
	ctx.clearRect(0, 0, 96, 96);
	ctx.strokeStyle = '#ffffff';
	ctx.lineWidth = 10;
	ctx.beginPath();
	ctx.arc(48, 48, 32, t.frameCount * 0.04, t.frameCount * 0.04 + Math.PI * 1.5);
	ctx.stroke();
	ctx.fillStyle = '#ffe8a8';
	ctx.fillRect(42, 22, 12, 52);
	ctx.fillRect(22, 42, 52, 12);
	const preset = PRESETS[colorIndex];
	badgeTex.background(preset[0], preset[1], preset[2]);
	const topRow = -Math.floor(t.grid.rows / 2) + 12 + Math.max(0, Math.floor((t.grid.rows - 30) / 2));
	t.translate(0, topRow + 6);
	t.image(badgeTex, 26, 11);
	t.resetMatrix();
	t.printAlign('left', 'top');
	t.charColor(preset[0], preset[1], preset[2]);
	t.cellColor(8, 12, 26);
	t.print(`u_backgroundColor: ${preset[3]}`, -12, topRow + 13);
});
labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const preset = PRESETS[colorIndex];
	const rows = [
		['TEXTMODESOURCE.BACKGROUND', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: BACKGROUND COLOR UNIFORM', [140, 210, 255]],
		['Fills transparent matte via u_bg.', [140, 160, 190]],
		[`BG MATTE: ${preset[3]} (${preset[0]},${preset[1]},${preset[2]})`, [140, 255, 200]],
		['CLICK/SPACE/ARROWS: CYCLE BG MATTE', [255, 200, 80]],
	];
	t.clear();
	t.cellColor(6, 10, 22);
	t.char(' ');
	t.translate(left + 20.5, top + 5.5);
	t.rect(38, 8);
	t.resetMatrix();
	rows.forEach((item, index) => {
		t.charColor(...item[1]);
		t.print(item[0], left + 3, top + 3 + index);
	});
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	t.fontSize(fontSize());
	for (const layer of t.layers.all) layer.fontSize(fontSize());
});
