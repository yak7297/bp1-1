import fs from 'node:fs';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
const source=fs.readFileSync(fileURLToPath(new URL('../js/main.js', import.meta.url)),'utf8');
class Element {
  textContent=''; innerHTML=''; value=''; hidden=false; attrs={}; dataset={}; handlers={}; listenerCounts={}; classes=new Set(); parent=null; id='';
  classList={toggle:(c,on)=>{const value=on??!this.classes.has(c);value?this.classes.add(c):this.classes.delete(c);return value;},add:(c)=>this.classes.add(c),remove:(c)=>this.classes.delete(c)};
  addEventListener(type,handler){this.handlers[type]=handler;this.listenerCounts[type]=(this.listenerCounts[type]||0)+1;}
  closest(selector){return this.id===selector?this:this.parent?.closest(selector)??null;}
  contains(child){return child===this || Boolean(child?.parent && this.contains(child.parent));}
  setAttribute(k,v){this.attrs[k]=v;}
  getAttribute(k){return this.attrs[k];}
  focus(){this.focused=true;}
}
const mount=async(fetcher,saved='light')=>{
  const elements=new Map();const get=(id)=>{if(!elements.has(id)){const element=new Element();element.id=id;elements.set(id,element);if(id==='#retry-projects')element.parent=get('#project-status');}return elements.get(id);};
  const storage=new Map([['dohyeon-portfolio-theme',saved]]);
  const context=vm.createContext({document:{querySelector:get,querySelectorAll:()=>[],documentElement:get('html'),addEventListener(){}},window:{matchMedia:()=>({matches:false,addEventListener(){}}),addEventListener(){},scrollY:0,setTimeout,clearTimeout},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},fetch:fetcher,AbortController,Element,console});
  vm.runInContext(source,context); await new Promise(r=>setTimeout(r,5));return {get,context,storage};
};
let count=0;
const test=async(name,fn)=>{await fn();count++;console.log('PASS '+name);};
await test('API 요청 중 로딩 표시',async()=>{const {get}=await mount(()=>new Promise(()=>{}));assert.match(get('#project-status').textContent,/로딩/);assert.equal(get('#project-grid').attrs['aria-busy'],'true');});
await test('성공 카드, 외부 데이터 이스케이프, 저장소 URL',async()=>{const {get}=await mount(async()=>({ok:true,json:async()=>[{name:'demo',description:'<img onerror=bad>',language:'JS',stargazers_count:2}]}));assert.match(get('#project-grid').innerHTML,/github.com\/yak7297\/demo/);assert.match(get('#project-grid').innerHTML,/&lt;img onerror=bad&gt;/);assert.equal(get('#project-grid').attrs['aria-busy'],'false');});
await test('빈 API 응답 표시',async()=>{const {get}=await mount(async()=>({ok:true,json:async()=>[]}));assert.match(get('#project-status').textContent,/표시할 프로젝트가 없습니다/);});
for(const status of [403,429,500]) await test(`HTTP ${status} 오류와 재시도 복구`,async()=>{let calls=0;const {get}=await mount(async()=>++calls===1?{ok:false,status}:{ok:true,json:async()=>[{name:'recovered'}]});assert.match(get('#project-status').innerHTML,/프로젝트를 불러올 수 없습니다/);if(status!==500)assert.match(get('#project-status').innerHTML,/한도/);await get('#project-status').handlers.click({target:get('#retry-projects')});assert.match(get('#project-grid').innerHTML,/recovered/);});
await test('네트워크 실패 처리',async()=>{const {get}=await mount(async()=>{throw Error('offline');});assert.match(get('#project-status').innerHTML,/offline/);});
await test('잘못된 API 데이터 형식 처리',async()=>{const {get}=await mount(async()=>({ok:true,json:async()=>({message:'invalid'})}));assert.match(get('#project-status').innerHTML,/형식/);});
await test('저장된 다크 모드 복원 및 전환 저장',async()=>{const {get,storage}=await mount(async()=>({ok:true,json:async()=>[]}),'dark');assert.equal(get('html').dataset.theme,'dark');get('#theme-toggle').handlers.click();assert.equal(get('html').dataset.theme,'light');assert.equal(storage.get('dohyeon-portfolio-theme'),'light');});
await test('메뉴 두 번 클릭 시 열림과 닫힘',async()=>{const {get}=await mount(async()=>({ok:true,json:async()=>[]}));get('#menu-toggle').handlers.click();assert.equal(get('#menu-toggle').attrs['aria-expanded'],'true');get('#menu-toggle').handlers.click();assert.equal(get('#menu-toggle').attrs['aria-expanded'],'false');});
await test('빈 폼과 공백만 있는 폼 제출 차단',async()=>{const {get}=await mount(async()=>({ok:true,json:async()=>[]}));get('#name').value='   ';let prevented=false;get('#contact-form').handlers.submit({preventDefault(){prevented=true;}});assert(prevented);assert.match(get('#name-error').textContent,/입력/);assert.equal(get('#email').attrs['aria-invalid'],'true');assert.equal(get('#form-status').textContent,'');});
await test('이메일 오류 및 정상 입력 후 성공 안내',async()=>{const {get}=await mount(async()=>({ok:true,json:async()=>[]}));get('#name').value='테스트';get('#message').value='테스트 메시지';get('#email').value='invalid';get('#contact-form').handlers.submit({preventDefault(){}});assert.match(get('#email-error').textContent,/형식/);get('#email').value='test@example.com';get('#contact-form').handlers.submit({preventDefault(){}});assert.match(get('#form-status').textContent,/완료/);get('#message').handlers.input({target:{value:''}});assert.equal(get('#form-status').textContent,'');assert.match(get('#message-error').textContent,/입력/);});
await test('filter로 비공개·보관 저장소 제외 및 원래 순서 유지',async()=>{
  const repos=[{name:'first',private:false,archived:false},{name:'secret',private:true,archived:false},{name:'old',private:false,archived:true},{name:'last',private:false,archived:false}];
  const {get}=await mount(async()=>({ok:true,json:async()=>repos}));
  const html=get('#project-grid').innerHTML;
  assert.match(html,/first/);assert.match(html,/last/);assert(!html.includes('secret'));assert(!html.includes('/old'));
  assert(html.indexOf('first')<html.indexOf('last'));
  assert.equal(repos.length,4);
});
await test('filter 후 모든 항목이 제외되면 빈 상태 표시',async()=>{
  const {get}=await mount(async()=>({ok:true,json:async()=>[{name:'old',private:false,archived:true}]}));
  assert.match(get('#project-status').textContent,/표시할 프로젝트가 없습니다/);
  assert.equal(get('#project-grid').innerHTML,'');
});
await test('위임 컨테이너의 일반 문구와 외부 버튼 클릭 무시',async()=>{
  let calls=0;const {get}=await mount(async()=>{calls++;return {ok:false,status:500};});
  const unrelated=new Element();unrelated.parent=get('#project-status');
  await get('#project-status').handlers.click({target:unrelated});
  const outside=new Element();outside.id='#retry-projects';
  await get('#project-status').handlers.click({target:outside});
  await get('#project-status').handlers.click({target:null});
  assert.equal(calls,1);
});
await test('재시도 버튼 자식 클릭과 반복 오류에도 위임 리스너 한 개 유지',async()=>{
  let calls=0;const {get}=await mount(async()=>++calls<3?{ok:false,status:500}:{ok:true,json:async()=>[{name:'recovered'}]});
  const child=new Element();child.parent=get('#retry-projects');
  await get('#project-status').handlers.click({target:child});
  assert.equal(calls,2);assert.match(get('#project-status').innerHTML,/다시 시도/);
  await get('#project-status').handlers.click({target:child});
  assert.equal(calls,3);assert.match(get('#project-grid').innerHTML,/recovered/);
  assert.equal(get('#project-status').listenerCounts.click,1);
  assert.equal(get('#retry-projects').handlers.click,undefined);
});
console.log(`${count} tests passed`);
// 위 로딩 테스트의 미완료 fetch가 가진 timeout을 기다리지 않는다.
process.exit(0);
