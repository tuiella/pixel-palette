'use strict';
let outlineMask=null;
document.querySelector('#stage').insertAdjacentHTML('beforebegin',`<div class="toolbar"><button id="selectOutline">외곽선 선택</button><label>안쪽 두께 <input id="outlineWidth" type="number" min="1" max="16" value="1"> px</label><label><input id="outlineHoles" type="checkbox"> 내부 구멍 테두리 포함</label><button id="clearOutline">외곽선 제한 해제</button></div><p class="hint">투명 배경과 맞닿은 윤곽을 선택합니다. 색의 밝기와 관계없이 선택하며, 같은 색의 내부 픽셀은 보호합니다. 사각형 영역과 함께 사용할 수 있습니다.</p>`);
const rectangleOnly=inRect;
inRect=function(x,y){return rectangleOnly(x,y)&&(!outlineMask||outlineMask[y*w+x]===1)};
// Flood exterior transparency with four-neighbor connectivity, then walk inward.
function computeOutline(data,width,height,thickness,includeHoles){
 const pw=width+2,ph=height+2,size=pw*ph,outside=new Uint8Array(size),queue=new Int32Array(size);let head=0,tail=0;
 const transparent=(x,y)=>x===0||y===0||x===pw-1||y===ph-1||data[((y-1)*width+x-1)*4+3]===0;
 outside[0]=1;queue[tail++]=0;
 while(head<tail){const p=queue[head++],x=p%pw,y=Math.floor(p/pw);for(const [dx,dy]of [[-1,0],[1,0],[0,-1],[0,1]]){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=pw||ny>=ph)continue;const n=ny*pw+nx;if(!outside[n]&&transparent(nx,ny)){outside[n]=1;queue[tail++]=n}}}
 const mask=new Uint8Array(width*height),dist=new Uint8Array(width*height),q=new Int32Array(width*height);head=0;tail=0;
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){const i=y*width+x;if(!data[i*4+3])continue;const p=(y+1)*pw+x+1;let edge=false;for(const d of [-1,1,-pw,pw]){const n=p+d;if(outside[n]||(includeHoles&&transparent(n%pw,Math.floor(n/pw))))edge=true}if(edge){mask[i]=1;dist[i]=1;q[tail++]=i}}
 while(head<tail){const i=q[head++];if(dist[i]>=thickness)continue;const x=i%width,y=Math.floor(i/width);for(const [dx,dy]of [[-1,0],[1,0],[0,-1],[0,1]]){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=width||ny>=height)continue;const n=ny*width+nx;if(!dist[n]&&data[n*4+3]){mask[n]=1;dist[n]=dist[i]+1;q[tail++]=n}}}
 return mask;
}
function selectOutline(){if(!pixels)return;const thickness=Math.max(1,Math.min(16,Math.floor(Number($('outlineWidth').value)||1)));$('outlineWidth').value=thickness;outlineMask=computeOutline(pixels,w,h,thickness,$('outlineHoles').checked);clearRecommendations();selected.clear();for(let i=0;i<w*h;i++)if(inRect(i%w,Math.floor(i/w))&&pixels[i*4+3])selected.add(key(...pixels.subarray(i*4,i*4+3)));$('highlight').checked=true;$('preview').checked=false;palette();render();tell(`外곽선 ${affected()}픽셀 선택 · 대표색을 정해 합치세요.`.replace('外','외'))}
$('selectOutline').onclick=selectOutline;$('clearOutline').onclick=()=>{outlineMask=null;clearRecommendations();selected.clear();palette();render();tell('외곽선 제한을 해제했습니다.')};
for(const id of ['outlineWidth','outlineHoles'])$(id).onchange=()=>{if(outlineMask)selectOutline()};
const resetBeforeOutline=resetTimeline;resetTimeline=function(){outlineMask=null;resetBeforeOutline()};
const renderBeforeOutline=render;render=function(){renderBeforeOutline();if(outlineMask)$('region').textContent+=' · 외곽선 안쪽 '+$('outlineWidth').value+'px로 제한';$('clearOutline').disabled=!outlineMask};
const clearBeforeOutline=$('clearRect').onclick;$('clearRect').onclick=()=>{outlineMask=null;clearBeforeOutline()};
