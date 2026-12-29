import {OPS,Util} from 'pdfjs-dist/legacy/build/pdf.mjs'
import {createCanvas} from '@napi-rs/canvas'

// Measure the image as displayed. Rendering the page crop keeps visible overlays.
export async function majorFigure(page, backgrounds){
 const view=page.getViewport({scale:1})
 const {fnArray,argsArray}=await page.getOperatorList()
 const stack=[]
 let matrix=view.transform,best=null
 for(let i=0;i<fnArray.length;i++){
  const op=fnArray[i],args=argsArray[i]
  if(op===OPS.save)stack.push(matrix)
  if(op===OPS.restore)matrix=stack.pop()||view.transform
  if(op===OPS.transform)matrix=Util.transform(matrix,args)
  if(op!==OPS.paintImageXObject||args[1]*args[2]<350000)continue
  const [a,b,c,d,e,f]=matrix
  const x=Math.max(0,Math.min(e,e+a,e+c,e+a+c))
  const y=Math.max(0,Math.min(f,f+b,f+d,f+b+d))
  const w=Math.min(view.width,Math.max(e,e+a,e+c,e+a+c))-x
  const h=Math.min(view.height,Math.max(f,f+b,f+d,f+b+d))-y
  // PDF.js promotes reused XObjects to the shared image cache.
  // Ignore a repeated page-sized template, not the drawings on top of it.
  if(backgrounds && w*h>view.width*view.height*0.82 && String(args[0]).startsWith('g_')){
   if(backgrounds.has(args[0]))continue
   backgrounds.add(args[0])
  }
  if(w>0&&h>0&&w*h>view.width*view.height*0.18&&(!best||w*h>best.w*best.h))best={x,y,w,h}
 }
 return best
}
export async function renderRegion(page,box,limit){
 const view=page.getViewport({scale:1})
 const {x,y,w,h}=box||{x:0,y:0,w:view.width,h:view.height}
 const scale=limit/Math.max(w,h)
 const viewport=page.getViewport({scale})
 const canvas=createCanvas(Math.ceil(w*scale),Math.ceil(h*scale))
 await page.render({canvasContext:canvas.getContext('2d'),viewport,transform:[1,0,0,1,-x*scale,-y*scale]}).promise
 return canvas.toBuffer('image/png')
}
