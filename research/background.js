// ═══ PARTICLE BACKGROUND ═══
// Decoration only. No text, menu or form depends on this file. Any failure,
// at any moment, removes the canvas and changes nothing else on the page.
(function(){
  const LIBRARY = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
  let canvas = null, stopped = false;

  function stop(){
    stopped = true;
    if(canvas) canvas.style.display = 'none';
  }
  function guard(fn){
    return function(){
      if(stopped) return;
      try{ return fn.apply(null, arguments); }catch(e){ stop(); }
    };
  }

  const start = guard(function(){
    const THREE = window.THREE;
    if(!THREE) return stop();
    const renderer = new THREE.WebGLRenderer({canvas, alpha:true, antialias:true});

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth/window.innerHeight, 0.1, 1000);
    camera.position.z = 3;

    const count = 2000;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const vel = new Float32Array(count * 3);
    for(let i=0; i<count*3; i++){
      pos[i] = (Math.random()-0.5)*8;
      vel[i] = (Math.random()-0.5)*0.002;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos,3));

    const mat = new THREE.PointsMaterial({
      color: 0x00F2FF,
      size: 0.015,
      transparent: true,
      opacity: 0.6,
      sizeAttenuation: true,
      blending: THREE.AdditiveBlending,
    });
    const points = new THREE.Points(geo, mat);
    scene.add(points);

    let mouseX=0, mouseY=0;
    document.addEventListener('mousemove', guard(e=>{
      mouseX = (e.clientX/window.innerWidth-0.5)*2;
      mouseY = (e.clientY/window.innerHeight-0.5)*2;
    }));

    // Never more pixels than the screen has: a phone showing the desktop layout shrinks the page.
    const view = window.visualViewport;
    let width = 0, height = 0, ratio = 0;
    const fit = guard(()=>{
      const w = window.innerWidth, h = window.innerHeight;
      const r = Math.min(window.devicePixelRatio * (view ? Math.min(view.scale, 1) : 1), 2);
      if(w === width && h === height && r === ratio) return;
      width = w; height = h; ratio = r;
      camera.aspect = w/h;
      camera.updateProjectionMatrix();
      renderer.setDrawingBufferSize(w, h, r);
      renderer.render(scene, camera); // a new size empties the canvas
    });
    fit();

    const animate = guard(function(){
      const p = geo.attributes.position.array;
      for(let i=0; i<count*3; i++){
        p[i] += vel[i];
        if(Math.abs(p[i])>4) vel[i]*=-1;
      }
      geo.attributes.position.needsUpdate = true;

      points.rotation.x += 0.0002;
      points.rotation.y += 0.0003;

      camera.position.x += (mouseX*0.3 - camera.position.x)*0.02;
      camera.position.y += (-mouseY*0.3 - camera.position.y)*0.02;
      camera.lookAt(scene.position);

      renderer.render(scene, camera);
      requestAnimationFrame(animate);
    });
    animate();

    // The address bar of a phone hides during a scroll and changes the height: fit once, when that is over.
    // The points keep moving all the time.
    let waiting = 0;
    const later = ()=>{ clearTimeout(waiting); waiting = setTimeout(fit, 250); };
    window.addEventListener('resize', later);
    if(view) view.addEventListener('resize', later);
  });

  const load = guard(function(){
    canvas = document.getElementById('particle-canvas');
    if(!canvas) return stop();
    // A phone can take the graphics away from a page in the background. The library starts again when they come back.
    canvas.addEventListener('webglcontextlost', ()=>{ canvas.style.display = 'none'; });
    canvas.addEventListener('webglcontextrestored', ()=>{ if(!stopped) canvas.style.display = ''; });
    if(matchMedia('(prefers-reduced-motion: reduce)').matches) return stop();
    // Do not download the library where it cannot draw.
    const probe = document.createElement('canvas');
    if(!(probe.getContext('webgl2') || probe.getContext('webgl'))) return stop();
    const s = document.createElement('script');
    s.src = LIBRARY;
    s.async = true;
    s.onload = start;
    s.onerror = stop;
    document.head.appendChild(s);
  });

  if(document.readyState === 'complete') load();
  else window.addEventListener('load', load);
})();
