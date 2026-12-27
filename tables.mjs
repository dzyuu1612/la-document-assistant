// PDF content streams can store text column-by-column, even on rotated pages.
// Only reconstruct grids with strong alignment evidence. Otherwise preserve
// PDF.js reading order, including paragraph breaks.
export function tableText(page,items){
 const view=page.getViewport({scale:1})
 const cells=[]
 for(const item of items){
  if(!item.str?.trim())continue
  const [x,y]=view.convertToViewportPoint(item.transform[4],item.transform[5])
  cells.push({x,y,end:x+item.width,text:item.str.trim()})
 }
 if(cells.length<24)return
 cells.sort((a,b)=>a.y-b.y)
 const lines=[]
 for(const cell of cells){
  if(!lines.length||cell.y-lines.at(-1)[0].y>2.4)lines.push([])
  lines.at(-1).push(cell)
 }
 for(const line of lines)line.sort((a,b)=>a.x-b.x)
 const text=line=>line.map(c=>c.text).join(' ')
 const serial=lines.findIndex(line=>line.length>=5&&/^(?:serial|no\.?|stt)$/i.test(line[0].text))
 if(serial>=0){
  const left=lines[serial][0].x
  const starts=lines.map((line,i)=>i>serial&&Math.abs(line[0].x-left)<3&&/^\d+$/.test(line[0].text)&&line.length>=4?i:-1).filter(i=>i>=0)
  if(starts.length>=2 && lines[starts[0]].length<=64){
   const columns=lines[starts[0]].map(c=>c.x).filter(x=>starts.filter(i=>lines[i].some(c=>Math.abs(x-c.x)<3)).length>=starts.length*.6)
   if(columns.length<5)return
   function row(from,to){
    const values=columns.map(()=>[])
    for(const line of lines.slice(from,to)){
     const parts=columns.map(()=>[])
     for(const cell of line){
      const index=Math.max(0,columns.findLastIndex(x=>cell.x>=x-3))
      parts[index].push(cell.text)
     }
     parts.forEach((part,i)=>{if(part.length)values[i].push(part.join(' '))})
    }
    return values.map((parts,i)=>{
     const paired=parts.length>1 && (parts.every(part=>/^[0-9,.]+$/.test(part)) ||
       (values[i-1]?.length===parts.length && values[i-1].every(part=>/^[0-9,.]+$/.test(part))))
     return parts.join(paired?' / ':' ')
    }).join(' | ')
   }
   const tail=lines.at(-1)
   const footer=tail.length===1&&/^\d+$/.test(tail[0].text)
   const end=lines.length-Number(footer)
   return [...lines.slice(0,serial).map(text),row(serial,starts[0]),...starts.map((start,i)=>row(start,starts[i+1]??end)),...(footer?[text(tail)]:[])].join('\n')
  }
 }
 // Aligned numeric series often have a trailing group of chart labels.
 const numeric=lines.filter(line=>line.filter(c=>/^\d+[.,]\d+$/.test(c.text)).length>=3)
 if(numeric.length<6)return
 const alignment=new Map()
 for(const line of numeric){
  for(const c of line)if(/^\d+[.,]\d+$/.test(c.text)){
   const key=Math.round(c.end/5)
   alignment.set(key,(alignment.get(key)||0)+1)
  }
 }
 if([...alignment.values()].filter(n=>n>=numeric.length*.45).length<3)return
 return lines.map(line=>line.map((c,i)=>(i===0?'':c.x-line[i-1].end>9?' | ':' ')+c.text).join('')).join('\n')
}
