import answerKey from './trivia-answer-key.json';

export const triviaPassingPercent=50;
export type TriviaKey={question:string;answer:string;groups:string[][];required:number;originalQuestion?:string;priorQuestions?:string[];source?:string};
export type TriviaGrade={matched:number;required:number;percent:number;passed:boolean;expected:string};
const keysByCard=new Map<number,TriviaKey[]>(answerKey.map(card=>[card.id,card.questions]));
export function triviaKeyFor(cardId:number,question:string|null|undefined):TriviaKey|undefined{
 return keysByCard.get(cardId)?.find(key=>key.question===question);
}
export function revisedTriviaKeyFor(cardId:number,question:string|null|undefined):TriviaKey|undefined{
 return keysByCard.get(cardId)?.find(key=>!!question&&(key.originalQuestion===question||key.priorQuestions?.includes(question)));
}
export function getTriviaKeys(cardId:number):readonly TriviaKey[]{return keysByCard.get(cardId)??[];}
const small:Record<string,number>={zero:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,sixteen:16,seventeen:17,eighteen:18,nineteen:19,twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90};
const ordinals:Record<string,number>={first:1,second:2,third:3,fourth:4,fifth:5,sixth:6,seventh:7,eighth:8,ninth:9,tenth:10,eleventh:11,twelfth:12,thirteenth:13,fourteenth:14,fifteenth:15,sixteenth:16,seventeenth:17,eighteenth:18,nineteenth:19,twentieth:20,thirtieth:30,fortieth:40,fiftieth:50,sixtieth:60,seventieth:70,eightieth:80,ninetieth:90};
const scales:Record<string,number>={hundred:100,thousand:1000,million:1000000,billion:1000000000};
const tokens=(s:string)=>s.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/(?<=\d),(?=\d{3}(?:\D|$))/g,'').replace(/[’']/g,'').match(/\d+(?:\.\d+)?(?:st|nd|rd|th)?|[a-z]+/g)??[];
// Keep original words for name matching; numeric candidates also understand
// written numbers, ordinals, and common decimals / fractions.
type Hit={start:number;end:number;quality:number;group:number};
type NumberHit={start:number;end:number;value:number};
function numericCandidates(words:string[]):NumberHit[]{
 const result:NumberHit[]=[];
 for(let start=0;start<words.length;start++){
  const first=words[start];
  if(/^\d/.test(first)){
   const value=parseFloat(first);
   result.push({start,end:start+1,value});
   if(scales[words[start+1]]){result.push({start,end:start+2,value:value*scales[words[start+1]]});start++;}
   continue;
  }
  if(first in ordinals){result.push({start,end:start+1,value:ordinals[first]});continue;}
  if(!(first in small))continue;
  // Spoken years such as nineteen eighty-four and twenty twenty-five.
  if((small[first]===19||small[first]===20)&&((small[words[start+1]]??0)>=20||words[start+1]==='oh')){
   let end=start+2,part=small[words[start+1]]??0;
   if(small[words[end]]!==undefined&&small[words[end]]<10){part+=small[words[end]];end++;}
   result.push({start,end,value:small[first]*100+part});start=end-1;continue;
  }
  let subtotal=0,total=0,end=start,seen=false;
  while(end<words.length&&end<start+12){
   const w=words[end];
   if(w in small||w in ordinals){
    const n=small[w]??ordinals[w];
    // Adjacent unit words are separate list items, not a combined number.
    if(seen&&subtotal%100>0&&subtotal%100<20&&n<20)break;
    subtotal+=n;seen=true;end++;
    if(w in ordinals)break;
   }else if(w==='hundred'&&seen){subtotal=(subtotal||1)*100;end++;}
   else if(w in scales&&seen){total+=(subtotal||1)*scales[w];subtotal=0;end++;}
   else if(w==='and'&&seen&&((words[end+1]??'') in small||words[end+1]==='a'||words[end+1]==='half')){
    if(subtotal<100&&total===0&&words[end+1]!=='a'&&words[end+1]!=='half')break;
    end++;
   }else if(w==='a'&&words[end+1]==='half'){subtotal+=.5;end+=2;break;}
   else if(w==='half'){subtotal+=.5;end++;break;}
   else if(w==='point'&&(words[end+1]??'') in small){
    let fraction='',j=end+1;while(j<words.length&&small[words[j]]!==undefined&&small[words[j]]<10){fraction+=small[words[j]];j++;}
    if(fraction){subtotal+=Number('0.'+fraction);end=j;if(scales[words[j]]){total+=(subtotal||1)*scales[words[j]];subtotal=0;end++;}}break;
   }else break;
  }
  if(seen&&end>start){result.push({start,end,value:subtotal+total});start=end-1;}
 }
 return result;
}
function editDistance(a:string,b:string){
 let prev=Array.from({length:b.length+1},(_,i)=>i);
 for(let i=1;i<=a.length;i++){
  const next=[i];
  for(let j=1;j<=b.length;j++)next[j]=Math.min(prev[j]+1,next[j-1]+1,prev[j-1]+Number(a[i-1]!==b[j-1]));
  prev=next;
 }
 return prev[b.length];
}
const smallWords=new Set(['the','and','a','of','in','at','on','is','to','an','for']);
function wordQuality(w:string,a:string):number{
 if(w===a)return 3;
 if(a.length>=4&&a.length===w.length&&/^[a-z]+$/.test(a)){for(let i=0;i<a.length-1;i++)if(w===a.slice(0,i)+a[i+1]+a[i]+a.slice(i+2))return 2;}
 if(a.length>=4&&(w===a+'s'||w+'s'===a||w===a+'es'||w+'es'===a))return 2;
 // Bounded typo tolerance, not fuzzy guessing on short names, initials or numbers.
 if(a.length>=5&&w.length>=5&&/^[a-z]+$/.test(a)&&/^[a-z]+$/.test(w)&&!smallWords.has(a)){
  const max=a.length>=9?2:1;
  if(Math.abs(a.length-w.length)<=max&&editDistance(w,a)<=max)return 1;
 }
 return 0;
}
const negating=new Set(['not','never','no','isnt','wasnt','arent','werent','dont','didnt','doesnt']);
function negated(words:string[],start:number,alias:string){
 if(/^(no|not|never|false)(\b|$)/.test(alias))return false;
 return start>0&&negating.has(words[start-1])||start>1&&negating.has(words[start-2])&&smallWords.has(words[start-1]);
}
export function gradeTriviaAnswer(key:TriviaKey,response:string):TriviaGrade{
 const words=tokens(response),numbers=numericCandidates(words),hits:Hit[]=[];
 if(/^(?:no idea|i (?:dont|do not) know|idk|unsure|not sure|pass|skip)$/.test(words.join(' ')))return {matched:0,required:key.required,percent:0,passed:false,expected:key.answer};
 for(const [group,variants] of key.groups.entries())for(const variant of variants){
  if(variant.startsWith('@')){
   const [lower,upper]=variant.slice(1).split('..').map(Number),hi=upper??lower;
   for(const hit of numbers)if(hit.value>=lower&&hit.value<=hi&&!negated(words,hit.start,variant)){
    hits.push({...hit,quality:4,group});
   }
   continue;
  }
  const alias=tokens(variant);if(!alias.length)continue;
  for(let start=0;start+alias.length<=words.length;start++){
   if(negated(words,start,variant))continue;
   let quality=0,ok=true;
   for(let j=0;j<alias.length;j++){const q=wordQuality(words[start+j],alias[j]);if(!q){ok=false;break;}quality+=q;}
   if(ok)hits.push({start,end:start+alias.length,quality,group});
  }
 }
 // Prefer complete, exact and longer expressions. Each distinct matched
 // answer can earn credit only once; repeated words and overlapping names
 // such as "Woodward Park City" cannot count as multiple ski resorts.
 hits.sort((a,b)=>(b.end-b.start)-(a.end-a.start)||b.quality-a.quality||a.start-b.start);
 const used=new Set<number>(),matchedGroups=new Set<number>();
 for(const h of hits){
  if(matchedGroups.has(h.group)||Array.from({length:h.end-h.start},(_,i)=>h.start+i).some(i=>used.has(i)))continue;
  matchedGroups.add(h.group);for(let i=h.start;i<h.end;i++)used.add(i);
 }
 const matched=Math.min(key.required,matchedGroups.size),required=key.required,percent=Math.round(matched*100/required);
 return {matched,required,percent,passed:matched*2>=required,expected:key.answer};
}
