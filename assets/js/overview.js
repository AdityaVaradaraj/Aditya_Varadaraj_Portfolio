// A single technical illustration shared by all four robot forms.
const illustration=document.querySelector('#embodiments')
const pen=illustration.getContext('2d')
const cyan='#6ee6ff'
const steel='#298cdb'
const ink='#031227'
function panel(x,y,w,h,r=4,fill='#093667',edge=steel){
  pen.beginPath()
  pen.roundRect(x,y,w,h,r)
  pen.fillStyle=fill
  pen.fill()
  pen.lineWidth=1.4
  pen.strokeStyle=edge
  pen.stroke()
}
function stroke(points,color,width=1.4){
  pen.beginPath()
  for(const [x,y] of points)pen.lineTo(x,y)
  pen.lineWidth=width
  pen.strokeStyle=color
  pen.stroke()
}
function bearing(x,y,r){
  for(const [radius,fill,edge] of [[r,ink,steel],[r*.57,'#0851a1',cyan],[r*.18,cyan,cyan]]){
    pen.beginPath()
    pen.arc(x,y,radius,0,Math.PI*2)
    pen.fillStyle=fill
    pen.fill()
    pen.strokeStyle=edge
    pen.lineWidth=1.3
    pen.stroke()
  }
}
function link(x,y,u,v,w){
  const length=Math.hypot(u-x,v-y)
  pen.save()
  pen.translate(x,y)
  pen.rotate(Math.atan2(v-y,u-x))
  panel(0,-w/2,length,w,w*.28)
  stroke([[4,-w*.25],[length-4,-w*.25]],cyan,1)
  stroke([[length*.18,w*.2],[length*.61,w*.2]],'#011530',w*.22)
  pen.restore()
}
function drawHuman(){
  for(const side of [-1,1]){
    const hip=side*15, knee=side*21, foot=side*26
    link(hip,201,knee,264,25)
    link(knee,264,foot,329,19)
    bearing(knee,264,12)
    panel(foot-15,329,30,11,4,ink,cyan)
    link(side*36,117,side*52,168,17)
    link(side*52,168,side*59,213,14)
    bearing(side*52,168,9)
    bearing(side*36,117,12)
    for(let finger=0;finger<4;finger++)stroke([[side*59,213],[side*(53+finger*4),222],[side*(54+finger*4),230-Math.abs(finger-1)*2]],cyan,2)
  }
  panel(-22,168,44,36,10,ink)
  for(let y=174;y<197;y+=6)stroke([[-16,y],[16,y]],steel)
  panel(-26,189,52,24,10)
  panel(-11,88,22,22,5,ink)
  panel(-30,104,60,45,12)
  panel(-23,141,46,27,8)
  stroke([[-25,116],[0,132],[25,116]],cyan,2)
  bearing(0,131,7)
  panel(-20,54,40,43,15,'#124379',cyan)
  panel(-20,65,40,19,7,ink)
  stroke([[-13,74],[13,74]],cyan,3)
}
function drawArmIcon(){
  panel(-38,328,76,12,3,ink,cyan)
  panel(-25,305,50,23)
  link(0,304,-35,218,34)
  link(-35,218,49,166,26)
  link(49,166,79,204,18)
  bearing(0,304,20)
  bearing(-35,218,20)
  bearing(49,166,16)
  bearing(79,204,11)
  panel(63,214,32,10,2)
  for(const side of [-1,1])stroke([[79+side*11,224],[79+side*15,238],[79+side*8,248]],cyan,4)
}
function drawQuadruped(){
  for(const offset of [16,0]){
    for(const x of [-43,39]){
      const hip=x+offset,knee=hip-21,foot=hip+3
      link(hip,253,knee,293,14)
      link(knee,293,foot,335,9)
      bearing(knee,293,7)
      panel(foot-7,334,16,6,3,ink,cyan)
    }
  }
  panel(-57,225,118,37,13)
  panel(-20,215,42,10,3,ink)
  panel(46,231,25,22,5,ink,cyan)
  bearing(61,241,5)
  for(const x of [-43,39])bearing(x,253,12)
  for(let x=-21;x<18;x+=7)stroke([[x,236],[x-4,247]],cyan,2)
}
// LiDAR field of view as a soft region: 360 degrees around, 90 degrees vertically.
// Faint wedges mark the full region in profile; a brighter slice sweeps around it.
function drawScan(turn,front){
  const reach=76, limit=Math.PI/4
  const fade=pen.createRadialGradient(0,252,15,0,252,reach)
  fade.addColorStop(0,cyan)
  fade.addColorStop(1,'#6ee6ff00')
  pen.fillStyle=fade
  const slice=(angle,alpha)=>{
    pen.globalAlpha=alpha
    pen.beginPath()
    pen.moveTo(0,252)
    for(let step=-6;step<=6;step++){
      const elevation=step*limit/6, out=Math.cos(elevation)*reach
      pen.lineTo(Math.cos(angle)*out,252-Math.sin(elevation)*reach+Math.sin(angle)*out*.24)
    }
    pen.fill()
  }
  if(!front)for(const side of [0,Math.PI])slice(side,.3)
  for(let i=0;i<24;i++){
    const angle=turn-i*.045
    if(Math.sin(angle)>0===front)slice(angle,.1*(1-i/24))
  }
  pen.globalAlpha=1
}
function drawLidar(turn){
  panel(-13,266,26,7,2)
  panel(-21,240,42,26,5,'#124379',cyan)
  panel(-21,247,42,11,0,ink)
  for(let i=0;i<16;i++){
    const angle=turn+i*Math.PI/8
    if(Math.sin(angle)>.1)stroke([[Math.cos(angle)*20,249],[Math.cos(angle)*20,256]],steel,1.2)
  }
}
function drawRover(time){
  const turn=time*2.4
  drawScan(turn,false)
  panel(-54,289,108,35,8)
  panel(-37,273,74,16,5)
  for(const x of [-33,32])bearing(x,321,19)
  for(let x=-12;x<=12;x+=6)stroke([[x,300],[x,312]],cyan)
  drawLidar(turn)
  drawScan(turn,true)
}
function drawOverview(time){
  const w=illustration.clientWidth
  if(!w)return
  const scale=Math.min(2,devicePixelRatio)*w/680
  if(illustration.width!==Math.round(680*scale)){
    illustration.width=Math.round(680*scale)
    illustration.height=Math.round(420*scale)
  }
  pen.setTransform(scale,0,0,scale,0,0)
  pen.clearRect(0,0,680,420)
  const glow=pen.createRadialGradient(345,250,0,345,250,340)
  glow.addColorStop(0,'#075bbb47')
  glow.addColorStop(1,'#006cff00')
  pen.fillStyle=glow
  pen.fillRect(0,0,680,420)
  for(let x=20;x<680;x+=16)for(let y=45;y<365;y+=16){
    pen.fillStyle='#539dea42'
    pen.fillRect(x,y,1.5,1.5)
  }
  for(let i=0;i<6;i++)stroke([[10,340+i*i*2],[670,340+i*i*2]],'#297ac456')
  for(let x=20;x<680;x+=40)stroke([[x,340],[x+(x-340)*.22,390]],'#297ac456')
  for(const [x,robot] of [[86,drawRover],[249,drawArmIcon],[426,drawHuman],[585,drawQuadruped]]){
    pen.save()
    pen.translate(x,0)
    robot(time)
    pen.restore()
  }
  const scan=218+142*Math.sin(time*.48)
  const beam=pen.createLinearGradient(0,scan-40,0,scan)
  beam.addColorStop(0,'#00cfff00')
  beam.addColorStop(1,'#00cfff22')
  pen.fillStyle=beam
  pen.fillRect(15,scan-40,650,40)
  stroke([[15,scan],[665,scan]],'#65efff70',1)
}
