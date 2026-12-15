import type { ProductImage } from './types';
const MAP: [RegExp,string][] = [
 [/skeleton.*jacket/,'skeleton-jacket'],[/wave.*blue/,'wave-blue'],[/wave.*black/,'wave-black'],
 [/wing/,'wing-jacket'],[/spider-web/,'spider-web-jeans'],[/floral/,'floral-jeans'],[/swirl/,'swirl-jeans'],
 [/skeleton.*jean/,'skeleton-jeans'],[/spider.*jean/,'spider-jeans'],
 [/skeleton.*tee|skeleton-white/,'skeleton-white-tee'],[/spider.*tee/,'spider-tee'],
 [/chrome-globe/,'chrome-globe-tee'],[/robotic-god/,'robotic-god-tee'],[/silent-void/,'silent-void-tee'],
];
export function fullframeImages(slug:string,name:string):ProductImage[]|null{
 const hit=MAP.find(([re])=>re.test(slug)); if(!hit) return null;
 const k=hit[1];
 return [
  {url:`/fullframe/${k}-front`,alt:`${name} front`},
  {url:`/fullframe/${k}-back`,alt:`${name} back`},
  {url:`/fullframe/${k}-back#detail`,alt:`${name} detail`},
  {url:`/fullframe/${k}-front#tag`,alt:`${name} neck tag`},
 ];
}
