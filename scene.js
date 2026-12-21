// Each camera is painted once into a tiny landscape. Water and beacons live on a second pass.
const paintCamera = (() => {
  const screen = document.querySelector('#scene');
  const display = screen.getContext('2d');
  const W = screen.width, H = screen.height;
  let terrain, camera = 0, lastFrame = 0, ripples = [];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function draw(still = false) {
    display.drawImage(terrain, 0, 0);
    const phase = still ? 0 : Math.floor(performance.now() / 360);
    for (const [x, y, w, offset, color] of ripples) {
      display.fillStyle = color;
      display.fillRect(x + Math.round(2 * Math.sin((phase + offset) / 5)), y, w, 1);
    }
    if (!camera && phase % 12 < 4) {
      display.fillStyle = '#ffb483';
      display.fillRect(370, 51, 2, 1);
    }
  }
  function frame(now) {
    if (!document.hidden && !reduced.matches && now - lastFrame > 320) {
      draw(); lastFrame = now;
    }
  }
  setInterval(() => { if (terrain) frame(performance.now()); }, 350);
  return function select(index) {
    camera = index;
    terrain = document.createElement('canvas');
    terrain.width = W; terrain.height = H;
    const c = terrain.getContext('2d');
    let seed = 891 + index * 1491;
    const rand = () => (seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296;
    function rect(x,y,w,h,color) { c.fillStyle=color; c.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h)); }
    function poly(points,color) {
      c.fillStyle=color; c.beginPath();
      for(const [x,y] of points) c.lineTo(Math.round(x),Math.round(y));
      c.closePath(); c.fill();
    }
    const sky = c.createLinearGradient(0,0,0,116);
    const colors = [['#23324f','#665c80','#e5a892'],['#182d45','#426879','#acc7bd'],['#30314b','#76647f','#efbd93']][index];
    colors.forEach((v,i)=>sky.addColorStop(i / 2,v));
    rect(0,0,W,H,sky);
    for(let i=0;i<115;i++){
      const x=rand()*W,y=rand()*81;
      rect(x,y,1,1,rand()<.3?'#fff0c4':'#aca6bc');
      if(i%27===0){rect(x-1,y,3,1,'#d7c8be');rect(x,y-1,1,3,'#d7c8be');}
    }
    const mx=[315,254,296][index], my=[35,31,42][index], radius=[14,11,16][index];
    for(let y=-radius;y<=radius;y++){
      const width=Math.round(Math.sqrt(radius*radius-y*y));
      rect(mx-width,my+y,width*2,1,'#ffdbab');
    }
    for(let i=0;i<15;i++){
      const x=mx+(rand()-.5)*18,y=my+(rand()-.5)*14;
      rect(x,y,1+rand()*3,1,'#f1cb9f');
    }
    for(let i=0;i<22;i++){
      const x=rand()*W,y=31+rand()*46,w=5+rand()*35;
      rect(x,y,w,1,'#d7b3b249');
      rect(x+4,y-1,w*.6,1,'#d7b3b235');
    }
    function ridge(base,high,step,tint,shadow,lit) {
      const points=[[-30,base]];
      for(let x=-15;x<W+45;x+=step){
        const peak=base-high*(.42+.58*rand());
        points.push([x,peak],[x+step*.42,peak+9+rand()*12],[x+step*.65,peak+5+rand()*8]);
      }
      poly([...points,[W+50,127],[-30,127]],tint);
      for(let i=1;i<points.length-2;i+=3){
        const [x,y]=points[i], [nx,ny]=points[i+1];
        poly([[x,y],[nx,ny],[nx+6,ny+11],[x+9,y+10],[x+8,y+13]],shadow);
        if(lit)poly([[x,y],[x+6,y+6],[x+2,y+5],[x+1,y+7],[x-3,y+6]],lit);
      }
    }
    ridge(109,49,61,'#8e8198','#786f8c','#c9a7ab');
    ridge(119,43,82,'#645f7b','#565773','#a08b9e');
    ridge(120,28,69,'#424e66','#3d485e');
    function pine(x,y,h,tint) {
      rect(x,y-h,1,h,tint);
      for(let k=0;k<4;k++){
        const tip=y-h+k*h*.17,w=Math.max(1,h*(.075+.038*k));
        poly([[x,tip],[x-w,tip+h*.44],[x+w,tip+h*.42]],tint);
      }
    }
    for(let x=-1;x<W;x+=1+rand()*2)pine(x,118+rand()*2,3+rand()*8,'#304655');
    const water=c.createLinearGradient(0,115,0,H);
    water.addColorStop(0,'#768190');water.addColorStop(1,'#273e52');rect(0,119,W,H-119,water);
    ripples=[];
    for(let i=0;i<245;i++){
      const x=rand()*W,y=119+rand()*44;
      const color=Math.abs(x-mx)<(y-108)*.8 && rand()<.7?'#d9b795':'#a2b3b63d';
      ripples.push([x,y,1+rand()*8,rand()*22,color]);
    }
    // A rocky promontory with a timber cabin, relay mast and lit windows.
    if(index===0){
      poly([[286,144],[302,138],[322,137],[340,128],[347,126],[395,124],[415,119],[454,113],[520,116],[520,155],[349,146]],'#263e48');
      for(let x=390;x<526;x+=3+rand()*4)pine(x,129-(x-390)*.07,8+rand()*24,'#243b43');
      rect(345,124,39,3,'#755f62');rect(350,109,29,15,'#7d6261');
      rect(350,110,5,14,'#5d5056');rect(373,112,4,12,'#423e49');
      rect(355,113,11,7,'#ffc079');rect(360,113,1,7,'#7f625a');rect(355,116,11,1,'#ac775b');
      poly([[345,110],[355,99],[377,99],[386,110]],'#343847');
      poly([[344,109],[355,98],[378,98],[379,100],[356,100],[348,109]],'#b98f85');
      rect(395,88,2,38,'#3b414b');rect(395,86,8,2,'#303c45');rect(402,87,1,3,'#f3bf83');
      // Cross-bracing on the steel radio tower.
      for(let y=53;y<100;y++){
        const w=Math.max(0,Math.floor((y-53)/10));
        rect(371-w,y,1,1,'#404052');rect(371+w,y,1,1,'#404052');
        if(y%8===0)rect(371-w,y,2*w+1,1,'#404052');
        rect(371-w+(y%8)/8*2*w,y,1,1,'#585365');
      }
      rect(371,49,1,6,'#4c4557');
      rect(316,135,35,2,'#765f5e');
      for(let x=318;x<349;x+=10)rect(x,137,2,5,'#39454b');
    }else if(index===1){
      poly([[0,119],[99,114],[157,118],[213,110],[267,112],[315,101],[385,99],[449,106],[520,101],[520,137],[373,125],[278,122],[155,126],[0,124]],'#304947');
      for(let x=10;x<W;x+=3+rand()*6)pine(x,116+4*Math.sin(x/73),7+rand()*19,'#2a4045');
      rect(336,83,3,34,'#524951');rect(353,83,3,34,'#524951');
      poly([[335,113],[337,114],[355,87],[353,86]],'#524951');
      poly([[355,113],[353,114],[336,88],[338,87]],'#524951');
      rect(332,76,27,9,'#5b5558');rect(335,77,18,4,'#e1ba86');rect(344,76,2,6,'#514e55');
      poly([[328,76],[345,66],[362,76]],'#39414c');
    }else{
      poly([[0,122],[46,116],[140,127],[216,120],[317,109],[384,111],[425,103],[520,104],[520,133],[390,123],[275,130],[182,132],[80,137],[0,132]],'#384451');
      for(let x=394;x<W;x+=4)pine(x,115,5+rand()*20,'#2b3b46');
      poly([[345,111],[348,76],[354,76],[358,111]],'#d6b7a5');
      rect(347,87,8,6,'#a46965');rect(346,99,10,5,'#a46965');
      rect(347,70,8,6,'#ffc98c');rect(346,69,1,8,'#433e4b');rect(355,69,1,8,'#433e4b');
      poly([[344,70],[351,64],[358,70]],'#363c49');rect(344,76,14,2,'#414450');
    }
    // Near-bank silhouettes frame the view.
    poly([[0,129],[25,136],[51,137],[74,144],[103,147],[134,156],[168,164],[0,164]],'#203944');
    for(let x=-5;x<107;x+=3+rand()*4)pine(x,141+x*.14,Math.max(3,34-x*.26)*(.55+rand()*.65),'#203944');
    poly([[0,147],[55,145],[101,154],[143,158],[163,164],[0,164]],'#192f38');
    draw(true);
  };
})();
