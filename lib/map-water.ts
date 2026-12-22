import {projectRoadPoint} from './game';
import lakeMeadShoreline from './lake-mead-shoreline.json';
import greatSaltLake from './great-salt-lake-shoreline.json';
import sevierLake from './sevier-lake.json';
import flamingGorgeShoreline from './flaming-gorge-shoreline.json';

const centers: {name:string; center:[number,number]; words:string[]}[] = [
  {name:'Great Salt Lake',center:greatSaltLake.labelCenter as [number,number],words:['GREAT','SALT LAKE']},
  {name:'Utah Lake',center:[-111.78,40.19],words:['UTAH','LAKE']},
  {name:'Bear Lake',center:[-111.33,41.99],words:['BEAR','LAKE']},
  {name:flamingGorgeShoreline.name,center:flamingGorgeShoreline.labelCenter as [number,number],words:['FLAMING','GORGE']},
  {name:lakeMeadShoreline.name,center:lakeMeadShoreline.labelCenter as [number,number],words:['LAKE','MEAD']},
  {name:'Lake Powell',center:[-111.294979,37.056938],words:['LAKE','POWELL']},
  {name:'Sevier Lake',center:sevierLake.labelCenter as [number,number],words:['SEVIER','LAKE']},
];

export const lakeLabelPositions=centers.map(({name,center,words})=>({name,words,...projectRoadPoint(center)}));
