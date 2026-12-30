// Shared background: hex grid, margin robots, and the Pause/Play control.
(() => {
const canvas=document.createElement('canvas')
canvas.className='backdrop'
canvas.setAttribute('aria-hidden','true')
document.body.prepend(canvas)
const ctx=canvas.getContext('2d')
const bio=document.querySelector('.bio')
const illustration=document.querySelector('#embodiments')
const motion=document.querySelector('#motion')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let elapsed=0
let previous=0
let frame=0

// Storage can be blocked, in which case the choice lasts for one page.
function savedChoice(){
  try{return sessionStorage.getItem('motion')}catch{return null}
}
function saveChoice(value){
  try{sessionStorage.setItem('motion',value)}catch{}
}
let paused=savedChoice() ? savedChoice()==='paused' : reduced.matches

function drawRovers(width,height,time,margin,mixed=false){
  const size=Math.min(1,margin/48+.15)
  const lane=Math.min(64,Math.max(8,margin*.48))
  const length=height-120
  if(length<60)return
  for(const side of [0,1]){
    ctx.save()
    ctx.translate(side?width-lane:lane,side?120:height)
    if(!side)ctx.rotate(Math.PI)
    const spacing=length/Math.max(1,Math.round(length/(mixed?300:430)))
    const travel=time*(side?24:21)+spacing*(side?.38:.68)
    const offset=travel%spacing
    const opacity=size<.65?.55:.82
    const fade=y=>Math.max(0,Math.min(1,y/42,(length-y)/42))
    ctx.strokeStyle='#389de3'
    ctx.globalAlpha=.14
    ctx.setLineDash([2,8])
    ctx.beginPath()
    ctx.moveTo(0,20)
    ctx.lineTo(0,length-20)
    ctx.stroke()
    ctx.setLineDash([])
    for(let gate=length*.22;gate<length;gate+=spacing){
      const pass=((offset-gate)%spacing+spacing)%spacing
      const pulse=Math.max(0,1-pass/32)
      ctx.globalAlpha=(.26+.65*pulse)*fade(gate)
      ctx.lineWidth=1.2
      ctx.strokeStyle=pulse?'#5affdc':'#45bfff'
      ctx.beginPath()
      ctx.arc(0,gate,(4+12*(1-pulse)*Number(pulse>0))*size,0,Math.PI*2)
      ctx.stroke()
    }
    for(let y=offset;y<length;y+=spacing){
      ctx.save()
      ctx.translate(0,y)
      ctx.scale(size,size)
      ctx.globalAlpha=opacity*fade(y)
      const index=Math.round((y-travel)/spacing)
      const quadruped=mixed && (index+side)%2!==0
      const trail=ctx.createLinearGradient(0,-12,0,-69)
      trail.addColorStop(0,'#19bbffaa')
      trail.addColorStop(1,'#007cff00')
      ctx.fillStyle=trail
      if(!quadruped)for(const x of [-7,6])ctx.fillRect(x,-69,1.3,58)
      function part(x,y,w,h,r,fill,stroke){
        ctx.beginPath()
        ctx.roundRect(x,y,w,h,r)
        ctx.fillStyle=fill
        ctx.fill()
        if(stroke){
          ctx.strokeStyle=stroke
          ctx.stroke()
        }
      }
      ctx.lineWidth=1.2
      if(quadruped){
        // Diagonally opposite feet advance together.
        for(const sign of [-1,1])for(const axle of [-1,1]){
          const stride=Math.sin(time*4)*sign*axle
          ctx.beginPath()
          ctx.moveTo(4*sign,axle*7)
          ctx.lineTo(10*sign,axle*8-2)
          ctx.lineTo(12*sign,axle*9+stride*4)
          ctx.lineWidth=2
          ctx.strokeStyle='#64cffe'
          ctx.stroke()
          part(12*sign-1.5,axle*9+stride*4-2,3,4,1,'#a9faff')
        }
        part(-5,-12,10,23,3,'#07569c','#54ccff')
        part(-5,9,10,6,2,'#012752','#8deaff')
        part(-3,12,6,2,1,'#a8ffff')
        ctx.restore()
        continue
      }
      for(const x of [-11,7]){
        for(const axle of [-10,2])part(x,axle,4,8,1.4,'#0a4175','#409fe3')
      }
      part(-7,-12,14,24,3,'#06254b','#55cfff')
      part(-4,-9,8,5,1,'#1873a3')
      part(-4,-3,8,8,4,'#0c6fb3','#70e1ff')
      part(-2,-1,4,4,2,'#c4fbff')
      ctx.shadowBlur=8
      ctx.shadowColor='#26caff'
      part(-5,8,10,2,1,'#7dfaff')
      ctx.restore()
    }
    ctx.restore()
  }
}

function drawHexGrid(w,h,time){
  const radius=Math.min(50,Math.max(23,w/31))
  const step=radius*Math.sqrt(3)
  for(const side of [0,1]){
    ctx.save()
    if(side)ctx.setTransform(-ctx.getTransform().a,0,0,ctx.getTransform().d,canvas.width,0)
    for(let col=0;col<w*.45/(radius*1.5);col++){
      const x=col*radius*1.5
      const opacity=Math.max(0,1-x/(w*.43))**(side ? 1.1 : 1.7)
      for(let row=-1;row<h/step+1;row++){
        const y=(row+(col%2)*.5)*step
        const pulse=(.5+.5*Math.cos(row*.62+col*.83-time*.85))**5
        ctx.beginPath()
        for(let i=0;i<6;i++){
          const a=i*Math.PI/3
          ctx.lineTo(x+radius*Math.cos(a),y+radius*Math.sin(a))
        }
        ctx.closePath()
        ctx.fillStyle='rgba(0,123,255,'+opacity*(.04+.14*pulse)+')'
        ctx.fill()
        ctx.strokeStyle='rgba(34,149,255,'+opacity*((side ? .39 : .32)+.24*pulse)+')'
        ctx.lineWidth=1
        ctx.stroke()
        ctx.beginPath()
        ctx.arc(x+radius,y,1.7+.65*pulse,0,Math.PI*2)
        ctx.fillStyle='rgba(107,236,255,'+opacity*(.55+.32*pulse)+')'
        ctx.fill()
      }
    }
    ctx.restore()
  }
}

// Darken the grid under the introduction as it scrolls, so its text stays readable.
function fadeUnderText(){
  if(!bio)return
  const box=bio.getBoundingClientRect()
  if(box.bottom<0)return
  const edge=24/(box.width+48)
  const fade=ctx.createLinearGradient(box.left-24,0,box.right+24,0)
  fade.addColorStop(0,'#02091400')
  fade.addColorStop(edge,'#020914bd')
  fade.addColorStop(1-edge,'#020914bd')
  fade.addColorStop(1,'#02091400')
  ctx.fillStyle=fade
  ctx.fillRect(box.left-24,box.top-4,box.width+48,box.height+8)
}

function draw(){
  const w=innerWidth,h=innerHeight,d=Math.min(devicePixelRatio,2)
  if(canvas.width!==Math.floor(w*d)||canvas.height!==Math.floor(h*d)){
    canvas.width=w*d
    canvas.height=h*d
  }
  ctx.setTransform(d,0,0,d,0,0)
  const bg=ctx.createRadialGradient(w*.52,h*.38,0,w*.5,h*.4,Math.max(w,h)*.72)
  bg.addColorStop(0,'#040d1b')
  bg.addColorStop(1,'#000103')
  ctx.fillStyle=bg
  ctx.fillRect(0,0,w,h)
  ctx.globalAlpha=.88
  drawHexGrid(w,h,elapsed)
  ctx.globalAlpha=1
  fadeUnderText()
  drawRovers(w,h,elapsed,Math.max(12,(w-Math.min(1180,w*.90))/2),true)
  // drawOverview comes from overview.js, which only the homepage loads.
  if(illustration && illustration.getBoundingClientRect().bottom>0)drawOverview(elapsed)
}

function animate(now){
  if(now-previous>=33){
    elapsed+=Math.min(now-previous,100)/1000
    previous=now
    draw()
  }
  frame=requestAnimationFrame(animate)
}
function refresh(){
  cancelAnimationFrame(frame)
  motion.textContent=paused?'Play':'Pause'
  motion.setAttribute('aria-label',paused?'Play background animation':'Pause background animation')
  draw()
  if(!paused&&!document.hidden){
    previous=performance.now()
    frame=requestAnimationFrame(animate)
  }
}
motion.hidden=false
motion.addEventListener('click',()=>{
  paused=!paused
  saveChoice(paused?'paused':'playing')
  refresh()
})
reduced.addEventListener('change',()=>{paused=reduced.matches;refresh()})
document.addEventListener('visibilitychange',refresh)
addEventListener('resize',draw)
addEventListener('scroll',()=>{if(paused)draw()},{passive:true})
refresh()

// Close menus with Escape, an outside click, or after following a link.
for(const menu of document.querySelectorAll('.menu')){
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&menu.open){
      menu.open=false
      menu.querySelector('summary').focus()
    }
  })
  document.addEventListener('click',event=>{
    if(!menu.contains(event.target)||event.target.closest('.menu a'))menu.open=false
  })
}

// Large GIFs load only when asked for. Without JavaScript the link opens the file.
for(const link of document.querySelectorAll('.animation')){
  const image=link.querySelector('img')
  const label=link.querySelector('span')
  const still=image.src
  const play=label.textContent
  link.setAttribute('role','button')
  link.addEventListener('click',event=>{
    event.preventDefault()
    const stopping=image.src!==still
    image.src=stopping?still:link.href
    label.textContent=stopping?play:'Loading… select to stop'
  })
  image.addEventListener('load',()=>{
    if(image.src!==still)label.textContent='Stop animation'
  })
  image.addEventListener('error',()=>{
    image.src=still
    label.textContent=play
  })
  link.addEventListener('keydown',event=>{
    if(event.key===' '){
      event.preventDefault()
      link.click()
    }
  })
}
})()
