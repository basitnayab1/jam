import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
const source=await readFile(new URL('../dist/watch-guide.js',import.meta.url),'utf8');
function player(query='',ready=true){
  const listeners={},linkListeners={},status={textContent:''};
  const video={duration:24,currentTime:0,readyState:ready?4:0,plays:0,addEventListener(name,callback){listeners[name]=callback;},play(){this.plays++;return Promise.resolve();}};
  const link={dataset:{watchTime:'12'},textContent:'00:12 Consider the 8K option',addEventListener(name,callback){linkListeners[name]=callback;}};
  vm.runInNewContext(source,{URL,Number,window:{location:{href:'https://www.quicktvpakage.uk/guides/choose-your-package/'+query}},document:{querySelector:selector=>selector==='[data-watch-video]'?video:status,querySelectorAll:()=>[link]}});
  return {video,link,status,metadata(){video.readyState=4;listeners.loadedmetadata?.();},click(modifiers={}){const event={button:0,...modifiers,preventDefault(){event.prevented=true;}};linkListeners.click(event);return event;}};
}
const loaded=player('?t=18');assert.equal(loaded.video.currentTime,18,'Deep link seeks after metadata is available');
const delayed=player('?t=6',false);assert.equal(delayed.video.currentTime,0);delayed.metadata();assert.equal(delayed.video.currentTime,6,'Metadata arrival applies the initial deep link');
for(const query of ['?t=-1','?t=abc','?t=12.5','?t=Infinity'])assert.equal(player(query).video.currentTime,0,'Invalid time ignored: '+query);
assert.equal(player('?t=99999').video.currentTime,23.9,'Oversized time is clamped inside the media duration');
const chapter=player();assert(chapter.click().prevented);assert.equal(chapter.video.currentTime,12);assert.equal(chapter.video.plays,1);assert(chapter.status.textContent.includes('00:12'));
const modified=player();assert(!modified.click({ctrlKey:true}).prevented,'Modified clicks retain normal link behaviour');assert.equal(modified.video.currentTime,0);
const unavailable=player('',false);unavailable.video.duration=NaN;assert(!unavailable.click().prevented,'Before metadata, normal navigation remains available');
console.log('PASS watch guide: deep links, metadata timing, invalid values, bounds, chapter playback and normal link fallback');
