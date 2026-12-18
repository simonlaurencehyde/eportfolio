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

  /* Content dropdown: click to toggle, closes on outside click and Escape */
  var dd = document.querySelector('.nav .dd'), ddBtn = dd && dd.querySelector('.dd-btn');
  if (dd && ddBtn) {
    var setDd = function (open) { dd.classList.toggle('open', open); ddBtn.setAttribute('aria-expanded', String(open)); };
    ddBtn.addEventListener('click', function (e) { e.stopPropagation(); setDd(!dd.classList.contains('open')); });
    document.addEventListener('click', function (e) { if (!dd.contains(e.target)) setDd(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && dd.classList.contains('open')) { setDd(false); ddBtn.focus(); }
    });
    dd.addEventListener('focusout', function (e) { if (!dd.contains(e.relatedTarget)) setDd(false); });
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

  /* full-page smoke background (WebGL); off for reduced motion. No cursor effect. */
  if (reduce) return;
  document.querySelectorAll('canvas.fx').forEach(function (el) { el.remove(); });
  var c = document.createElement('canvas'); c.className = 'fx-page'; c.setAttribute('aria-hidden', 'true');
  document.body.prepend(c);
  var gl = c.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) { c.remove(); }
  var vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var fs = 'precision mediump float;uniform vec2 r;uniform float t;uniform vec2 m;uniform vec2 v;uniform float k;uniform float a;' +
    'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}' +
    'float n(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),u.x),u.y);}' +
    'float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}' +
    'void main(){vec2 uv=gl_FragCoord.xy/r;vec2 q=uv*vec2(r.x/r.y,1.)*2.2;float T=t*.1;' +
    'vec2 dm=(uv-m)*vec2(r.x/r.y,1.);float fall=exp(-dot(dm,dm)*9.)*a;q+=(vec2(-dm.y,dm.x)*2.2-v*9.)*fall*.25;' +
    'vec2 w=vec2(fbm(q+vec2(0.,T)),fbm(q+vec2(5.2,1.3)-T));float s=fbm(q+2.4*w+vec2(T*.6,-T));' +
    'float d=length(dm);float light=smoothstep(.95,0.,d)*.125*a+.32;float ember=smoothstep(.48,.92,s)*light+smoothstep(.3,.85,s)*fall*.11;' +
    'float s2=fbm(q*1.4+1.6*w+vec2(T*1.3,-T*2.4));float s3=fbm(q*.8-w+vec2(-T*.8,-T*1.6));' +
    'vec3 col=vec3(.039)+vec3(1.,.42,.10)*ember*.42*k+vec3(.8,.28,0.)*pow(s,4.)*.18*light*k+vec3(.62,.27,.08)*smoothstep(.42,.9,s2)*.26*k+vec3(.32,.17,.1)*smoothstep(.4,.85,s3)*.22;' +
    'col*=mix(1.,smoothstep(1.6,.2,distance(uv,vec2(.5,.5))),.7);gl_FragColor=vec4(col,1.);}';
  var U, mx = .72, my = .6, vx = 0, vy = 0, tx = mx, ty = my, boost = 1, k = 1, act = 0, on = false, start = performance.now();
  window.fxBoost = function (v) { boost = v; };
  if (gl) {
    var sh = function (type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    var pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(pr); gl.useProgram(pr);
    var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    U = {}; ['r', 't', 'm', 'v', 'k', 'a'].forEach(function (u) { U[u] = gl.getUniformLocation(pr, u); });
  }
  function size() {
    var d = Math.min(devicePixelRatio, 1.5) * .5;
    if (gl) { c.width = Math.max(2, innerWidth * d | 0); c.height = Math.max(2, innerHeight * d | 0); gl.viewport(0, 0, c.width, c.height); }
  }
  addEventListener('resize', size); size();
  function frame(now) {
    if (!document.hidden) {
      k += (boost - k) * .06;
      if (gl) {
        gl.uniform2f(U.r, c.width, c.height); gl.uniform1f(U.t, (now - start) / 1000 + 20);
        gl.uniform2f(U.m, mx, my); gl.uniform2f(U.v, vx, vy); gl.uniform1f(U.k, k); gl.uniform1f(U.a, act);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
