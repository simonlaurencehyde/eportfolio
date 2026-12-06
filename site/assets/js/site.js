/* Simon Hyde ePortfolio: shared behaviour (menu, reveals, smoke background) */
(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* mobile menu */
  var btn = document.querySelector('.menu-btn'), nav = document.getElementById('site-nav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(open));
      btn.querySelector('span').textContent = open ? 'Close' : 'Menu';
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) { btn.click(); btn.focus(); }
    });
  }

  /* hero text reveal */
  function ready() { document.body.classList.add('ready'); }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { requestAnimationFrame(ready); });
  setTimeout(ready, 1200);

  /* scroll reveals */
  var items = document.querySelectorAll('.rv');
  if (reduce || !('IntersectionObserver' in window)) items.forEach(function (el) { el.classList.add('in'); });
  else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach(function (el) { io.observe(el); });
  }

  /* smoke-and-ember background (WebGL), heroes only; skipped for reduced motion */
  var c = document.querySelector('canvas.fx');
  if (!c || reduce) return;
  var gl = c.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) return;
  var vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var fs = 'precision mediump float;uniform vec2 r;uniform float t;uniform vec2 m;uniform vec2 v;uniform float k;' +
    'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}' +
    'float n(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),u.x),u.y);}' +
    'float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}' +
    'void main(){vec2 uv=gl_FragCoord.xy/r;vec2 q=uv*vec2(r.x/r.y,1.)*2.2;float T=t*.045;' +
    'vec2 dm=(uv-m)*vec2(r.x/r.y,1.);float fall=exp(-dot(dm,dm)*9.);q+=(vec2(-dm.y,dm.x)*2.2-v*9.)*fall;' +
    'vec2 w=vec2(fbm(q+vec2(0.,T)),fbm(q+vec2(5.2,1.3)-T));float s=fbm(q+2.4*w+vec2(T*.6,-T));' +
    'float d=length(dm);float light=smoothstep(.95,0.,d)*.9+.1;float ember=smoothstep(.55,.95,s)*light+smoothstep(.3,.85,s)*fall*.55;' +
    'vec3 col=vec3(.039)+vec3(1.,.42,.10)*ember*.42*k+vec3(.8,.28,0.)*pow(s,4.)*.18*light*k;' +
    'col*=smoothstep(1.5,.25,distance(uv,vec2(.5,.45)));gl_FragColor=vec4(col,1.);}';
  function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
  var pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(pr); gl.useProgram(pr);
  var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  var loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  var U = { r: gl.getUniformLocation(pr, 'r'), t: gl.getUniformLocation(pr, 't'), m: gl.getUniformLocation(pr, 'm'), v: gl.getUniformLocation(pr, 'v'), k: gl.getUniformLocation(pr, 'k') };
  var mx = .72, my = .3, vx = 0, vy = 0, tx = mx, ty = my, boost = 1, k = 1, start = performance.now(), visible = true;
  window.fxBoost = function (v) { boost = v; };
  addEventListener('pointermove', function (e) {
    var rc = c.getBoundingClientRect();
    tx = (e.clientX - rc.left) / rc.width; ty = 1 - (e.clientY - rc.top) / rc.height;
  }, { passive: true });
  function size() {
    var d = Math.min(devicePixelRatio, 1.5) * .5, rc = c.getBoundingClientRect();
    c.width = Math.max(2, rc.width * d | 0); c.height = Math.max(2, rc.height * d | 0); gl.viewport(0, 0, c.width, c.height);
  }
  addEventListener('resize', size); size();
  new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(c);
  function frame(now) {
    if (visible && !document.hidden) {
      var dx = (tx - mx) * .07, dy = (ty - my) * .07; mx += dx; my += dy; vx += (dx - vx) * .2; vy += (dy - vy) * .2; k += (boost - k) * .06;
      gl.uniform2f(U.r, c.width, c.height); gl.uniform1f(U.t, (now - start) / 1000 + 20);
      gl.uniform2f(U.m, mx, my); gl.uniform2f(U.v, vx, vy); gl.uniform1f(U.k, k); gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
