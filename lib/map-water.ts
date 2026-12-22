import {projectRoadPoint} from './game';

const centers: {name:string; center:[number,number]; words:string[]}[] = [
  {name:'Great Salt Lake',center:[-112.57,41.19],words:['GREAT','SALT LAKE']},
  {name:'Utah Lake',center:[-111.78,40.19],words:['UTAH','LAKE']},
  {name:'Bear Lake',center:[-111.33,41.99],words:['BEAR','LAKE']},
  {name:'Lake Powell',center:[-111.294979,37.056938],words:['LAKE','POWELL']},
  {name:'Sevier Lake',center:[-112.98,39.10],words:['SEVIER','LAKE']},
];

export const lakeLabelPositions=centers.map(({name,center,words})=>({name,words,...projectRoadPoint(center)}));
