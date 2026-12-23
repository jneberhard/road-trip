import cedarI15Mainline from './cedar-i15-mainline.json';
import utahCountyCorridor from './utah-county-corridor.json';
import templeSquareNorth from './temple-square-north.json';
import moabShared from './moab-shared-corridor.json';
import sr95Shared from './sr95-shared-corridor.json';
import ogdenCorridor from './ogden-corridor.json';
import goosenecksAccess from './goosenecks-us163.json';
import greatBasinAccess from './great-basin-access.json';
import sr95Audit from './sr95-board-spans.json';
import sr73CampFloyd from './sr73-camp-floyd.json';
import us191Audit from './us191-board-spans.json';
import azShortcut from './az-us160-shortcut.json';
import maladThrough from './malad-i15-through.json';
import sr30Actual from './sr30-real-junction.json';
import slcBelt from './slc-i215-belt.json';
import slcBangerter from './slc-bangerter.json';
import downtownMainline from './slc-downtown-mainline.json';
import centralInterstates from './central-interstate-mainlines.json';
import sr28Gunnison from './sr28-gunnison.json';
import cards from './cards.json';
import {gradeTriviaAnswer,getTriviaKeys,revisedTriviaKeyFor,triviaKeyFor,type TriviaGrade} from './trivia-grading';
import {scenarioCards,type ScenarioEffect} from './scenarios';
import roadMap from './road-map-data.json';
import goldenSpikeAccess from './golden-spike-access.json';
import goblinValleyAccess from './goblin-valley-access.json';
import starvationAccess from './starvation-reservoir-access.json';
import scofieldAccess from './scofield-reservoir-access.json';
import mesquiteLasVegas from './mesquite-las-vegas.json';
import i70Colorado from './i70-colorado.json';
import i84IdahoExtension from './i84-idaho-extension.json';
import bonnevilleAccess from './bonneville-access.json';
import hallsCrossingAccess from './halls-crossing-access.json';
import bearLakeShoreline from './bear-lake-shoreline.json';
import greatSaltLakeShoreline from './great-salt-lake-shoreline.json';
import lakePowellShoreline from './lake-powell-shoreline.json';
import lakeMeadShoreline from './lake-mead-shoreline.json';
import sanJuanRiver from './san-juan-river.json';
import coloradoRiver from './colorado-river.json';
import greenRiver from './green-river.json';
import flamingGorgeShoreline from './flaming-gorge-shoreline.json';
import canyonlandsNeedles from './canyonlands-needles.json';
import flamingGorgeI80 from './flaming-gorge-i80.json';
import priceRiver from './price-river.json';
import sevierRiver from './sevier-river.json';
import sevierLake from './sevier-lake.json';
import interstateBoardSpans from './interstate-board-spans.json';
import santaquinGoshenUS6 from './santaquin-goshen-us6.json';
import verifiedRoadLinks from './verified-road-links.json';
import blackDotNumberIds from './black-dot-number-ids.json';
import nineMileCanyonSpur from './nine-mile-canyon-spur.json';
import evanstonBearLakeRoad from './evanston-bear-lake-road.json';
export type Road = 'Freeway' | 'Highway' | 'State road' | 'County road';
export type StopType='easy'|'hard'|'education';
export type StopMix=Record<StopType,number>;
export const defaultStopMix:StopMix={easy:2,hard:1,education:0};
export const colors = ['#d85535','#277a96','#d49a23','#7b5da5','#329568','#d25c8e','#4a64c1','#745343'];
// Hubs are plotted from real-world coordinates and the road network is bundled locally.
const sourceHubs = [
 ['salt-lake-city','Salt Lake City',347,263],['ogden','Ogden',376,171],['logan','Logan',416,89],['bear-lake','Bear Lake',475,40],
 ['west-wendover','West Wendover, NV',37,285],['park-valley','Park Valley',145,238],['oasis','Oasis, NV',78,409],['park-city','Park City',458,322],['heber-city','Heber City',519,346],['vernal','Vernal',796,254],
 ['provo','Provo',443,414],['nephi','Nephi',405,550],['delta','Delta',274,614],['price','Price',573,549],
 ['green-river','Green River',703,665],['moab','Moab',795,769],['arches','Arches - NP',819,747],['canyonlands','Canyonlands',712,790],
 ['richfield','Richfield',401,714],['torrey','Torrey',472,800],['bryce-canyon','Bryce Canyon',361,947],['cedar-city','Cedar City',231,973],
 ['zion','Springdale / Zion',143,1039],['st-george','St. George',168,1077],['kanab','Kanab',342,1046],['monument-valley','Monument Valley',781,1030],
 ['blanding','Blanding',751,970],['goblin-valley','Goblin Valley',599,698],['flaming-gorge','Flaming Gorge',683,168],['evanston','Evanston, WY',558,166],
 ['fillmore','Fillmore',340,819],['bluff','Bluff',748,1022],
 ['brigham-city','Brigham City',374,142],['tremonton','Tremonton',358,91],['i84-idaho-border','I-84 · Idaho line',334,24],['i84-sr30-junction','I-84 / SR-30',290,53],['malad-city','Malad City, ID',385,66],['pocatello','Pocatello, ID',400,116],['preston','Preston, ID',355,55],['garden-city','Garden City',425,96],
 ['coalville','Coalville',517,257],['echo','Echo',503,232],['rock-springs','Rock Springs, WY',827,167],['tooele','Tooele',261,329],
 ['grantsville','Grantsville',236,349],['farmington','Farmington',364,220],['kaysville','Kaysville',373,205],['layton','Layton',377,190],
 ['antelope-island','Antelope Island',305,205],['slc-airport','Salt Lake City Airport',340,239],['sandy','Sandy',352,295],['draper','Draper',359,315],
 ['lehi','Lehi',385,350],['orem','Orem',433,390],['spanish-fork','Spanish Fork',438,438],['payson','Payson',418,470],['yuba-i15-exit','Yuba Lake · I-15 Exit 202',324,577],
 ['scipio','Scipio',342,620],['salina','Salina',415,678],['ephraim','Ephraim',393,640],['manti','Manti',404,658],['thistle','Thistle Junction',454,485],
 ['cove-fort','Cove Fort',289,754],['beaver','Beaver',269,840],['milford','Milford',204,811],['parowan','Parowan',230,927],
 ['panguitch','Panguitch',305,919],['escalante','Escalante',434,917],['boulder','Boulder',462,888],['hanksville','Hanksville',525,789],
 ['loa','Loa',434,778],['cisco','Cisco',847,684],['monticello','Monticello',782,988],['cortez','Cortez, CO',858,1024],
 ['page','Page, AZ',691,1069],['grand-canyon','Grand Canyon North Rim, AZ',488,1040],['grand-canyon-south-rim','Grand Canyon South Rim, AZ',495,1080],['jacob-lake','Jacob Lake, AZ',468,967],['baker','Road Junction',89,1030],['ely','Ely, NV',102,712],
 ['mesquite','Mesquite, NV',127,1081],['hurricane','Hurricane',154,1056],['enterprise','Enterprise',105,1025],
 ['fairfield','Fairfield',303,376],['goshen','Goshen',350,453],['vernon','Vernon',275,491],['dugway','Dugway',191,423],['jericho','Jericho',322,557],
 ['scofield','Scofield',472,565],['duchesne','Duchesne',621,444],['roosevelt','Roosevelt',684,385],['myton','Myton',646,418],
 ['dinosaur','Dinosaur, CO',839,291],['mountain-view','Mountain View, WY',643,199],['manila','Manila',643,219],['dutch-john','Dutch John',798,250],
 ['halls-crossing','Halls Crossing',561,987],['natural-bridges','Natural Bridges',722,991],
 ['four-corners','Four Corners',794,1071],['kayenta','Kayenta, AZ',819,1082],
 ['cannonville','Cannonville',337,933],['circleville','Circleville',287,875],
 ['simpson-springs','Simpson Springs',229,430],['topaz-mountain','Topaz Mountain',263,681],
 ['soldier-hollow','Soldier Hollow',508,372],['mirror-lake','Mirror Lake Highway',553,307],['snowbird','Snowbird',373,299],['living-planet-aquarium','Living Planet Aquarium',359,310],
 ['cherry-hill','Cherry Hill',371,190],['golden-spike','Golden Spike',303,123],['dinosaur-nm','Dinosaur - NM',807,269],['little-sahara','Little Sahara',291,579],
 ['nine-mile-canyon','Nine Mile Canyon',622,513],['fremont-indian','Fremont Indian - SP',375,725],['meadow','Meadow',298,863],['cedar-breaks','Cedar Breaks - NM',228,946],
 ['mountain-meadows','Mountain Meadows',136,1015],['snow-canyon','Snow Canyon',138,1060],['coral-pink-sand-dunes','Coral Pink Sand Dunes',313,1040],
 ['the-wave','The Wave',343,1058],['coyote-gulch','Coyote Gulch',424,953],['hole-in-rock','Hole in the Rock',578,956],['dark-canyon','Dark Canyon',700,951],
 ['edge-of-cedars','Edge of the Cedars',766,989],['newspaper-rock','Newspaper Rock',735,975],['valley-of-the-gods','Valley of the Gods',777,1011],['goosenecks','Goosenecks',728,1041],
 ['navajo-mountain','Navajo Mountain',638,1036],['glen-canyon-dam','Glen Canyon Dam',681,1054],['usu','Utah State University',433,74],['uofu','University of Utah',364,231],
 ['weber-state','Weber State University',391,155],['uvu','Utah Valley University',447,385],['byu','Brigham Young University',459,416],['snow-college','Snow College',406,660],
 ['suu','Southern Utah University',248,982],['utah-tech','Utah Tech University',184,1086],
 ['hill-aerospace-museum','Hill Aerospace Museum',405,148],['lagoon','Lagoon',355,204],['hogle-zoo','Hogle Zoo',350,299],['timpanogos-cave','Timpanogos Cave',407,365],
 ['bingham-canyon-mine','Bingham Canyon Mine',296,316],['temple-square','Temple Square',331,251],['this-is-the-place','This Is the Place Heritage Park',371,280],['camp-floyd','Camp Floyd',315,388],
 ['scofield-reservoir','Scofield Reservoir',466,557],['goshen-movie-set','Goshen Movie Set',346,463],['spiral-jetty','Spiral Jetty',239,181],['mount-timpanogos','Mount Timpanogos',421,350],
 ['starvation-reservoir','Starvation Reservoir',650,435],['lava-hot-springs','Lava Hot Springs, ID',390,37],['yuba-state-park','Yuba - SP',320,526],['meadow-lava-tubes','Meadow Lava Tubes',289,866],
 ['capitol-reef','Capitol Reef - NP',453,806],['mesa-verde','Mesa Verde - NP, CO',875,1037],
 ['bears-ears','Bears Ears - NM',719,954],['grand-staircase','Grand Staircase–Escalante',392,938],['fort-kanab','Fort Kanab',357,1056],
 ['rainbow-bridge','Rainbow Bridge - NM',612,1058],['hovenweep','Hovenweep - NM',812,1010],['san-rafael-swell','San Rafael Swell',499,658],
 ['wilberg-mine','Wilberg Mine',470,652],['dead-horse-point','Dead Horse Point',777,757],['utah-fairgrounds','Utah State Fairgrounds',343,266],
 ['bonneville-salt-flats','Bonneville Salt Flats',96,278],['utah-olympic-park','Utah Olympic Park',458,310],['heber-valley-railroad','Heber Valley Railroad',528,354],
 ['las-vegas','Las Vegas, NV',139,1012],
 ['grand-junction','Grand Junction, CO',893,622],
] as const;
const mapPoints = Object.values(roadMap.locations) as [number,number][];
const mapLongitudes = mapPoints.map(([longitude])=>longitude);
const projectLatitudes = mapPoints.map(([,latitude])=>Math.log(Math.tan(Math.PI/4+latitude*Math.PI/360)));
const longitudeMin = Math.min(...mapLongitudes), longitudeMax = Math.max(...mapLongitudes);
const mercatorMin = Math.min(...projectLatitudes), mercatorMax = Math.max(...projectLatitudes);
export function projectRoadPoint([longitude,latitude]:[number,number]){
 const mercatorY=Math.log(Math.tan(Math.PI/4+latitude*Math.PI/360));
 return {x:18+(longitude-longitudeMin)/(longitudeMax-longitudeMin)*884,y:18+(mercatorMax-mercatorY)/(mercatorMax-mercatorMin)*1010};
}
export const hubs=sourceHubs.map(([id,name,oldX,oldY])=>{const point=id==='goblin-valley'?goblinValleyAccess.parkOverlook:id==='i84-idaho-border'?i84IdahoExtension.idahoLine:id==='duchesne'?starvationAccess.turnoff:id==='starvation-reservoir'?starvationAccess.boatRamp:id==='scofield-reservoir'?scofieldAccess.parkAccess:id==='spiral-jetty'?goldenSpikeAccess.spiralParking:id==='golden-spike'?goldenSpikeAccess.goldenVisitor:id==='halls-crossing'?hallsCrossingAccess.terminal:id==='bonneville-salt-flats'?bonnevilleAccess.parking:id==='las-vegas'?mesquiteLasVegas.lasVegas:id==='nine-mile-canyon'?nineMileCanyonSpur.destination:id==='grand-junction'?i70Colorado.grandJunction:(roadMap.locations as Record<string,number[]>)[id];const projected=point?.length===2?projectRoadPoint([point[0],point[1]]):{x:oldX,y:oldY};return [id,name,projected.x,projected.y] as const;});
const boundaryData=(roadMap as unknown as {stateBoundaries:{name:string;rings:[number,number][][]}[]}).stateBoundaries;
export const stateBoundaryShapes=boundaryData.map(state=>({name:state.name,rings:state.rings.map(ring=>ring.map(point=>projectRoadPoint(point)))}));
export const stateLabels=[['NEVADA',[-114.35,39.55]],['IDAHO',[-112.15,42.3]],['WYOMING',[-109.55,41.65]],['COLORADO',[-108.74,38.85]],['ARIZONA',[-111.15,36.12]],['UTAH',[-111.5,39.6]]].map(([name,point])=>({name:name as string, ...projectRoadPoint(point as [number,number])}));
const geoLine=(points:[number,number][])=>points.map(point=>projectRoadPoint(point));
// Generalized landform outlines in lon/lat, positioned against the same projection as roads.
export const lakeShapes=[
 {name:'Bear Lake',rings:bearLakeShoreline.rings},
 {name:flamingGorgeShoreline.name,rings:flamingGorgeShoreline.rings},
 {name:greatSaltLakeShoreline.name,rings:greatSaltLakeShoreline.rings},
 {name:'Lake Powell',rings:lakePowellShoreline.rings},
 {name:lakeMeadShoreline.name,rings:lakeMeadShoreline.rings},
 {name:'Utah Lake',rings:[[[-111.91,40.28],[-111.84,40.34],[-111.75,40.34],[-111.69,40.31],[-111.66,40.23],[-111.68,40.15],[-111.73,40.08],[-111.82,40.07],[-111.89,40.12],[-111.92,40.20],[-111.91,40.28]]]}
];
export const mappedLakes=lakeShapes.map(lake=>({...lake,rings:lake.rings.map(ring=>geoLine(ring.map(([lon,lat])=>[lon,lat])))}));
const landform=(name:string,ring:[number,number][],label:[number,number],angle=0)=>({name,points:geoLine(ring),label:projectRoadPoint(label),angle});
export const mountainShapes=[
 landform('Uinta Mountains',[[-111.72,40.55],[-111.48,40.64],[-111.24,40.72],[-111.02,40.69],[-110.81,40.77],[-110.61,40.79],[-110.41,40.76],[-110.19,40.83],[-109.98,40.89],[-109.75,40.91],[-109.56,40.82],[-109.75,40.72],[-109.98,40.67],[-110.20,40.62],[-110.42,40.63],[-110.64,40.59],[-110.86,40.60],[-111.08,40.55],[-111.31,40.51],[-111.52,40.48],[-111.72,40.55]],[-110.55,40.68],-4),
 landform('Wasatch Range',[[-111.82,41.53],[-111.65,41.39],[-111.66,41.18],[-111.58,40.98],[-111.61,40.78],[-111.53,40.57],[-111.54,40.36],[-111.51,40.16],[-111.58,39.94],[-111.64,39.75],[-111.78,39.68],[-111.78,39.91],[-111.73,40.14],[-111.72,40.35],[-111.78,40.56],[-111.76,40.77],[-111.83,40.97],[-111.81,41.19],[-111.86,41.38],[-111.82,41.53]],[-111.72,40.45],-78),
 landform('Wasatch Plateau',[[-111.46,39.86],[-111.28,39.82],[-111.17,39.61],[-111.10,39.39],[-111.12,39.17],[-111.20,38.98],[-111.32,38.91],[-111.38,39.12],[-111.42,39.34],[-111.49,39.56],[-111.46,39.86]],[-111.29,39.38],-75),
 landform('Pavant Range',[[-112.24,39.73],[-112.11,39.62],[-112.08,39.42],[-112.12,39.22],[-112.23,39.08],[-112.31,39.18],[-112.30,39.40],[-112.27,39.59],[-112.24,39.73]],[-112.19,39.4],-78),
 landform('Tushar Mountains',[[-112.43,38.55],[-112.26,38.58],[-112.08,38.48],[-112.03,38.30],[-112.11,38.14],[-112.26,38.11],[-112.39,38.23],[-112.43,38.39],[-112.43,38.55]],[-112.23,38.35],-20),
];
// Bonneville Salt Flats outline around the Speedway, just north of I-80 and east of the Nevada line.
export const saltFlatsShape=geoLine([[-113.88,40.765],[-113.85,40.79],[-113.80,40.83],[-113.76,40.86],[-113.72,40.88],[-113.70,40.89],[-113.68,40.88],[-113.71,40.86],[-113.73,40.81],[-113.75,40.81],[-113.75,40.775],[-113.78,40.775],[-113.78,40.758],[-113.94,40.755],[-113.92,40.77],[-113.88,40.765]]);
export const riverShapes=[
 {name:sanJuanRiver.name,points:geoLine(sanJuanRiver.coordinates as LonLat[])},
 {name:priceRiver.name,points:geoLine(priceRiver.coordinates as LonLat[])},
 {name:greenRiver.name,points:geoLine(greenRiver.coordinates as LonLat[])},
 {name:coloradoRiver.name,points:geoLine(coloradoRiver.coordinates as LonLat[])},
 {name:sevierRiver.name,points:geoLine(sevierRiver.coordinates as LonLat[])},
];
export const riverLabels=[greenRiver,coloradoRiver,priceRiver,sanJuanRiver,sevierRiver,{name:'Colorado River · Grand Canyon',label:[-113.15,36.25]}].map(river=>({name:river.name,...projectRoadPoint(river.label as LonLat)}));
export const sevierLakeShape=geoLine(sevierLake.rings[0] as LonLat[]);
export const bookCliffsShape=landform('Book Cliffs',[[-110.30,39.28],[-110.28,39.35],[-110.21,39.34],[-110.06,39.35],[-109.82,39.32],[-109.56,39.28],[-109.38,39.22],[-109.48,39.15],[-109.75,39.18],[-110.00,39.20],[-110.25,39.18],[-110.32,39.19],[-110.31,39.22],[-110.30,39.28]],[-109.88,39.265],0);
export type Space={id:string;name:string;x:number;y:number;hub:boolean};
export type Edge={a:string;b:string;road:Road;barrel:boolean};
export const spaces: Record<string,Space> = Object.fromEntries(hubs.map(([id,name,x,y])=>[id,{id,name,x,y,hub:true}]));
// Removed Boise's branch but kept the original projection so old saved
// label overrides and all remaining road IDs retain their coordinates.
const isRetiredBoiseLocation=(id:string)=>id==='boise'||id.startsWith('i84-idaho-border-boise-')||id.startsWith('boise-i84-idaho-border-');
const isRetiredBoiseCone=(id:string)=>id.split('|').some(isRetiredBoiseLocation);
const knownBlackDotLocations=new Set<string>((blackDotNumberIds as Array<[string,number]>).map(([id])=>id.slice(id.indexOf(':')+1)).filter(id=>id!=='monument-valley-kayenta-1'&&!isRetiredBoiseLocation(id)));
export const edges:Edge[]=[];
const routeDefinitions:[string,string,Road][]=[
 // Interstates and interstate connectors
 ['st-george','mesquite','Freeway'],['st-george','cedar-city','Freeway'],['cedar-city','beaver','Freeway'],['beaver','fillmore','Freeway'],['fillmore','nephi','Freeway'],['nephi','payson','Freeway'],['payson','spanish-fork','Freeway'],['spanish-fork','provo','Freeway'],['provo','orem','Freeway'],['orem','lehi','Freeway'],['lehi','draper','Freeway'],['draper','sandy','Freeway'],['sandy','salt-lake-city','Freeway'],['salt-lake-city','farmington','Freeway'],['farmington','kaysville','Freeway'],['kaysville','layton','Freeway'],['layton','ogden','Freeway'],['ogden','brigham-city','Freeway'],['brigham-city','tremonton','Freeway'],['tremonton','i84-idaho-border','Freeway'],['i84-idaho-border','i84-sr30-junction','Freeway'],['i84-sr30-junction','park-valley','State road'],['park-valley','oasis','State road'],['oasis','west-wendover','Freeway'],['tremonton','malad-city','Freeway'],['malad-city','pocatello','Freeway'],['tremonton','preston','Highway'],
 ['salt-lake-city','tooele','Freeway'],['salt-lake-city','grantsville','Freeway'],['tooele','grantsville','Highway'],['grantsville','west-wendover','Freeway'],['salt-lake-city','echo','Freeway'],['ogden','echo','Freeway'],['echo','coalville','Freeway'],['coalville','evanston','Freeway'],['evanston','rock-springs','Freeway'],
 ['cove-fort','salina','Freeway'],['salina','green-river','Freeway'],['green-river','cisco','Freeway'],
 // US highways
 ['salt-lake-city','spanish-fork','Highway'],['spanish-fork','nephi','Highway'],['nephi','salina','State road'],['nephi','manti','State road'],['salina','richfield','Highway'],['circleville','richfield','Highway'],
 ['spanish-fork','price','Highway'],['price','green-river','Highway'],['cisco','moab','Highway'],['moab','monticello','Highway'],['monticello','blanding','Highway'],['blanding','bluff','Highway'],['bluff','kayenta','Highway'],['page','kayenta','Highway'],
 ['park-city','heber-city','Highway'],['heber-city','duchesne','Highway'],['duchesne','roosevelt','Highway'],['roosevelt','vernal','Highway'],['vernal','dinosaur','Highway'],
 ['logan','garden-city','Highway'],['garden-city','preston','Highway'],['ogden','logan','Highway'],['ephraim','thistle','Highway'],
 ['ely','baker','Highway'],['baker','delta','Highway'],['delta','scipio','Highway'],['scipio','salina','Highway'],
 ['kanab','page','Highway'],['zion','kanab','Highway'],['panguitch','kanab','Highway'],['page','grand-canyon-south-rim','Highway'],['kanab','jacob-lake','Highway'],['jacob-lake','grand-canyon','State road'],['monticello','cortez','Highway'],['cortez','four-corners','Highway'],['four-corners','kayenta','Highway'],
 // Scenic state highways and county roads
 ['ogden','park-city','State road'],['park-city','salt-lake-city','State road'],['nephi','delta','State road'],['delta','milford','State road'],['milford','baker','State road'],['richfield','cove-fort','State road'],
 ['richfield','loa','State road'],['loa','torrey','State road'],['torrey','hanksville','State road'],['hanksville','green-river','State road'],['torrey','boulder','State road'],['boulder','escalante','State road'],['escalante','cannonville','State road'],['cannonville','bryce-canyon','State road'],['bryce-canyon','panguitch','State road'],['panguitch','circleville','Highway'],['panguitch','parowan','State road'],['parowan','cedar-city','State road'],
 ['hanksville','natural-bridges','State road'],['natural-bridges','blanding','State road'],['bluff','monument-valley','State road'],['monument-valley','kayenta','State road'],['moab','arches','State road'],['moab','canyonlands','State road'],['green-river','goblin-valley','State road'],['price','scofield','State road'],['price','duchesne','State road'],['vernal','flaming-gorge','State road'],['flaming-gorge','manila','State road'],['manila','dutch-john','State road'],['dutch-john','mountain-view','County road'],
 ['logan','bear-lake','County road'],['park-city','utah-olympic-park','County road'],['heber-city','heber-valley-railroad','County road'],['heber-city','mirror-lake','County road'],['mirror-lake','evanston','State road'],['salt-lake-city','utah-fairgrounds','County road'],['spanish-fork','camp-floyd','County road'],
 ['salt-lake-city','antelope-island','County road'],['salt-lake-city','slc-airport','County road'],['tooele','dugway','State road'],['vernon','simpson-springs','County road'],['goshen','vernon','County road'],['camp-floyd','vernon','State road'],['delta','topaz-mountain','County road'],['nephi','jericho','County road'],['nephi','goshen','County road'],['spanish-fork','fairfield','County road'],['park-city','soldier-hollow','County road'],['heber-city','soldier-hollow','County road'],
 ['salt-lake-city','snowbird','County road'],['sandy','living-planet-aquarium','County road'],['farmington','lagoon','County road'],['ogden','hill-aerospace-museum','County road'],['salt-lake-city','hogle-zoo','County road'],['salt-lake-city','temple-square','County road'],['salt-lake-city','this-is-the-place','County road'],['ogden','weber-state','County road'],['salt-lake-city','uofu','County road'],['provo','byu','County road'],['orem','uvu','County road'],['logan','usu','County road'],['ephraim','snow-college','County road'],['cedar-city','suu','County road'],['st-george','utah-tech','County road'],['spanish-fork','timpanogos-cave','County road'],['spanish-fork','mount-timpanogos','County road'],['salt-lake-city','bingham-canyon-mine','County road'],['tooele','spiral-jetty','County road'],['roosevelt','starvation-reservoir','County road'],['preston','lava-hot-springs','County road'],['nephi','yuba-i15-exit','Freeway'],['yuba-i15-exit','yuba-state-park','County road'],['yuba-state-park','salina','State road'],['fillmore','meadow','County road'],['salina','meadow-lava-tubes','County road'],['richfield','fremont-indian','County road'],['torrey','capitol-reef','County road'],['cortez','mesa-verde','County road'],['monticello','bears-ears','County road'],['escalante','grand-staircase','County road'],['kanab','fort-kanab','County road'],['natural-bridges','rainbow-bridge','County road'],['blanding','hovenweep','County road'],['green-river','san-rafael-swell','County road'],['ephraim','wilberg-mine','County road'],['price','wilberg-mine','State road'],['moab','dead-horse-point','County road'],['blanding','edge-of-cedars','County road'],['blanding','newspaper-rock','County road'],['page','glen-canyon-dam','County road'],['cedar-city','enterprise','State road'],['enterprise','mountain-meadows','State road'],['st-george','hurricane','State road'],['salina','ephraim','Highway'],['price','scofield-reservoir','County road'],['goshen','goshen-movie-set','County road'],['farmington','cherry-hill','County road'],['tremonton','golden-spike','County road'],['nephi','little-sahara','County road'],['parowan','cedar-breaks','County road'],['coyote-gulch','hole-in-rock','County road'],['kanab','the-wave','County road'],['hurricane','zion','State road'],['st-george','snow-canyon','County road'],['escalante','coyote-gulch','County road'],['blanding','dark-canyon','County road'],['bluff','valley-of-the-gods','County road'],['bluff','navajo-mountain','County road'],['bluff','goosenecks','County road'],['kanab','coral-pink-sand-dunes','County road'],['vernal','dinosaur-nm','County road'],['myton','duchesne','County road'],['ephraim','manti','Highway'],['hurricane','enterprise','State road'],['page','monument-valley','Highway'],
 ['mesquite','las-vegas','Freeway']
];
type LonLat=[number,number];
type MapPoint={x:number;y:number};
const routeData={...roadMap.routes,'mesquite|las-vegas':mesquiteLasVegas.coordinates} as unknown as Record<string,LonLat[]>;
const routeCoords=(a:string,b:string)=>{
 const path=routeData[`${a}|${b}`]??routeData[`${b}|${a}`]?.slice().reverse();
 if(!path||path.length<2)throw new Error(`Missing road geometry for ${a} → ${b}`);
 return path;
};
const projectPath=(path:LonLat[])=>path.map(point=>projectRoadPoint(point));
const averageRoadSpeedKmh:Record<Road,number>={'Freeway':95,'Highway':80,'State road':65,'County road':50};
const radians=(degrees:number)=>degrees*Math.PI/180;
function kilometers([lonA,latA]:LonLat,[lonB,latB]:LonLat){
 const h=Math.sin(radians(latB-latA)/2)**2+Math.cos(radians(latA))*Math.cos(radians(latB))*Math.sin(radians(lonB-lonA)/2)**2;
 return 6371*2*Math.asin(Math.sqrt(Math.min(1,h)));
}
const reviewedDurations:Readonly<Record<string,number>>={...verifiedRoadLinks.routeMinutes,'mesquite|las-vegas':mesquiteLasVegas.durationMinutes};
export function roadDotCount(minutes:number){
 // Balance whole moves around 17.5 min and avoid long intervals where possible.
 // A short connection to an actual junction or destination still gets one move.
 return Math.max(1,Math.round(minutes/17.5));
}
export const routeShapes=routeDefinitions.filter(([a,b])=>!(a==='cisco'&&b==='moab')&&!(a==='salt-lake-city'&&b==='antelope-island')).map(([a,b,road])=>({a,b,road,points:projectPath(routeCoords(a,b))}));
export type RoadMapSegment={a:string;b:string;road:Road;points:MapPoint[];estimatedMinutes?:number};
export const roadMapSegments:RoadMapSegment[]=[];
function addRoute(a:string,b:string,road:Road,coords:LonLat[],duration?:number,dotPrefix=`${a}-${b}`,minimumMoves=1){
 const points=projectPath(coords),cumulative=[0];
 for(let i=1;i<coords.length;i++)cumulative.push(cumulative[i-1]+kilometers(coords[i-1],coords[i]));
 const length=cumulative.at(-1)!;
 if(!length)throw Error(`Empty road geometry for ${a} → ${b}`);
 const minutes=duration??reviewedDurations[`${a}|${b}`]??reviewedDurations[`${b}|${a}`]??length/averageRoadSpeedKmh[road]*60;
 // Keep every existing named/numbered dot; add intervals rather than deleting save positions.
 const oldCount=Math.round(length/averageRoadSpeedKmh[road]*60/20);
 const steps=Math.max(roadDotCount(minutes),oldCount,minimumMoves);
 const timePoint=(distance:number)=>{
  const j=cumulative.findIndex((d,i)=>i>0&&d>=distance);if(j<1)return points.at(-1)!;
  const t=(distance-cumulative[j-1])/(cumulative[j]-cumulative[j-1]||1),p=points[j-1],q=points[j];
  return {x:p.x+(q.x-p.x)*t,y:p.y+(q.y-p.y)*t};
 };
 let previous=a;
 for(let i=1;i<=steps;i++){
  const id=i===steps?b:`${dotPrefix}-${i}`,start=length*(i-1)/steps,end=length*i/steps,endPoint=timePoint(end);
  if(id!==b)spaces[id]={id,name:`${spaces[a].name}–${spaces[b].name} · ${i}/${steps}`,...endPoint,hub:false};
  edges.push({a:previous,b:id,road,barrel:false});
  roadMapSegments.push({a:previous,b:id,road,estimatedMinutes:minutes/steps,points:[timePoint(start),...points.filter((_,i)=>cumulative[i]>start&&cumulative[i]<end),endPoint]});
  previous=id;
 }
}
const retargetedRoadDots=new Map<string,string>();
for(const [a,b,road] of routeDefinitions){
 if((a==='cisco'&&b==='moab')||(a==='salt-lake-city'&&b==='antelope-island'))continue; // Replaced by routes from their actual exits.
 addRoute(a,b,road,routeCoords(a,b));
}
// The former Boise branch stays retired. Extend the actual I-84 mainline
// only as far as the current western map edge. The previous Tremonton
// approach overshot the Idaho border and returned south; remove that loop.
const idahoEnd='i84-idaho-map-edge',idahoPrefix='i84-idaho-extension';
const idahoLegacyPoints=new Map<string,MapPoint>();
const idahoApproachPrefix='tremonton-i84-idaho-border-';
const oldIdahoApproachDots=Object.keys(spaces).filter(id=>id.startsWith(idahoApproachPrefix));
const oldIdahoApproachSegments=roadMapSegments.filter(seg=>
 (seg.a==='tremonton'||seg.a.startsWith(idahoApproachPrefix))&&
 (seg.b==='i84-idaho-border'||seg.b.startsWith(idahoApproachPrefix)));
for(const seg of oldIdahoApproachSegments){
 idahoLegacyPoints.set(edgeKey(seg.a,seg.b),seg.points[Math.floor(seg.points.length/2)]);
 edges.splice(edges.findIndex(e=>e.a===seg.a&&e.b===seg.b&&e.road===seg.road),1);
 roadMapSegments.splice(roadMapSegments.indexOf(seg),1);
}
for(const id of oldIdahoApproachDots){idahoLegacyPoints.set(id,spaces[id]);delete spaces[id];knownBlackDotLocations.delete(id);}
addRoute('tremonton','i84-idaho-border','Freeway',i84IdahoExtension.tremontonApproach as LonLat[]);
for(const id of oldIdahoApproachDots)if(spaces[id]){knownBlackDotLocations.add(id);idahoLegacyPoints.delete(id);}
const idahoBorder=spaces['i84-idaho-border'];
// Align the retained southbound approach to the new, lane-matched border.
for(const segment of roadMapSegments)if(segment.a==='i84-idaho-border')segment.points[0]={x:idahoBorder.x,y:idahoBorder.y};
spaces[idahoEnd]={id:idahoEnd,name:'I-84 · Map edge',...projectRoadPoint(i84IdahoExtension.mapEdge as LonLat),hub:false};
addRoute('i84-idaho-border',idahoEnd,'Freeway',i84IdahoExtension.coordinates as LonLat[],i84IdahoExtension.durationMinutes,idahoPrefix);
const idahoExtensionDots=Object.keys(spaces).filter(id=>id===idahoEnd||id.startsWith(idahoPrefix+'-'));
for(const id of idahoExtensionDots)knownBlackDotLocations.add(id);
const idahoReplacementDots=['i84-idaho-border',...idahoExtensionDots,...Object.keys(spaces).filter(id=>id.startsWith(idahoApproachPrefix))];
for(const id of oldIdahoApproachDots)if(!spaces[id]){
 const old=idahoLegacyPoints.get(id)!;
 retargetedRoadDots.set(id,idahoReplacementDots.reduce((best,other)=>Math.hypot(spaces[other].x-old.x,spaces[other].y-old.y)<Math.hypot(spaces[best].x-old.x,spaces[best].y-old.y)?other:best));
}
// The extended freeway remains eligible for normal construction-cone play.
for(const id of Object.keys(spaces))if(id==='las-vegas'||id.startsWith('mesquite-las-vegas-'))knownBlackDotLocations.add(id);
// A real junction is a shared game node at a known interchange, not a
// visual crossing (which can be a bridge or nonconnecting carriageways).
export const verifiedJunctionIds=new Set<string>();
function insertJunction(id:string,name:string,coords:LonLat,routeA:string,routeB:string){
 const projected=projectRoadPoint(coords),prefix=`${routeA}-${routeB}-`;
 let best:{index:number;pointIndex:number;point:MapPoint;t:number;distance:number}|undefined;
 for(const [index,segment] of roadMapSegments.entries()){
  if(!(segment.a===routeA||segment.a.startsWith(prefix))||!(segment.b===routeB||segment.b.startsWith(prefix)))continue;
  for(let pointIndex=1;pointIndex<segment.points.length;pointIndex++){
   const [a,b]=[segment.points[pointIndex-1],segment.points[pointIndex]];
   const [dx,dy]=[b.x-a.x,b.y-a.y],t=Math.min(1,Math.max(0,((projected.x-a.x)*dx+(projected.y-a.y)*dy)/(dx*dx+dy*dy||1)));
   const point={x:a.x+t*dx,y:a.y+t*dy},distance=Math.hypot(projected.x-point.x,projected.y-point.y);
   if(!best||distance<best.distance)best={index,pointIndex,point,t,distance};
  }
 }
 if(!best||best.distance>2)throw Error(`Could not match interchange ${name} to its mapped road`);
 const {index,pointIndex,point}=best,old=roadMapSegments[index];
 const edgeIndex=edges.findIndex(edge=>edge.a===old.a&&edge.b===old.b);
 if(edgeIndex<0)throw Error(`Could not join interchange ${name} to the game network`);
 const under=old.points.slice(0,pointIndex),over=old.points.slice(pointIndex);
 const span=(leg:MapPoint[])=>leg.slice(1).reduce((n,q,i)=>n+Math.hypot(q.x-leg[i].x,q.y-leg[i].y),0);
 const left=[...under,point],right=[point,...over],total=span(left)+span(right)||1;
 const firstMinutes=old.estimatedMinutes===undefined?undefined:old.estimatedMinutes*span(left)/total;
 const lastMinutes=firstMinutes===undefined?undefined:old.estimatedMinutes!-firstMinutes;
 if(Math.min(span(left),span(right))<.4){
  // Keep the playable number when an existing dot already sits at the ramp.
  const existing=span(left)<span(right)?old.a:old.b;
  verifiedJunctionIds.add(existing);
  spaces[existing]={...spaces[existing],name};
  return existing;
 }
 spaces[id]={id,name,...point,hub:false};
 verifiedJunctionIds.add(id);knownBlackDotLocations.add(id);
 roadMapSegments.splice(index,1,{...old,b:id,points:left,estimatedMinutes:firstMinutes},{...old,a:id,points:right,estimatedMinutes:lastMinutes});
 const edge=edges[edgeIndex];edges.splice(edgeIndex,1,{...edge,b:id},{...edge,a:id});
 return id;
}
// These five audited local/state branches previously duplicated parts of US-89
// in another color. Join at the actual signed highway exits instead: every
// through move remains red, while entering a real side road still changes class.
function shareHighwayTurnoff(
 id:string,name:string,point:LonLat,mainA:string,mainB:string,
 branchA:string,branchB:string,sharedEnd:'start'|'end'
){
 const mainDot=insertJunction(id,name,point,mainA,mainB);
 const branchDot=insertJunction(id+'-duplicate',name,point,branchA,branchB);
 const prefix=branchA+'-'+branchB+'-';
 const belongs=(dot:string)=>dot===branchA||dot===branchB||dot===branchDot||dot.startsWith(prefix);
 const branchSegments=roadMapSegments.filter(s=>belongs(s.a)&&belongs(s.b));
 // Route segments are directional from branchA to branchB. Walk the common
 // section to remove duplicate nodes, not genuine county/state access.
 const remove=new Set<RoadMapSegment>(),obsolete=new Set<string>();
 let at=sharedEnd==='start'?branchA:branchDot;
 const stop=sharedEnd==='start'?branchDot:branchB;
 while(at!==stop){
  const next=branchSegments.find(s=>s.a===at);
  if(!next||remove.has(next))throw Error('Cannot trace shared US-89 span: '+name);
  remove.add(next);
  if(next.a.startsWith(prefix))obsolete.add(next.a);
  if(next.b.startsWith(prefix))obsolete.add(next.b);
  at=next.b;
 }
 obsolete.add(branchDot);
 const validMain=[mainA,mainB,mainDot,...Object.keys(spaces).filter(dot=>dot.startsWith(mainA+'-'+mainB+'-'))];
 for(const dot of obsolete){
  const old=spaces[dot];if(!old)continue;
  const closest=dot===branchDot?mainDot:validMain.reduce((best,other)=>Math.hypot(spaces[other].x-old.x,spaces[other].y-old.y)<Math.hypot(spaces[best].x-old.x,spaces[best].y-old.y)?other:best);
  retargetedRoadDots.set(dot,closest);
 }
 for(const segment of remove){
  const edgeIndex=edges.findIndex(edge=>edge.a===segment.a&&edge.b===segment.b&&edge.road===segment.road);
  if(edgeIndex<0)throw Error('Missing shared US-89 edge: '+name);
  edges.splice(edgeIndex,1);
  roadMapSegments.splice(roadMapSegments.indexOf(segment),1);
 }
 const anchor={x:spaces[mainDot].x,y:spaces[mainDot].y};
 for(const segment of roadMapSegments){
  if(segment.a===branchDot){segment.a=mainDot;segment.points[0]=anchor;}
  if(segment.b===branchDot){segment.b=mainDot;segment.points[segment.points.length-1]=anchor;}
 }
 for(const edge of edges){if(edge.a===branchDot)edge.a=mainDot;if(edge.b===branchDot)edge.b=mainDot;}
 for(const dot of obsolete){delete spaces[dot];verifiedJunctionIds.delete(dot);knownBlackDotLocations.delete(dot);}
 // A legacy branch dot immediately beyond the true exit can otherwise leave
 // two nearly coincident spaces. Merge a sub-five-minute residual onto the
 // next local interval, migrating that obsolete position to the real exit.
 if(sharedEnd==='start'){
  const short=roadMapSegments.find(seg=>seg.a===mainDot&&seg.b.startsWith(prefix)&&(seg.estimatedMinutes??99)<5);
  if(short){
   const dot=short.b,next=roadMapSegments.find(seg=>seg.a===dot&&seg.road===short.road);
   if(next&&edges.filter(e=>e.a===dot||e.b===dot).length===2){
    const shortEdge=edges.findIndex(e=>e.a===short.a&&e.b===short.b&&e.road===short.road);
    const nextEdge=edges.find(e=>e.a===next.a&&e.b===next.b&&e.road===next.road);
    if(shortEdge>=0&&nextEdge){
     edges.splice(shortEdge,1);nextEdge.a=mainDot;
     next.a=mainDot;next.points=[...short.points,...next.points.slice(1)];
     next.estimatedMinutes=(short.estimatedMinutes??0)+(next.estimatedMinutes??0);
     roadMapSegments.splice(roadMapSegments.indexOf(short),1);
     retargetedRoadDots.set(dot,mainDot);delete spaces[dot];knownBlackDotLocations.delete(dot);
    }
   }
  }
 }
 // Some old common-section dots mapped to a retained mainline node, not
 // another moved branch dot; every migrated position is still a real space.
 return mainDot;
}
shareHighwayTurnoff('junction-us89-sr12','US-89 / SR-12 · Bryce Canyon turnoff',[-112.376927,37.751101],
 'panguitch','kanab','bryce-canyon','panguitch','end');
// SR-12 through traffic does not descend into Bryce Canyon and back.
// NPS directions identify the SR-12/SR-63 junction and UDOT's roundabout
// project confirms the three signed highway approaches:
// https://www.nps.gov/brca/planyourvisit/directions.htm
// https://www.udot.utah.gov/projectpages/TIGSOWNER.gf?f=SR+12_SR+63+Roundabout+Issues_Safety.pdf
// Retain the original Bryce destination and numbered west-road dot; join
// the actual SR-63 park access to both SR-12 directions at one shared node.
const bryceTurnoff='junction-sr12-sr63',bryceRoundabout:LonLat=[-112.15245,37.69255];
const bryceEast=routeCoords('cannonville','bryce-canyon');
const bryceWest=routeCoords('bryce-canyon','panguitch');
const bryceLegacyPoints=new Map<string,MapPoint>();
for(const seg of roadMapSegments.filter(s=>
 (s.a==='cannonville'&&s.b==='bryce-canyon')||
 (s.a==='bryce-canyon'&&s.b.startsWith('bryce-canyon-panguitch-'))||
 (s.a.startsWith('bryce-canyon-panguitch-')&&s.b==='junction-us89-sr12'))){
 bryceLegacyPoints.set(edgeKey(seg.a,seg.b),seg.points[Math.floor(seg.points.length/2)]);
 const edgeIndex=edges.findIndex(e=>e.a===seg.a&&e.b===seg.b&&e.road===seg.road);
 if(edgeIndex<0)throw Error('Missing Bryce Canyon approach edge');
 edges.splice(edgeIndex,1);roadMapSegments.splice(roadMapSegments.indexOf(seg),1);
}
spaces[bryceTurnoff]={id:bryceTurnoff,name:'SR-12 / SR-63 · Bryce Canyon turnoff',...projectRoadPoint(bryceRoundabout),hub:false};
verifiedJunctionIds.add(bryceTurnoff);knownBlackDotLocations.add(bryceTurnoff);
// Existing geometry follows the signed SR-12 east/west approaches and SR-63
// south into the park. At board scale connect all branches at roundabout
// center instead of drawing a separate roundabout lane or duplicated spur.
// OSRM confirmed drive times of 18.3, 18.3 and 11.6 minutes respectively.
addRoute('cannonville',bryceTurnoff,'State road',[...bryceEast.slice(0,55),bryceRoundabout],18.3);
addRoute(bryceTurnoff,'junction-us89-sr12','State road',[bryceRoundabout,...bryceWest.slice(20,67),[-112.376927,37.751101]],18.3,'bryce-canyon-panguitch',2);
const bryceWestJoin=roadMapSegments.find(s=>s.a==='bryce-canyon-panguitch-1'&&s.b==='junction-us89-sr12')!;
bryceWestJoin.points[bryceWestJoin.points.length-1]={x:spaces['junction-us89-sr12'].x,y:spaces['junction-us89-sr12'].y};
addRoute(bryceTurnoff,'bryce-canyon','State road',[bryceRoundabout,...bryceEast.slice(57)],11.6);
shareHighwayTurnoff('junction-us89-sr20','US-89 / SR-20 · Parowan turnoff',[-112.412306,37.965202],
 'panguitch','circleville','panguitch','parowan','start');
shareHighwayTurnoff('junction-us89-hancock','US-89 / Hancock Road · Coral Pink Sand Dunes',[-112.568316,37.14525],
 'panguitch','kanab','kanab','coral-pink-sand-dunes','start');
shareHighwayTurnoff('junction-us89-house-rock','US-89 / House Rock Valley Road · The Wave',[-111.976752,37.126364],
 'kanab','page','kanab','the-wave','start');
// Glen Canyon Dam is a real US-89 crossing, so make the destination itself
// a highway space instead of a parallel county road between Page and the dam.
const damHighwayDot=insertJunction('junction-us89-glen-canyon-dam','US-89 · Glen Canyon Dam',[-111.48328,36.935566],'kanab','page');
const oldDamEdge=edges.findIndex(e=>e.a==='page'&&e.b==='glen-canyon-dam');
const oldDamSegment=roadMapSegments.findIndex(seg=>seg.a==='page'&&seg.b==='glen-canyon-dam');
if(oldDamEdge<0||oldDamSegment<0)throw Error('Missing old Glen Canyon Dam access road');
edges.splice(oldDamEdge,1);roadMapSegments.splice(oldDamSegment,1);
const damNode=spaces[damHighwayDot];
spaces['glen-canyon-dam']={...spaces['glen-canyon-dam'],x:damNode.x,y:damNode.y};
for(const edge of edges){if(edge.a===damHighwayDot)edge.a='glen-canyon-dam';if(edge.b===damHighwayDot)edge.b='glen-canyon-dam';}
for(const segment of roadMapSegments){if(segment.a===damHighwayDot)segment.a='glen-canyon-dam';if(segment.b===damHighwayDot)segment.b='glen-canyon-dam';}
if(damHighwayDot!=='glen-canyon-dam'){
 retargetedRoadDots.set(damHighwayDot,'glen-canyon-dam');delete spaces[damHighwayDot];
 verifiedJunctionIds.delete(damHighwayDot);knownBlackDotLocations.delete(damHighwayDot);
}
// US-40 is a continuous red highway through the Uintah Basin. The old
// Duchesne geocode was 13 km north of the city, producing a doubled-back
// route to an unrelated location. Use the signed downtown US-191 junction
// and eliminate separate green/charcoal copies of the US-40 mainline.
// UDOT: https://udot.utah.gov/projectpages/TIGSOWNER.gf?f=App+F+-+UBETS+Final+Report+April+2013+-+Rev+1.pdf
// Geometry follows the existing routed road-map data, with junctions confirmed
// by OSRM (Heber–Duchesne US-40, Duchesne–Roosevelt US-40/191).
const uintahLegs:[string,string][]=[
 ['heber-city','duchesne'],['duchesne','roosevelt'],['price','duchesne'],
 ['myton','duchesne'],['roosevelt','starvation-reservoir'],
 ['heber-city','soldier-hollow'],['heber-city','heber-valley-railroad']
];
const uintahOldDots=new Map<string,MapPoint>(),uintahLegacyPoints=new Map<string,MapPoint>();
for(const [a,b] of uintahLegs){
 const prefix=a+'-'+b+'-',belongs=(id:string)=>id===a||id===b||id.startsWith(prefix);
 for(const seg of roadMapSegments.filter(seg=>belongs(seg.a)&&belongs(seg.b))){
  uintahLegacyPoints.set(edgeKey(seg.a,seg.b),seg.points[Math.floor(seg.points.length/2)]);
  edges.splice(edges.findIndex(e=>e.a===seg.a&&e.b===seg.b&&e.road===seg.road),1);
  roadMapSegments.splice(roadMapSegments.indexOf(seg),1);
 }
 for(const id of Object.keys(spaces).filter(id=>id.startsWith(prefix))){
  uintahOldDots.set(id,spaces[id]);delete spaces[id];knownBlackDotLocations.delete(id);
 }
}
const heberDuchesne=routeCoords('heber-city','duchesne');
const duchesneRoosevelt=routeCoords('duchesne','roosevelt');
const priceDuchesne=routeCoords('price','duchesne');
const heberJunction='junction-us40-us189',starvationJunction='duchesne',
 mytonJunction='junction-us40-myton';
function createUintahJunction(id:string,name:string,point:LonLat){
 spaces[id]={id,name,...projectRoadPoint(point),hub:false};verifiedJunctionIds.add(id);knownBlackDotLocations.add(id);
}
const heberTurn:LonLat=[-111.413646,40.492909];
const starvationTurn=starvationAccess.turnoff as LonLat;
const duchesneCenter:LonLat=[-110.403085,40.163424];
const mytonTurn:LonLat=[-110.075083,40.193353];
createUintahJunction(heberJunction,'US-40 / US-189 · Heber City',heberTurn);
// At board scale the nearby US-40/SR-311 turnoff represents the city of
// Duchesne, so visiting Starvation is exactly one side-trip move.
verifiedJunctionIds.add('duchesne');
retargetedRoadDots.set('junction-us40-starvation','duchesne');
uintahLegacyPoints.set('junction-us40-starvation',projectRoadPoint(starvationTurn));
uintahLegacyPoints.set(edgeKey('heber-city-duchesne-3','junction-us40-starvation'),projectRoadPoint(starvationTurn));
uintahLegacyPoints.set(edgeKey('junction-us40-starvation','duchesne'),projectRoadPoint(duchesneCenter));
uintahLegacyPoints.set(edgeKey('junction-us40-starvation','starvation-reservoir'),projectRoadPoint(starvationTurn));
createUintahJunction(mytonJunction,'US-40 · Myton town access',mytonTurn);
addRoute('heber-city',heberJunction,'Highway',[...heberDuchesne.slice(0,3),heberTurn],2);
addRoute(heberJunction,starvationJunction,'Highway',[heberTurn,...heberDuchesne.slice(3,203),starvationTurn],78,'heber-city-duchesne');
const mytonIndex=duchesneRoosevelt.findIndex(p=>p[0]===-110.095369);
addRoute('duchesne',mytonJunction,'Highway',[starvationTurn,duchesneCenter,...duchesneRoosevelt.slice(28,mytonIndex+1),mytonTurn],21.76,'duchesne-roosevelt');
addRoute(mytonJunction,'roosevelt','Highway',[mytonTurn,...duchesneRoosevelt.slice(mytonIndex+1)],11.14);
addRoute('price','duchesne','Highway',[...priceDuchesne.slice(0,275),starvationTurn],76.9);
addRoute(mytonJunction,'myton','County road',routeCoords('myton','duchesne').slice(0,5).reverse(),2);
// Utah Code 72-4-137 and UDOT designate the entire paved access as
// SR-311, from US-40 to the actual boat ramp (3.90 mi / ~10 min).
addRoute('duchesne','starvation-reservoir','State road',starvationAccess.coordinates as LonLat[],starvationAccess.durationMinutes);
for(const destination of ['soldier-hollow','heber-valley-railroad']){
 const route=routeCoords('heber-city',destination);
 addRoute(heberJunction,destination,'County road',route.slice(2),undefined,'heber-city-'+destination);
}
const uintahCandidates=[...new Set(roadMapSegments.filter(s=>[s.a,s.b].some(id=>[heberJunction,starvationJunction,mytonJunction,'duchesne','heber-city','roosevelt','price','myton','starvation-reservoir'].includes(id)||uintahLegs.some(([a,b])=>id.startsWith(a+'-'+b+'-')))).flatMap(s=>[s.a,s.b]))];
for(const [id,old] of uintahOldDots){
 if(spaces[id]){if((blackDotNumberIds as Array<[string,number]>).some(([numbered])=>numbered==='space:'+id))knownBlackDotLocations.add(id);continue;}
 uintahLegacyPoints.set(id,old);
 retargetedRoadDots.set(id,uintahCandidates.reduce((best,other)=>Math.hypot(spaces[other].x-old.x,spaces[other].y-old.y)<Math.hypot(spaces[best].x-old.x,spaces[best].y-old.y)?other:best));
}
// SR-28 and US-89 physically meet in downtown Gunnison (Utah Code 72-4-108).
// Reuse numbered dot 343 as the junction rather than leaving it east on US-89.
// The original Nephi–Salina route follows I-15/US-50; do not recolor or move
// those saved spaces (including Yuba destination #30). Add the real SR-28
// corridor through Levan and connect the park spur where it actually meets it.
const gunnison='salina-ephraim-1',yubaTurnoff='junction-sr28-yuba';
const yubaSouthDot='yuba-state-park-salina-1',salinaNorthDot='yuba-state-park-salina-2';
const gunnisonPoint=projectRoadPoint(sr28Gunnison.gunnison as LonLat);
const yubaTurnoffPoint=projectRoadPoint(sr28Gunnison.yubaTurnoff as LonLat);
function splitAtPoint(points:MapPoint[],target:MapPoint):[MapPoint[],MapPoint[]]{
 let best={index:1,point:points[0],distance:Infinity};
 for(let index=1;index<points.length;index++){
  const a=points[index-1],b=points[index],dx=b.x-a.x,dy=b.y-a.y,t=Math.max(0,Math.min(1,((target.x-a.x)*dx+(target.y-a.y)*dy)/(dx*dx+dy*dy||1)));
  const point={x:a.x+dx*t,y:a.y+dy*t},distance=Math.hypot(target.x-point.x,target.y-point.y);
  if(distance<best.distance)best={index,point,distance};
 }
 if(best.distance>1)throw Error('Could not match a Gunnison corridor road dot to actual road geometry');
 const {index,point}=best;
 return [[...points.slice(0,index),point],[point,...points.slice(index)]];
}
// Move existing dot 218 to the actual SR-24 / Temple Mountain Road
// turnoff. The old destination leg duplicated the northern SR-24 and
// I-70 path, so remove that duplicate and use one true side-trip spur.
// Utah State Parks identifies this access off SR-24; UDOT's Functional
// Class layer and Utah Code 72-4-136 place the SR-303 start at the park
// boundary, not at the Temple Mountain Road turnoff.
const goblinTurnoff='hanksville-green-river-2',goblinBoundary='junction-goblin-valley-sr303';
const goblinTurnPoint=projectRoadPoint(goblinValleyAccess.turnoff as LonLat);
const goblinSouth=roadMapSegments.find(s=>s.b===goblinTurnoff&&s.road==='State road')!;
const goblinNorth=roadMapSegments.find(s=>s.a===goblinTurnoff&&s.road==='State road')!;
if(!goblinSouth||!goblinNorth)throw Error('Missing SR-24 Goblin Valley approach');
const [goblinSouthPoints,goblinNorthPoints]=splitAtPoint([...goblinSouth.points,...goblinNorth.points.slice(1)],goblinTurnPoint);
goblinSouthPoints[goblinSouthPoints.length-1]=goblinTurnPoint;goblinNorthPoints[0]=goblinTurnPoint;
const goblinSpan=(path:MapPoint[])=>path.slice(1).reduce((n,p,i)=>n+Math.hypot(p.x-path[i].x,p.y-path[i].y),0);
const goblinTotalMinutes=(goblinSouth.estimatedMinutes??0)+(goblinNorth.estimatedMinutes??0);
goblinSouth.estimatedMinutes=goblinTotalMinutes*goblinSpan(goblinSouthPoints)/(goblinSpan(goblinSouthPoints)+goblinSpan(goblinNorthPoints));
goblinNorth.estimatedMinutes=goblinTotalMinutes-goblinSouth.estimatedMinutes;
goblinSouth.points=goblinSouthPoints;goblinNorth.points=goblinNorthPoints;
spaces[goblinTurnoff]={...spaces[goblinTurnoff],...goblinTurnPoint,name:'SR-24 / Temple Mountain Road · Goblin Valley turnoff'};
verifiedJunctionIds.add(goblinTurnoff);
const goblinLegacyPoints=new Map<string,MapPoint>();
const oldGoblinPrefix='green-river-goblin-valley-';
const formerGoblinDots=Object.keys(spaces).filter(id=>id.startsWith(oldGoblinPrefix));
for(const segment of roadMapSegments.filter(s=>(s.a==='green-river'||s.a.startsWith(oldGoblinPrefix))&&(s.b==='goblin-valley'||s.b.startsWith(oldGoblinPrefix)))){
 goblinLegacyPoints.set(edgeKey(segment.a,segment.b),segment.points[Math.floor(segment.points.length/2)]);
 const edgeIndex=edges.findIndex(e=>e.a===segment.a&&e.b===segment.b&&e.road===segment.road);
 if(edgeIndex<0)throw Error('Missing old Goblin Valley duplicate edge');
 edges.splice(edgeIndex,1);roadMapSegments.splice(roadMapSegments.indexOf(segment),1);
}
for(const id of formerGoblinDots){goblinLegacyPoints.set(id,spaces[id]);delete spaces[id];knownBlackDotLocations.delete(id);}
spaces[goblinBoundary]={id:goblinBoundary,name:'Goblin Valley State Park · SR-303 boundary',...projectRoadPoint(goblinValleyAccess.parkBoundary as LonLat),hub:false};
verifiedJunctionIds.add(goblinBoundary);knownBlackDotLocations.add(goblinBoundary);
addRoute(goblinTurnoff,goblinBoundary,'County road',goblinValleyAccess.countyRoad as LonLat[],goblinValleyAccess.countyMinutes);
addRoute(goblinBoundary,'goblin-valley','State road',[goblinValleyAccess.parkBoundary,...goblinValleyAccess.stateRoad.slice(1)] as LonLat[],goblinValleyAccess.stateMinutes);
const goblinCandidates=['green-river',goblinTurnoff,goblinBoundary,'goblin-valley',...Object.keys(spaces).filter(id=>id.startsWith('hanksville-green-river-'))];
for(const id of formerGoblinDots){
 const old=goblinLegacyPoints.get(id)!;
 retargetedRoadDots.set(id,goblinCandidates.reduce((best,other)=>Math.hypot(spaces[other].x-old.x,spaces[other].y-old.y)<Math.hypot(spaces[best].x-old.x,spaces[best].y-old.y)?other:best));
}
const removeGunnisonEdges=new Set([
 edgeKey('salina',gunnison),edgeKey(gunnison,'ephraim'),
 edgeKey('yuba-state-park',yubaSouthDot),edgeKey(yubaSouthDot,salinaNorthDot),
 edgeKey(salinaNorthDot,'salina')
]);
for(let i=edges.length-1;i>=0;i--)if(removeGunnisonEdges.has(edgeKey(edges[i].a,edges[i].b)))edges.splice(i,1);
for(let i=roadMapSegments.length-1;i>=0;i--)if(removeGunnisonEdges.has(edgeKey(roadMapSegments[i].a,roadMapSegments[i].b)))roadMapSegments.splice(i,1);
spaces[gunnison]={...spaces[gunnison],...gunnisonPoint,name:'Gunnison · US-89 / SR-28'};
spaces[yubaTurnoff]={id:yubaTurnoff,name:'SR-28 · Yuba State Park turnoff',hub:false,...yubaTurnoffPoint};
for(const id of [gunnison,yubaTurnoff]){verifiedJunctionIds.add(id);knownBlackDotLocations.add(id);}
const [southUS89,northUS89]=splitAtPoint(projectPath(routeCoords('salina','ephraim')),gunnisonPoint);
const [salinaToOldDot,oldDotToGunnison]=splitAtPoint(southUS89,spaces[salinaNorthDot]);
spaces[salinaNorthDot]={...spaces[salinaNorthDot],...salinaToOldDot.at(-1)!,name:'US-89 · Salina–Gunnison'};
const [yubaToOldDot,oldDotToGunnisonSR28]=splitAtPoint(projectPath(sr28Gunnison.south as LonLat[]),spaces[yubaSouthDot]);
spaces[yubaSouthDot]={...spaces[yubaSouthDot],...yubaToOldDot.at(-1)!,name:'SR-28 · Yuba turnoff–Gunnison'};
function addGunnisonSegment(a:string,b:string,road:Road,points:MapPoint[],minutes:number){
 const fixed=[{x:spaces[a].x,y:spaces[a].y},...points.slice(1,-1),{x:spaces[b].x,y:spaces[b].y}];
 edges.push({a,b,road,barrel:false});roadMapSegments.push({a,b,road,points:fixed,estimatedMinutes:minutes});
}
function segmentLength(points:MapPoint[]){return points.slice(1).reduce((length,p,i)=>length+Math.hypot(p.x-points[i].x,p.y-points[i].y),0);}
const redSouthLength=segmentLength(southUS89),redNorthLength=segmentLength(northUS89);
const redTotalMinutes=routeCoords('salina','ephraim').slice(1).reduce((length,p,i)=>length+kilometers(routeCoords('salina','ephraim')[i],p),0)/averageRoadSpeedKmh.Highway*60;
const redMinutes=redTotalMinutes/(redSouthLength+redNorthLength);
addGunnisonSegment('salina',salinaNorthDot,'Highway',salinaToOldDot,redMinutes*segmentLength(salinaToOldDot));
addGunnisonSegment(salinaNorthDot,gunnison,'Highway',oldDotToGunnison,redMinutes*segmentLength(oldDotToGunnison));
addGunnisonSegment(gunnison,'ephraim','Highway',northUS89,redMinutes*redNorthLength);
addRoute('nephi',yubaTurnoff,'State road',sr28Gunnison.north as LonLat[],sr28Gunnison.northMinutes,'sr28-nephi-yuba');
const southLength=segmentLength(yubaToOldDot)+segmentLength(oldDotToGunnisonSR28);
addGunnisonSegment(yubaTurnoff,yubaSouthDot,'State road',yubaToOldDot,sr28Gunnison.southMinutes*segmentLength(yubaToOldDot)/southLength);
addGunnisonSegment(yubaSouthDot,gunnison,'State road',oldDotToGunnisonSR28,sr28Gunnison.southMinutes*segmentLength(oldDotToGunnisonSR28)/southLength);
const [yubaAccess]=splitAtPoint(projectPath(routeCoords('yuba-state-park','salina')),yubaTurnoffPoint);
addGunnisonSegment('yuba-state-park',yubaTurnoff,'County road',yubaAccess,3.75);
for(const id of Object.keys(spaces))if(id.startsWith('sr28-nephi-yuba-'))knownBlackDotLocations.add(id);
// Halls Crossing is the SR-276 marina/launch-ramp on Lake Powell, not the
// inland point east of the reservoir. Branch off the actual SR-95 junction.
// Preserve the previously numbered route-dot ids for saved games.
const hallsTurnoff=insertJunction('junction-sr95-sr276-halls-crossing','SR-95 / SR-276 · Halls Crossing turnoff',hallsCrossingAccess.junction as LonLat,'hanksville','natural-bridges');
addRoute(hallsTurnoff,'halls-crossing','State road',hallsCrossingAccess.coordinates as LonLat[],hallsCrossingAccess.durationMinutes,'natural-bridges-halls-crossing');
const hallsEntry=roadMapSegments.find(segment=>segment.a===hallsTurnoff&&segment.road==='State road'&&segment.b.startsWith('natural-bridges-halls-crossing-'))!;
hallsEntry.points[0]={x:spaces[hallsTurnoff].x,y:spaces[hallsTurnoff].y};
for(const id of Object.keys(spaces))if(id.startsWith('natural-bridges-halls-crossing-'))knownBlackDotLocations.add(id);
// The old destination pin was on US-6 in Wellington. Keep that road's
// through connection, reuse its old duplicate-route dot ID at the actual
// junction for saved games, and follow the county road into the canyon.
const nineMileTurnoff=insertJunction('price-nine-mile-canyon-1','US-6 / Nine Mile Canyon Road · Wellington turnoff',nineMileCanyonSpur.turnoff as LonLat,'price','green-river');
addRoute(nineMileTurnoff,'nine-mile-canyon','County road',nineMileCanyonSpur.road as LonLat[],nineMileCanyonSpur.minutes);
// Join the detailed turnoff geometry to the shared highway node exactly.
const nineMileEntry=roadMapSegments.find(segment=>segment.a===nineMileTurnoff&&segment.road==='County road')!;
nineMileEntry.points[0]={x:spaces[nineMileTurnoff].x,y:spaces[nineMileTurnoff].y};
for(const id of Object.keys(spaces))if(id.startsWith(nineMileTurnoff+'-nine-mile-canyon-'))knownBlackDotLocations.add(id);
// WY-89/UT-16/UT-30 make a continuous state-road corridor from Evanston
// to Garden City. Access Bear Lake on the existing US-89/local marina roads.
const evanstonGardenCityPath=evanstonBearLakeRoad.stateRoad as LonLat[];
addRoute('evanston','garden-city','State road',[(roadMap.locations.evanston as LonLat),...evanstonGardenCityPath.slice(1,-1),(roadMap.locations['garden-city'] as LonLat)],evanstonBearLakeRoad.stateMinutes);
for(const id of Object.keys(spaces))if(id.startsWith('evanston-garden-city-'))knownBlackDotLocations.add(id);
const marinaAccess=insertJunction('junction-us89-bear-lake-marina','US-89 / Bear Lake marina access',evanstonBearLakeRoad.marinaTurnoff as LonLat,'garden-city','preston');
const marinaLegacy=insertJunction('junction-bear-lake-marina-legacy','US-89 / Bear Lake marina access',evanstonBearLakeRoad.marinaTurnoff as LonLat,'logan','bear-lake');
// The two pre-existing board routes meet at the real US-89 marina turnoff.
// Join them at one playable node rather than drawing another parallel road.
if(marinaLegacy!==marinaAccess){
 if(marinaLegacy!=='junction-bear-lake-marina-legacy')throw Error('Unexpected pre-existing marina junction dot');
 for(const edge of edges){if(edge.a===marinaLegacy)edge.a=marinaAccess;if(edge.b===marinaLegacy)edge.b=marinaAccess;}
 const anchor={x:spaces[marinaAccess].x,y:spaces[marinaAccess].y};
 for(const segment of roadMapSegments){
  if(segment.a===marinaLegacy){segment.a=marinaAccess;segment.points[0]=anchor;}
  if(segment.b===marinaLegacy){segment.b=marinaAccess;segment.points[segment.points.length-1]=anchor;}
 }
 delete spaces[marinaLegacy];verifiedJunctionIds.delete(marinaLegacy);knownBlackDotLocations.delete(marinaLegacy);
}
const coveFort15=insertJunction('junction-i15-i70','I‑15 / I‑70 · Cove Fort interchange',verifiedRoadLinks.coveFort.i15 as LonLat,'beaver','fillmore');
const coveFort70=insertJunction('junction-i70-cove-fort','I‑70 · Cove Fort access',verifiedRoadLinks.coveFort.i70 as LonLat,'cove-fort','salina');
addRoute(coveFort15,coveFort70,'Freeway',verifiedRoadLinks.coveFort.ramp as LonLat[],2);
const crescent=insertJunction('junction-crescent','I‑70 / US‑191 · Crescent Junction',verifiedRoadLinks.crescentJunction.turnoff as LonLat,'green-river','cisco');
addRoute(crescent,'moab','Highway',verifiedRoadLinks.crescentJunction.toMoab as LonLat[],verifiedRoadLinks.crescentJunction.minutes);
// Continue I-70 from the actual mainline at Exit 204, rather than routing
// freeway traffic down to Cisco town and back. Preserve that local spur and
// its existing playable/save IDs, changing only its road class.
const ciscoExit=insertJunction('junction-i70-cisco','I‑70 · Cisco Exit 204',i70Colorado.freewayExit as LonLat,'green-river','cisco');
let ciscoAccessDot=ciscoExit;
while(ciscoAccessDot!=='cisco'){
 const segment=roadMapSegments.find(s=>s.a===ciscoAccessDot&&(s.b==='cisco'||s.b.startsWith('green-river-cisco-')));
 if(!segment)throw new Error('Missing Cisco access road from interchange');
 const edge=edges.find(e=>e.a===segment.a&&e.b===segment.b);
 if(!edge)throw new Error('Missing Cisco access edge from interchange');
 segment.road='County road';edge.road='County road';ciscoAccessDot=segment.b;
}
addRoute(ciscoExit,'grand-junction','Freeway',i70Colorado.coordinates as LonLat[],i70Colorado.durationMinutes);
for(const id of Object.keys(spaces))if(id==='grand-junction'||id.startsWith(ciscoExit+'-grand-junction-'))knownBlackDotLocations.add(id);
// BLM directs Bonneville visitors to I-80 Exit 4, then the paved
// access road to the speedway parking area. Leave through traffic on I-80.
const bonnevilleExit=insertJunction('junction-i80-bonneville','I‑80 · Bonneville Exit 4',bonnevilleAccess.freewayExit as LonLat,'grantsville','west-wendover');
addRoute(bonnevilleExit,'bonneville-salt-flats','County road',bonnevilleAccess.coordinates as LonLat[],bonnevilleAccess.durationMinutes);
// An older save may have placed a driver or cone on the audited but incorrect
// interstate access dot. Recover to the actual freeway junction instead.
retargetedRoadDots.set('interstate-access-west-wendover--bonneville-salt-flats--1',bonnevilleExit);
const antelopeExit=insertJunction('junction-i15-sr108','I‑15 / SR‑108 · Antelope Drive interchange',verifiedRoadLinks.antelopeIsland.exit as LonLat,'layton','ogden');
const causeway='antelope-causeway-entrance';
spaces[causeway]={id:causeway,name:'Antelope Island Causeway entrance',...projectRoadPoint(verifiedRoadLinks.antelopeIsland.causewayStart as LonLat),hub:false};
knownBlackDotLocations.add(causeway);
addRoute(antelopeExit,causeway,'State road',verifiedRoadLinks.antelopeIsland.stateRoad as LonLat[],verifiedRoadLinks.antelopeIsland.stateMinutes);
addRoute(causeway,'antelope-island','County road',verifiedRoadLinks.antelopeIsland.causeway as LonLat[],verifiedRoadLinks.antelopeIsland.countyMinutes);
// Map saved positions onto the closest remaining game dot when a route is replaced.
function remapLegacyRoute(a:string,b:string,coords:LonLat[],speed:number,candidateIds:string[]){
 const path=projectPath(coords),distance=[0];
 for(let i=1;i<path.length;i++)distance.push(distance[i-1]+Math.hypot(path[i].x-path[i-1].x,path[i].y-path[i-1].y));
 const projectedLength=distance.at(-1)!,oldLength=coords.slice(1).reduce((n,p,i)=>n+kilometers(coords[i],p),0);
 const steps=Math.max(1,Math.round(oldLength/speed*60/20));
 for(let i=1;i<steps;i++){
  const target=projectedLength*i/steps,j=distance.findIndex(d=>d>=target),t=(target-distance[j-1])/(distance[j]-distance[j-1]||1);
  const x=path[j-1].x+(path[j].x-path[j-1].x)*t,y=path[j-1].y+(path[j].y-path[j-1].y)*t;
  const nearest=candidateIds.reduce((best,id)=>Math.hypot(spaces[id].x-x,spaces[id].y-y)<Math.hypot(spaces[best].x-x,spaces[best].y-y)?id:best);
  retargetedRoadDots.set(`${a}-${b}-${i}`,nearest);
 }
}
remapLegacyRoute('cisco','moab',routeCoords('cisco','moab'),80,['cisco','moab',crescent,...Object.keys(spaces).filter(id=>id.startsWith('green-river-cisco-')||id.startsWith(`${crescent}-moab-`))]);
// The original generated Antelope route had a hand-drawn cut across the lake.
const oldAntelope=[...routeCoords('salt-lake-city','antelope-island').slice(0,75),[-112.003,41.06],[-112.006,41.085],[-112.018,41.112],[-112.045,41.137],[-112.078,41.15],[-112.11,41.15],[-112.14,41.13],[-112.17,41.11],[-112.195,41.07],[-112.207,41.03],[-112.211,40.972]] as LonLat[];
remapLegacyRoute('salt-lake-city','antelope-island',oldAntelope,50,['salt-lake-city','farmington','kaysville','layton','antelope-island',antelopeExit,causeway,...Object.keys(spaces).filter(id=>id.startsWith(`${causeway}-antelope-island-`))]);
// Replace the old doubled-back Tooele→Spiral Jetty route and the Tremonton
// county-road shortcut with the visitors' actual SR-102/SR-83 approach and
// Golden Spike Drive. Preserve the rest of the network and legacy saves.
const obsoleteSpikeDots=new Map(Object.entries(spaces).filter(([id])=>
 id.startsWith('tooele-spiral-jetty-')||id.startsWith('tremonton-golden-spike-')));
const obsoleteSpikeSegments=roadMapSegments.filter(segment=>obsoleteSpikeDots.has(segment.a)||obsoleteSpikeDots.has(segment.b));
for(const segment of obsoleteSpikeSegments){
 const edgeIndex=edges.findIndex(e=>e.a===segment.a&&e.b===segment.b&&e.road===segment.road);
 if(edgeIndex>=0)edges.splice(edgeIndex,1);
 roadMapSegments.splice(roadMapSegments.indexOf(segment),1);
}
for(const id of obsoleteSpikeDots.keys()){delete spaces[id];knownBlackDotLocations.delete(id);}
// I-84 Exit 40 is the signed SR-102 access. The short Tremonton city
// connection is SR-102, not interstate mainline; keep the existing westbound
// freeway route beyond the actual exit and connect the state-road continuation.
const spikeI84Exit=insertJunction('junction-i84-sr102','I‑84 / SR‑102 · Bothwell Exit 40',goldenSpikeAccess.i84Exit as LonLat,'tremonton','i84-idaho-border');
const spikeCityApproach=roadMapSegments.find(s=>s.a==='tremonton'&&s.b===spikeI84Exit);
const spikeCityEdge=edges.find(e=>e.a==='tremonton'&&e.b===spikeI84Exit);
if(!spikeCityApproach||!spikeCityEdge)throw Error('Missing SR-102 approach from Tremonton');
spikeCityApproach.road='State road';spikeCityEdge.road='State road';
const spikeSR102Junction='junction-sr102-sr83';
const spikeDriveJunction='tremonton-golden-spike-2';
spaces[spikeSR102Junction]={id:spikeSR102Junction,name:'SR‑102 / SR‑83 · Penrose turnoff',...projectRoadPoint(goldenSpikeAccess.state83.coordinates[0] as LonLat),hub:false};
spaces[spikeDriveJunction]={id:spikeDriveJunction,name:'SR‑83 / Golden Spike Drive · Lampo turnoff',...projectRoadPoint(goldenSpikeAccess.visitorApproach.coordinates[0] as LonLat),hub:false};
for(const id of [spikeSR102Junction,spikeDriveJunction]){verifiedJunctionIds.add(id);knownBlackDotLocations.add(id);}
addRoute(spikeI84Exit,spikeSR102Junction,'State road',goldenSpikeAccess.state102.coordinates as LonLat[],goldenSpikeAccess.state102.minutes,'tremonton-golden-spike');
addRoute(spikeSR102Junction,spikeDriveJunction,'State road',goldenSpikeAccess.state83.coordinates as LonLat[],goldenSpikeAccess.state83.minutes);
addRoute(spikeDriveJunction,'golden-spike','County road',goldenSpikeAccess.visitorApproach.coordinates as LonLat[],goldenSpikeAccess.visitorApproach.minutes);
addRoute('golden-spike','spiral-jetty','County road',goldenSpikeAccess.jettyApproach.coordinates as LonLat[],goldenSpikeAccess.jettyApproach.minutes,'golden-spike-spiral-jetty',4);
// Pin every shared endpoints to their true board junction. The OSRM ramp
// endpoint is within a few meters of the existing I-84 geometry.
for(const segment of roadMapSegments.filter(s=>[spikeI84Exit,spikeSR102Junction,spikeDriveJunction,'golden-spike','spiral-jetty'].includes(s.a)||[spikeI84Exit,spikeSR102Junction,spikeDriveJunction,'golden-spike','spiral-jetty'].includes(s.b))){
 segment.points[0]={x:spaces[segment.a].x,y:spaces[segment.a].y};
 segment.points[segment.points.length-1]={x:spaces[segment.b].x,y:spaces[segment.b].y};
}
for(const id of Object.keys(spaces))if(id.startsWith('tremonton-golden-spike-')||id.startsWith('golden-spike-spiral-jetty-'))knownBlackDotLocations.add(id);
// Obsolete points (including the deleted #298/#299 pair and old audited
// interstate access point) recover to real nearby travel dots, not home.
const spikeRecoveryCandidates=Object.keys(spaces).filter(id=>knownBlackDotLocations.has(id));
const spikeLegacyPoints=new Map<string,MapPoint>([...uintahLegacyPoints,...idahoLegacyPoints,...bryceLegacyPoints,...goblinLegacyPoints]);
function closestSpikeDot(point:MapPoint){
 return spikeRecoveryCandidates.reduce((best,id)=>Math.hypot(spaces[id].x-point.x,spaces[id].y-point.y)<Math.hypot(spaces[best].x-point.x,spaces[best].y-point.y)?id:best);
}
for(const [id,old] of obsoleteSpikeDots)if(!spaces[id]){spikeLegacyPoints.set(id,old);retargetedRoadDots.set(id,closestSpikeDot(old));}
// The special audited split point did not exist until classification; its
// original actual map coordinates are retained here solely for save recovery.
const oldJettyAccess='interstate-access-tooele-spiral-jetty-1--tooele-spiral-jetty-2--1';
const oldJettyAccessPoint={x:467.7796211342768,y:422.0079280154825};
spikeLegacyPoints.set(oldJettyAccess,oldJettyAccessPoint);
retargetedRoadDots.set(oldJettyAccess,closestSpikeDot(oldJettyAccessPoint));
for(const segment of obsoleteSpikeSegments){
 // Old construction cones stored on a segment rather than a numbered dot.
 const key=edgeKey(segment.a,segment.b);
 const point=segment.points[Math.floor(segment.points.length/2)];
 spikeLegacyPoints.set(key,point);retargetedRoadDots.set(key,closestSpikeDot(point));
}
spikeLegacyPoints.set(edgeKey('tooele-spiral-jetty-1',oldJettyAccess),oldJettyAccessPoint);
retargetedRoadDots.set(edgeKey('tooele-spiral-jetty-1',oldJettyAccess),retargetedRoadDots.get(oldJettyAccess)!);
spikeLegacyPoints.set(edgeKey(oldJettyAccess,'tooele-spiral-jetty-2'),oldJettyAccessPoint);
retargetedRoadDots.set(edgeKey(oldJettyAccess,'tooele-spiral-jetty-2'),retargetedRoadDots.get(oldJettyAccess)!);
// The former Price-to-Scofield branches duplicated US-6 and each other.
// End the real SR-96 spur at the public Mountain View access to the reservoir.
const oldScofieldDots=new Map(Object.entries(spaces).filter(([id])=>id==='scofield'||id.startsWith('price-scofield-')));
const oldScofieldSegments=roadMapSegments.filter(segment=>oldScofieldDots.has(segment.a)||oldScofieldDots.has(segment.b));
for(const seg of oldScofieldSegments){
 spikeLegacyPoints.set(edgeKey(seg.a,seg.b),seg.points[Math.floor(seg.points.length/2)]);
 edges.splice(edges.findIndex(edge=>edge.a===seg.a&&edge.b===seg.b&&edge.road===seg.road),1);
 roadMapSegments.splice(roadMapSegments.indexOf(seg),1);
}
for(const [id,point] of oldScofieldDots){
 spikeLegacyPoints.set(id,point);delete spaces[id];knownBlackDotLocations.delete(id);verifiedJunctionIds.delete(id);
}
const retiredScofieldHub=hubs.findIndex(([id])=>id==='scofield');
if(retiredScofieldHub>=0)hubs.splice(retiredScofieldHub,1);
const scofieldTurnoff=insertJunction('price-scofield-2','US-6 / SR-96 · Scofield turnoff',scofieldAccess.turnoff as LonLat,'spanish-fork','price');
const scofieldCoords=scofieldAccess.coordinates as LonLat[];
addRoute(scofieldTurnoff,'scofield-reservoir','State road',scofieldCoords,scofieldAccess.durationMinutes);
const scofieldSegment=roadMapSegments.find(seg=>seg.a===scofieldTurnoff&&seg.b==='scofield-reservoir');
if(scofieldSegment)scofieldSegment.points[0]={x:spaces[scofieldTurnoff].x,y:spaces[scofieldTurnoff].y};
const scofieldCandidates=['price',scofieldTurnoff,'scofield-reservoir',...Object.keys(spaces).filter(id=>id.startsWith('spanish-fork-price-'))];
for(const id of ['spanish-fork-price-2','spanish-fork-price-3'])spikeLegacyPoints.set(edgeKey(id,'price-scofield-2'),oldScofieldDots.get('price-scofield-2')!);
for(const [id,point] of oldScofieldDots){
 if(id===scofieldTurnoff){spikeLegacyPoints.delete(id);continue;}
 retargetedRoadDots.set(id,id==='scofield'?'scofield-reservoir':scofieldCandidates.reduce((best,other)=>Math.hypot(spaces[other].x-point.x,spaces[other].y-point.y)<Math.hypot(spaces[best].x-point.x,spaces[best].y-point.y)?other:best));
}
// These connections use routed geometry at signed highway exits, replacing
// the old straight-line shortcut near Newspaper Rock.
const newspaperTurn=insertJunction('junction-us191-sr211','US‑191 / SR‑211 · Newspaper Rock turnoff',verifiedRoadLinks.newspaperJunction.turnoff as LonLat,'moab','monticello');
addRoute(newspaperTurn,'newspaper-rock','State road',verifiedRoadLinks.newspaperJunction.spur as LonLat[]);
const spanishFork15=insertJunction('junction-i15-us6','I‑15 / US‑6 · Spanish Fork interchange',verifiedRoadLinks.spanishFork.offRamp as LonLat,'spanish-fork','provo');
const spanishFork6=insertJunction('junction-us6-spanish-fork','US‑6 · Spanish Fork Canyon approach',verifiedRoadLinks.spanishFork.join as LonLat,'spanish-fork','price');
addRoute(spanishFork15,spanishFork6,'Highway',verifiedRoadLinks.spanishFork.ramp as LonLat[]);
// Destination routes can enter an interstate even when their overall route
// was originally classified as local. Use audited mainline spans for the
// board and for movement, without moving or renumbering the original dots.
type InterstateNumber=15|70|80|84|215;
type AuditedSpan=[start:number,end:number,routes:InterstateNumber[]];
const auditedSpans=interstateBoardSpans as unknown as Record<string,AuditedSpan[]>;
const auditedInterstateEdges=new Map<string,InterstateNumber[]>();
const splitInterstateEdges=new Map<string,string>();
for(let index=roadMapSegments.length-1;index>=0;index--){
 const segment=roadMapSegments[index],{a,b,points}=segment;
 const spans=auditedSpans[a+'>'+b];
 if(!spans)continue;
 const edgeIndex=edges.findIndex(edge=>edge.a===a&&edge.b===b&&edge.road===segment.road);
 if(edgeIndex<0)throw Error('Missing playable edge for interstate audit: '+a+' → '+b);
 const edge=edges[edgeIndex];
 const breaks=[...new Set([0,1,...spans.flatMap(([start,end])=>[start,end])])].sort((x,y)=>x-y);
 const distance=[0];
 for(let i=1;i<points.length;i++)distance.push(distance[i-1]+Math.hypot(points[i].x-points[i-1].x,points[i].y-points[i-1].y));
 const length=distance.at(-1)!;
 const at=(fraction:number)=>{
  if(fraction===0)return points[0];if(fraction===1)return points.at(-1)!;
  const d=length*fraction,i=distance.findIndex(value=>value>=d);
  const t=(d-distance[i-1])/(distance[i]-distance[i-1]),p=points[i-1],q=points[i];
  return {x:p.x+(q.x-p.x)*t,y:p.y+(q.y-p.y)*t};
 };
 const newEdges:Edge[]=[],newSegments:RoadMapSegment[]=[];
 let previous=a;
 for(let i=1;i<breaks.length;i++){
  const start=breaks[i-1],end=breaks[i],middle=(start+end)/2;
  const routes=spans.find(([low,high])=>middle>=low&&middle<high)?.[2];
  const road=routes?'Freeway':segment.road;
  const next=end===1?b:`interstate-access-${a}--${b}--${i}`;
  const endpoint=at(end);
  if(end!==1){
   const refs=spans.filter(([low,high])=>low===end||high===end).flatMap(([, ,numbers])=>numbers);
   spaces[next]={id:next,name:`${[...new Set(refs)].map(ref=>'I-'+ref).join(' / ')} access · ${spaces[a].name} to ${spaces[b].name}`,...endpoint,hub:false};
   verifiedJunctionIds.add(next);knownBlackDotLocations.add(next);
  }
  newEdges.push({...edge,a:previous,b:next,road});
  newSegments.push({...segment,a:previous,b:next,road,points:[at(start),...points.filter((_,n)=>distance[n]>start*length&&distance[n]<end*length),endpoint],estimatedMinutes:segment.estimatedMinutes===undefined?undefined:segment.estimatedMinutes*(end-start)});
  if(routes)auditedInterstateEdges.set(edgeKey(previous,next),routes);
  previous=next;
 }
 if(newEdges.length>1){
  const central=newEdges[Math.floor(newEdges.length/2)];
  splitInterstateEdges.set(edgeKey(a,b),edgeKey(central.a,central.b));
 }
 edges.splice(edgeIndex,1,...newEdges);roadMapSegments.splice(index,1,...newSegments);
}
// Dot 116 used to be an arbitrary point on I-15 south of Santaquin.
// Move the existing numbered ID along its original, audited freeway to
// the actual nearby Exit 244. Preserve both freeway paths and their total
// estimated travel time; no road is allowed to leave a mid-freeway point.
const santaquinExit='spanish-fork-nephi-1';
const santaquinExitPoint=projectRoadPoint(santaquinGoshenUS6.freewayExit as LonLat);
const santaquinNorth=roadMapSegments.find(segment=>segment.b===santaquinExit&&segment.road==='Freeway')!;
const santaquinSouth=roadMapSegments.find(segment=>segment.a===santaquinExit&&segment.road==='Freeway')!;
if(!santaquinNorth||!santaquinSouth)throw Error('Missing audited I-15 edges for Dot 116');
let santaquinSplit:{index:number;distance:number}|undefined;
for(let i=1;i<santaquinNorth.points.length;i++){
 const a=santaquinNorth.points[i-1],b=santaquinNorth.points[i],dx=b.x-a.x,dy=b.y-a.y;
 const t=Math.min(1,Math.max(0,((santaquinExitPoint.x-a.x)*dx+(santaquinExitPoint.y-a.y)*dy)/(dx*dx+dy*dy||1)));
 const distance=Math.hypot(santaquinExitPoint.x-a.x-t*dx,santaquinExitPoint.y-a.y-t*dy);
 if(!santaquinSplit||distance<santaquinSplit.distance)santaquinSplit={index:i,distance};
}
if(!santaquinSplit||santaquinSplit.distance>.4)throw Error('Santaquin Exit 244 did not match the mapped I-15 carriageway');
const santaquinBefore=[...santaquinNorth.points.slice(0,santaquinSplit.index),santaquinExitPoint];
const santaquinRemainder=[santaquinExitPoint,...santaquinNorth.points.slice(santaquinSplit.index)];
const santaquinLength=(path:MapPoint[])=>path.slice(1).reduce((length,point,i)=>length+Math.hypot(point.x-path[i].x,point.y-path[i].y),0);
const santaquinFraction=santaquinLength(santaquinBefore)/(santaquinLength(santaquinBefore)+santaquinLength(santaquinRemainder));
if(santaquinNorth.estimatedMinutes!==undefined&&santaquinSouth.estimatedMinutes!==undefined){
 const southTransfer=santaquinNorth.estimatedMinutes*(1-santaquinFraction);
 santaquinNorth.estimatedMinutes-=southTransfer;santaquinSouth.estimatedMinutes+=southTransfer;
}
santaquinNorth.points=santaquinBefore;
santaquinSouth.points=[...santaquinRemainder,...santaquinSouth.points.slice(1)];
spaces[santaquinExit]={...spaces[santaquinExit],...santaquinExitPoint,name:'I-15 / US-6 · Santaquin Exit 244'};
verifiedJunctionIds.add(santaquinExit);
// The existing northbound I-15 board route also passes the interchange.
// Split it at the real exit and share the same graph node with Dot 116.
const santaquinParallel=insertJunction('junction-i15-santaquin-parallel','I-15 / US-6 · Santaquin Exit 244',santaquinGoshenUS6.freewayExit as LonLat,'nephi','payson');
if(santaquinParallel!=='junction-i15-santaquin-parallel')throw Error('Unexpected existing interchange on the Nephi–Payson route');
for(const edge of edges){if(edge.a===santaquinParallel)edge.a=santaquinExit;if(edge.b===santaquinParallel)edge.b=santaquinExit;}
for(const segment of roadMapSegments){
 if(segment.a===santaquinParallel){segment.a=santaquinExit;segment.points[0]=santaquinExitPoint;auditedInterstateEdges.set(edgeKey(segment.a,segment.b),[15]);}
 if(segment.b===santaquinParallel){segment.b=santaquinExit;segment.points[segment.points.length-1]=santaquinExitPoint;auditedInterstateEdges.set(edgeKey(segment.a,segment.b),[15]);}
}
delete spaces[santaquinParallel];verifiedJunctionIds.delete(santaquinParallel);knownBlackDotLocations.delete(santaquinParallel);
splitInterstateEdges.set(edgeKey('nephi','payson'),edgeKey('nephi',santaquinExit));
addRoute(santaquinExit,'goshen','Highway',santaquinGoshenUS6.road as LonLat[],santaquinGoshenUS6.minutes);
const santaquinGoshen=roadMapSegments.find(segment=>segment.a===santaquinExit&&segment.b==='goshen');
if(!santaquinGoshen)throw Error('Expected the short US-6 connection to fit in one move');
// The geocoder point for Goshen differs by a few meters from the snapped
// lane. End the road at the existing playable hub; no new hub is created.
santaquinGoshen.points[santaquinGoshen.points.length-1]={x:spaces.goshen.x,y:spaces.goshen.y};
// Combine nearby Goshen town and its movie-set destination at board scale:
// the star is the single playable location, not an extra invisible town
// space. US-6 actually reaches the town; its short local site access is
// included in the same schematic one-move approach. Keep all original
// approach road classes and reuse the routed local connection geometry.
const goshenStar='goshen-movie-set',oldGoshen='goshen';
const oldGoshenAccess=roadMapSegments.find(s=>s.a===oldGoshen&&s.b===goshenStar)!;
if(!oldGoshenAccess)throw Error('Missing original Goshen site access');
const goshenPoint={x:spaces[goshenStar].x,y:spaces[goshenStar].y};
const localGoshenPath=[...oldGoshenAccess.points.slice(0,-1),goshenPoint];
const localGoshenMinutes=oldGoshenAccess.estimatedMinutes??0;
spikeLegacyPoints.set(oldGoshen,{x:spaces[oldGoshen].x,y:spaces[oldGoshen].y});
retargetedRoadDots.set(oldGoshen,goshenStar);
const goshenAccessEdge=edges.findIndex(e=>e.a===oldGoshen&&e.b===goshenStar);
if(goshenAccessEdge<0)throw Error('Missing playable Goshen site access');
edges.splice(goshenAccessEdge,1);roadMapSegments.splice(roadMapSegments.indexOf(oldGoshenAccess),1);
spikeLegacyPoints.set(edgeKey(oldGoshen,goshenStar),localGoshenPath[Math.floor(localGoshenPath.length/2)]);
for(const segment of roadMapSegments.filter(s=>s.a===oldGoshen||s.b===oldGoshen)){
 const oldKey=edgeKey(segment.a,segment.b);
 const edge=edges.find(e=>e.a===segment.a&&e.b===segment.b&&e.road===segment.road)!;
 if(!edge)throw Error('Missing Goshen board approach');
 spikeLegacyPoints.set(oldKey,segment.points[Math.floor(segment.points.length/2)]);
 // Nephi comes up from the south and can take the actual westbound
 // movie-set road directly, avoiding a short detour into town and back.
 if(segment.b===oldGoshen&&segment.a.startsWith('nephi-goshen-')){
  const junction=projectRoadPoint([-111.900335,39.945307]);
  const [approach,remainder]=splitAtPoint(segment.points,junction);
  approach[approach.length-1]=junction;
  const localSuffix=localGoshenPath.slice(2);
  const distance=(points:MapPoint[])=>points.slice(1).reduce((n,p,i)=>n+Math.hypot(p.x-points[i].x,p.y-points[i].y),0);
  segment.estimatedMinutes=(segment.estimatedMinutes??0)*distance(approach)/(distance(approach)+distance(remainder))+localGoshenMinutes*distance(localSuffix)/distance(localGoshenPath);
  segment.points=[...approach,...localSuffix.slice(1)];segment.b=goshenStar;edge.b=goshenStar;
 }else if(segment.b===oldGoshen){
  segment.points=[...segment.points,...localGoshenPath.slice(1)];
  segment.b=goshenStar;edge.b=goshenStar;
  segment.estimatedMinutes=(segment.estimatedMinutes??0)+localGoshenMinutes;
 }else{
  segment.points=[...localGoshenPath.slice().reverse(),...segment.points.slice(1)];
  segment.a=goshenStar;edge.a=goshenStar;
  segment.estimatedMinutes=(segment.estimatedMinutes??0)+localGoshenMinutes;
 }
}
delete spaces[oldGoshen];knownBlackDotLocations.delete(oldGoshen);verifiedJunctionIds.delete(oldGoshen);
const goshenHubIndex=hubs.findIndex(([id])=>id===oldGoshen);
if(goshenHubIndex>=0)hubs.splice(goshenHubIndex,1);
// Scipio–Salina is one US-50 corridor, not three overlapping routes.
// OSRM's actual US-50 drive is 44.538 km / 34.05 min. Retain numbered
// midpoint #384 and its two red moves; the two old destination shortcuts
// overlaid this road with five extra dots in incorrect colors.
// UDOT identifies the interchange as I-15 Exit 188. Use the existing
// audited ramp node (both route geometries meet to within a meter).
const scipioExit='interstate-access-nephi-salina-3--nephi-salina-4--1';
const scipioDuplicateExit='interstate-access-salina-meadow-lava-tubes-3--salina-meadow-lava-tubes-4--1';
const scipioRemoved=['nephi-salina-4','nephi-salina-5','salina-meadow-lava-tubes-1','salina-meadow-lava-tubes-2','salina-meadow-lava-tubes-3',scipioDuplicateExit];
const scipioLegacyPoints=new Map(scipioRemoved.map(id=>[id,spaces[id]]));
const scipioExitPoint={x:spaces[scipioExit].x,y:spaces[scipioExit].y};
spaces[scipioExit]={...spaces[scipioExit],name:'I-15 / US-50 · Scipio Exit 188'};
const scipioMain=['scipio',scipioExit,'scipio-salina-1','salina'];
const nearestScipioDot=(point:MapPoint)=>scipioMain.reduce((best,id)=>Math.hypot(spaces[id].x-point.x,spaces[id].y-point.y)<Math.hypot(spaces[best].x-point.x,spaces[best].y-point.y)?id:best);
const scipioSouthRamp=roadMapSegments.find(s=>s.a===scipioDuplicateExit&&s.b==='salina-meadow-lava-tubes-4')!;
const scipioSouthEdge=edges.find(e=>e.a===scipioDuplicateExit&&e.b===scipioSouthRamp.b)!;
scipioSouthEdge.a=scipioExit;scipioSouthRamp.a=scipioExit;scipioSouthRamp.points[0]=scipioExitPoint;
auditedInterstateEdges.set(edgeKey(scipioExit,scipioSouthRamp.b),[15]);
retargetedRoadDots.set(edgeKey(scipioDuplicateExit,scipioSouthRamp.b),edgeKey(scipioExit,scipioSouthRamp.b));
for(const segment of roadMapSegments.filter(s=>scipioLegacyPoints.has(s.a)||scipioLegacyPoints.has(s.b))){
 const point=segment.points[Math.floor(segment.points.length/2)];
 const oldKey=edgeKey(segment.a,segment.b);
 retargetedRoadDots.set(oldKey,nearestScipioDot(point));spikeLegacyPoints.set(oldKey,point);
 for(const [legacy,split] of splitInterstateEdges)if(split===oldKey){splitInterstateEdges.set(legacy,nearestScipioDot(point));spikeLegacyPoints.set(legacy,point);}
 const index=edges.findIndex(e=>e.a===segment.a&&e.b===segment.b&&e.road===segment.road);
 if(index<0)throw Error('Missing duplicate US-50 edge');
 edges.splice(index,1);roadMapSegments.splice(roadMapSegments.indexOf(segment),1);
}
for(const [id,point] of scipioLegacyPoints){
 retargetedRoadDots.set(id,id===scipioDuplicateExit?scipioExit:nearestScipioDot(point));spikeLegacyPoints.set(id,point);
 delete spaces[id];knownBlackDotLocations.delete(id);verifiedJunctionIds.delete(id);
}
// The Delta–Scipio route already contains the real exit-to-town access.
// Split at the existing ramp and classify its town portion as US-50.
const deltaScipioApproach=roadMapSegments.find(s=>s.b==='scipio'&&s.a.startsWith('interstate-access-delta-scipio'))!;
const deltaScipioEdge=edges.find(e=>e.a===deltaScipioApproach.a&&e.b==='scipio')!;
const [deltaRamp,scipioTownAccess]=splitAtPoint(deltaScipioApproach.points,scipioExitPoint);
deltaRamp[deltaRamp.length-1]=scipioExitPoint;scipioTownAccess[0]=scipioExitPoint;
const rampMinutes=deltaScipioApproach.estimatedMinutes!*segmentLength(deltaRamp)/segmentLength(deltaScipioApproach.points);
const oldDeltaKey=edgeKey(deltaScipioApproach.a,'scipio');
deltaScipioApproach.b=scipioExit;deltaScipioApproach.points=deltaRamp;deltaScipioApproach.estimatedMinutes=rampMinutes;deltaScipioEdge.b=scipioExit;
auditedInterstateEdges.set(edgeKey(deltaScipioApproach.a,scipioExit),[15]);
retargetedRoadDots.set(oldDeltaKey,edgeKey(deltaScipioApproach.a,scipioExit));
addGunnisonSegment(scipioExit,'scipio','Highway',scipioTownAccess,1.5);
for(const segment of roadMapSegments.filter(s=>(s.a==='scipio'&&s.b==='scipio-salina-1')||(s.a==='scipio-salina-1'&&s.b==='salina')))segment.estimatedMinutes=34.0516666667/2;
// Consolidate the overlapping I-15/SR-20/Parowan board paths into one
// common freeway. NPS confirms SR-20 at Exit 95, UDOT identifies Parowan
// Exit 78; the routed northbound I-15 geometry supplies the actual ramp
// crossing positions. Parowan city is represented by its nearby freeway
// access at board scale, rather than a separate touching triangle/dot.
// https://www.nps.gov/brca/planyourvisit/directions.htm
// https://udot.utah.gov/connect/wp-content/uploads/sites/50/2019/11/Map14ft6inUpdated.pdf
const sr20Exit='interstate-access-panguitch-parowan-2--panguitch-parowan-3--1';
const oldParowanExit='interstate-access-parowan--parowan-cedar-city-1--1';
const cedarAccess='interstate-access-parowan-cedar-city-1--cedar-city--1';
const parowanSouth='parowan-cedar-city-1',parowanNorth='panguitch-parowan-3';
const oldI15Dots=['cedar-city-beaver-1','cedar-city-beaver-2',oldParowanExit];
const retiredI15=new Map(oldI15Dots.map(id=>[id,spaces[id]]));
const oldParowanPoint={x:spaces.parowan.x,y:spaces.parowan.y};
const i15Main=projectPath(routeCoords('cedar-city','beaver'));
const cedarAccessPoint=projectRoadPoint([-113.050031,37.730628]);
const parowanExitPoint=projectRoadPoint([-112.823899,37.862359]);
const sr20ExitPoint=projectRoadPoint([-112.687893,38.072481]);
const [cedarLocal,i15FromCedar]=splitAtPoint(i15Main,cedarAccessPoint);
const [i15ToParowan,i15NorthOfParowan]=splitAtPoint(i15FromCedar,parowanExitPoint);
const [i15ToSR20,i15NorthOfSR20]=splitAtPoint(i15NorthOfParowan,sr20ExitPoint);
const [cedarToSouth,southToParowan]=splitAtPoint(i15ToParowan,spaces[parowanSouth]);
const [parowanToNorth,northToSR20]=splitAtPoint(i15ToSR20,spaces[parowanNorth]);
const southPoint=cedarToSouth.at(-1)!,northPoint=parowanToNorth.at(-1)!;
const setI15Position=(id:string,point:MapPoint,name?:string)=>{
 spaces[id]={...spaces[id],...point,...(name?{name}:{})};
};
setI15Position(sr20Exit,sr20ExitPoint,'I-15 / SR-20 · Exit 95');
setI15Position('parowan',parowanExitPoint);
setI15Position(cedarAccess,cedarAccessPoint);
setI15Position(parowanSouth,southPoint);setI15Position(parowanNorth,northPoint);
const parowanHub=hubs.findIndex(([id])=>id==='parowan');
if(parowanHub>=0)hubs[parowanHub]=['parowan','Parowan',parowanExitPoint.x,parowanExitPoint.y];
verifiedJunctionIds.add(sr20Exit);verifiedJunctionIds.add('parowan');
// Replace both duplicate north/south freeway routes; keep the existing
// numbered intermediate dots as shared mainline spaces.
const oldI15Set=new Set(['cedar-city','beaver','parowan',sr20Exit,parowanNorth,parowanSouth,cedarAccess,...oldI15Dots]);
const replacedI15Segments=roadMapSegments.filter(s=>oldI15Set.has(s.a)&&oldI15Set.has(s.b));
for(const seg of replacedI15Segments){
 const key=edgeKey(seg.a,seg.b),point=seg.points[Math.floor(seg.points.length/2)];
 spikeLegacyPoints.set(key,point);
 auditedInterstateEdges.delete(key);
 const edgeIndex=edges.findIndex(e=>e.a===seg.a&&e.b===seg.b&&e.road===seg.road);
 if(edgeIndex<0)throw Error('Missing duplicated I-15 Parowan edge');
 edges.splice(edgeIndex,1);roadMapSegments.splice(roadMapSegments.indexOf(seg),1);
}
for(const [id,old] of retiredI15){
 retargetedRoadDots.set(id,id==='cedar-city-beaver-2'?sr20Exit:'parowan');
 spikeLegacyPoints.set(id,old);delete spaces[id];knownBlackDotLocations.delete(id);verifiedJunctionIds.delete(id);
}
const boardI15Length=(path:MapPoint[])=>path.slice(1).reduce((n,p,j)=>n+Math.hypot(p.x-path[j].x,p.y-path[j].y),0);
const oldI15Minutes=3*17.697802953855884;
const i15MinutesPerUnit=oldI15Minutes/boardI15Length(i15Main);
const connectSharedI15=(a:string,b:string,road:Road,path:MapPoint[],minutes?:number)=>{
 const points=[{x:spaces[a].x,y:spaces[a].y},...path.slice(1,-1),{x:spaces[b].x,y:spaces[b].y}];
 edges.push({a,b,road,barrel:false});
 roadMapSegments.push({a,b,road,points,estimatedMinutes:minutes??boardI15Length(points)*i15MinutesPerUnit});
 if(road==='Freeway')auditedInterstateEdges.set(edgeKey(a,b),[15]);
};
connectSharedI15('cedar-city',cedarAccess,'State road',cedarLocal,5.9);
connectSharedI15(cedarAccess,parowanSouth,'Freeway',cedarToSouth);
connectSharedI15(parowanSouth,'parowan','Freeway',southToParowan);
connectSharedI15('parowan',parowanNorth,'Freeway',parowanToNorth);
connectSharedI15(parowanNorth,sr20Exit,'Freeway',northToSR20);
connectSharedI15(sr20Exit,'beaver','Freeway',i15NorthOfSR20);
// Keep the signed SR-20 approach green and align its endpoint to Exit 95.
const sr20Approach=roadMapSegments.find(s=>s.b===sr20Exit&&s.road==='State road')!;
if(!sr20Approach)throw Error('Missing SR-20 connection to I-15 Exit 95');
sr20Approach.points[sr20Approach.points.length-1]=sr20ExitPoint;
// The city's short local approach from Exit 78 is part of the existing
// Cedar Breaks movement. Follow the real route rather than a straight line.
const parowanLocal=projectPath(routeCoords('panguitch','parowan').slice(97));
const parowanCedarBreaks=roadMapSegments.find(s=>s.a==='parowan'&&s.b.startsWith('parowan-cedar-breaks-'))!;
if(!parowanCedarBreaks)throw Error('Missing Parowan Cedar Breaks road');
parowanCedarBreaks.points=[parowanExitPoint,...parowanLocal.slice(1),oldParowanPoint,...parowanCedarBreaks.points.slice(1)];
parowanCedarBreaks.estimatedMinutes=(parowanCedarBreaks.estimatedMinutes??0)+3.2;
// Page (#372) is only 3.14 minutes from the Glen Canyon Dam US-89
// crossing; use the destination star as the sole playable space. Keep
// the actual Page approach geometry in each onward red route, rather
// than drawing a shortcut or adding a near-duplicate move.
const damStar='glen-canyon-dam',retiredPage='page';
const damPageSegment=roadMapSegments.find(s=>s.a===damStar&&s.b===retiredPage)!;
const damPageEdge=edges.find(e=>e.a===damStar&&e.b===retiredPage)!;
const pagePoint=spaces[retiredPage],damPagePath=damPageSegment.points;
const damPageMinutes=damPageSegment.estimatedMinutes!;
spikeLegacyPoints.set(retiredPage,pagePoint);
spikeLegacyPoints.set(edgeKey(damStar,retiredPage),damPagePath[Math.floor(damPagePath.length/2)]);
retargetedRoadDots.set(retiredPage,damStar);
retargetedRoadDots.set(edgeKey(damStar,retiredPage),edgeKey('kanab-page-4',damStar));
edges.splice(edges.indexOf(damPageEdge),1);roadMapSegments.splice(roadMapSegments.indexOf(damPageSegment),1);
for(const segment of roadMapSegments.filter(s=>s.a===retiredPage||s.b===retiredPage)){
 const edge=edges.find(e=>e.a===segment.a&&e.b===segment.b&&e.road===segment.road)!;
 const oldKey=edgeKey(segment.a,segment.b);
 spikeLegacyPoints.set(oldKey,segment.points[Math.floor(segment.points.length/2)]);
 if(segment.a===retiredPage){
  segment.a=damStar;edge.a=damStar;segment.points=[...damPagePath,...segment.points.slice(1)];
 }else{
  segment.b=damStar;edge.b=damStar;segment.points=[...segment.points,...damPagePath.slice().reverse().slice(1)];
 }
 segment.estimatedMinutes=(segment.estimatedMinutes??0)+damPageMinutes;
 retargetedRoadDots.set(oldKey,edgeKey(segment.a,segment.b));
}
delete spaces[retiredPage];knownBlackDotLocations.delete(retiredPage);verifiedJunctionIds.delete(retiredPage);
const retiredPageHub=hubs.findIndex(([id])=>id===retiredPage);
if(retiredPageHub>=0)hubs.splice(retiredPageHub,1);
// Ephraim town center and Snow College are only six-tenths of a map
// unit apart. Represent that combined town/campus stop with the existing
// Snow College destination star, folding the real sub-minute local access
// into each ordinary highway or county-road approach at board scale.
const snowStar='snow-college',oldEphraim='ephraim';
const snowAccess=roadMapSegments.find(s=>s.a===oldEphraim&&s.b===snowStar)!;
if(!snowAccess)throw Error('Missing Snow College access road');
const snowPoint={x:spaces[snowStar].x,y:spaces[snowStar].y};
const campusPath=[...snowAccess.points.slice(0,-1),snowPoint];
const campusMinutes=snowAccess.estimatedMinutes??0;
spikeLegacyPoints.set(oldEphraim,{x:spaces[oldEphraim].x,y:spaces[oldEphraim].y});
retargetedRoadDots.set(oldEphraim,snowStar);
spikeLegacyPoints.set(edgeKey(oldEphraim,snowStar),campusPath.at(-1)!);
const snowAccessEdge=edges.findIndex(e=>e.a===oldEphraim&&e.b===snowStar);
if(snowAccessEdge<0)throw Error('Missing playable Snow College access');
edges.splice(snowAccessEdge,1);roadMapSegments.splice(roadMapSegments.indexOf(snowAccess),1);
for(const segment of roadMapSegments.filter(s=>s.a===oldEphraim||s.b===oldEphraim)){
 const key=edgeKey(segment.a,segment.b);
 const edge=edges.find(e=>e.a===segment.a&&e.b===segment.b&&e.road===segment.road)!;
 if(!edge)throw Error('Missing Ephraim road approach');
 spikeLegacyPoints.set(key,segment.points[Math.floor(segment.points.length/2)]);
 if(segment.a===oldEphraim){
  segment.a=snowStar;edge.a=snowStar;
  segment.points=[...campusPath.slice().reverse(),...segment.points.slice(1)];
 }else{
  segment.b=snowStar;edge.b=snowStar;
  segment.points=[...segment.points,...campusPath.slice(1)];
 }
 segment.estimatedMinutes=(segment.estimatedMinutes??0)+campusMinutes;
}
delete spaces[oldEphraim];knownBlackDotLocations.delete(oldEphraim);verifiedJunctionIds.delete(oldEphraim);
const ephraimHub=hubs.findIndex(([id])=>id===oldEphraim);
if(ephraimHub>=0)hubs.splice(ephraimHub,1);
// Move existing dot #334 to the real SR-29/SR-57 Wilberg Mine fork.
// Both original OSRM routes share this exact coordinate and the northbound
// mine approach. Represent that shared approach once, as a green state road.
// SR-57 runs to the mine: Utah Code 72-4-111(7).
const wilbergTurnoff='ephraim-wilberg-mine-4',wilbergWest='ephraim-wilberg-mine-3';
const wilbergEast='price-wilberg-mine-2',wilbergStar='wilberg-mine';
const wilbergJunction=projectRoadPoint([-111.097294,39.254367]);
const wilbergOldWest=roadMapSegments.find(s=>s.a===wilbergWest&&s.b===wilbergTurnoff)!;
const wilbergOldSpur=roadMapSegments.find(s=>s.a===wilbergTurnoff&&s.b===wilbergStar)!;
const wilbergOldEast=roadMapSegments.find(s=>s.a===wilbergEast&&s.b===wilbergStar)!;
if(!wilbergOldWest||!wilbergOldSpur||!wilbergOldEast)throw Error('Missing Wilberg Mine approach');
const [wilbergWestPath]=splitAtPoint([...wilbergOldWest.points,...wilbergOldSpur.points.slice(1)],wilbergJunction);
const [wilbergEastPath,wilbergSpurPath]=splitAtPoint(wilbergOldEast.points,wilbergJunction);
const wilbergWestMinutes=((wilbergOldWest.estimatedMinutes??0)+(wilbergOldSpur.estimatedMinutes??0))*segmentLength(wilbergWestPath)/(segmentLength(wilbergOldWest.points)+segmentLength(wilbergOldSpur.points));
const wilbergEastMinutes=(wilbergOldEast.estimatedMinutes??0)*segmentLength(wilbergEastPath)/segmentLength(wilbergOldEast.points);
const wilbergSpurMinutes=(wilbergOldEast.estimatedMinutes??0)-wilbergEastMinutes;
for(const segment of [wilbergOldWest,wilbergOldSpur,wilbergOldEast]){
 const oldKey=edgeKey(segment.a,segment.b);
 spikeLegacyPoints.set(oldKey,segment.points[Math.floor(segment.points.length/2)]);
 edges.splice(edges.findIndex(e=>e.a===segment.a&&e.b===segment.b&&e.road===segment.road),1);
 roadMapSegments.splice(roadMapSegments.indexOf(segment),1);
}
spaces[wilbergTurnoff]={...spaces[wilbergTurnoff],...wilbergJunction,name:'SR-29 / SR-57 · Wilberg Mine turnoff'};
verifiedJunctionIds.add(wilbergTurnoff);
knownBlackDotLocations.add(wilbergTurnoff);
addGunnisonSegment(wilbergWest,wilbergTurnoff,'County road',wilbergWestPath,wilbergWestMinutes);
addGunnisonSegment(wilbergEast,wilbergTurnoff,'State road',wilbergEastPath,wilbergEastMinutes);
addGunnisonSegment(wilbergTurnoff,wilbergStar,'State road',wilbergSpurPath,wilbergSpurMinutes);
// #499 is redundant with the San Rafael Swell destination. Keep the actual
// road path, but travelling from the freeway turnoff now reaches the star
// in a single move; existing saves and cones are recovered.
const oldSwellDot='green-river-san-rafael-swell-4',swellStar='san-rafael-swell';
const swellApproach=roadMapSegments.find(s=>s.b===oldSwellDot&&s.road==='County road')!;
const swellAccess=roadMapSegments.find(s=>s.a===oldSwellDot&&s.b===swellStar)!;
if(!swellApproach||!swellAccess)throw Error('Missing San Rafael Swell approach');
spikeLegacyPoints.set(oldSwellDot,{x:spaces[oldSwellDot].x,y:spaces[oldSwellDot].y});
retargetedRoadDots.set(oldSwellDot,swellStar);
for(const segment of [swellApproach,swellAccess]){
 const key=edgeKey(segment.a,segment.b);
 spikeLegacyPoints.set(key,segment.points[Math.floor(segment.points.length/2)]);
 retargetedRoadDots.set(key,edgeKey(swellApproach.a,swellStar));
 edges.splice(edges.findIndex(e=>e.a===segment.a&&e.b===segment.b&&e.road===segment.road),1);
 roadMapSegments.splice(roadMapSegments.indexOf(segment),1);
}
addGunnisonSegment(swellApproach.a,swellStar,'County road',[...swellApproach.points,...swellAccess.points.slice(1)],(swellApproach.estimatedMinutes??0)+(swellAccess.estimatedMinutes??0));
delete spaces[oldSwellDot];knownBlackDotLocations.delete(oldSwellDot);verifiedJunctionIds.delete(oldSwellDot);
// Dutch John #444 overlaps the Flaming Gorge destination. The mapped Manila
// to Dutch John and Dutch John to Mountain View routes both retrace the
// existing Manila–Flaming Gorge state-road corridor. Keep that corridor
// once and connect the northbound Wyoming road at its real Manila junction.
const oldDutch='dutch-john',gorgeStar='flaming-gorge';
const oldGorgeDots=Object.keys(spaces).filter(id=>id===oldDutch||id.startsWith('manila-dutch-john-')||/^dutch-john-mountain-view-[1-4]$/.test(id));
const oldGorgeSet=new Set(oldGorgeDots);
const wyomingFirst='dutch-john-mountain-view-5';
const wyomingLast=roadMapSegments.find(s=>s.a==='dutch-john-mountain-view-4'&&s.b===wyomingFirst)!;
const wyomingBefore=roadMapSegments.find(s=>s.b==='dutch-john-mountain-view-4')!;
if(!wyomingLast||!wyomingBefore)throw Error('Missing Manila–Mountain View route');
const manilaJunction=projectRoadPoint([-109.722751,40.988272]);
const [,wyomingPath]=splitAtPoint([...wyomingBefore.points,...wyomingLast.points.slice(1)],manilaJunction);
const wyomingMinutes=((wyomingBefore.estimatedMinutes??0)+(wyomingLast.estimatedMinutes??0))*segmentLength(wyomingPath)/(segmentLength(wyomingBefore.points)+segmentLength(wyomingLast.points));
const gorgeRetained=['manila','flaming-gorge-manila-2','flaming-gorge-manila-1',gorgeStar];
for(const id of oldGorgeDots){
 const point=spaces[id];
 spikeLegacyPoints.set(id,{x:point.x,y:point.y});
 retargetedRoadDots.set(id,id===oldDutch?gorgeStar:gorgeRetained.reduce((best,other)=>Math.hypot(spaces[other].x-point.x,spaces[other].y-point.y)<Math.hypot(spaces[best].x-point.x,spaces[best].y-point.y)?other:best));
}
for(const segment of roadMapSegments.filter(s=>oldGorgeSet.has(s.a)||oldGorgeSet.has(s.b))){
 const key=edgeKey(segment.a,segment.b);
 spikeLegacyPoints.set(key,segment.points[Math.floor(segment.points.length/2)]);
 edges.splice(edges.findIndex(e=>e.a===segment.a&&e.b===segment.b&&e.road===segment.road),1);
 roadMapSegments.splice(roadMapSegments.indexOf(segment),1);
}
for(const id of oldGorgeDots){delete spaces[id];knownBlackDotLocations.delete(id);verifiedJunctionIds.delete(id);}
const dutchHub=hubs.findIndex(([id])=>id===oldDutch);
if(dutchHub>=0)hubs.splice(dutchHub,1);
addGunnisonSegment('manila',wyomingFirst,'County road',wyomingPath,wyomingMinutes);
// #366 belongs at US-40/SR-149, not on an overlapping county-road
// representation of US-40. Reuse the dot as the actual junction and
// keep the entire through highway red; the northern state road is a spur.
const dinoFork='vernal-dinosaur-nm-1',dinoStar='dinosaur-nm',dinoMain='vernal-dinosaur-1';
const dinoPoint=projectRoadPoint([-109.345591,40.369839]);
const dinoMainStart=roadMapSegments.find(s=>s.a==='vernal'&&s.b===dinoMain)!;
const dinoBranchStart=roadMapSegments.find(s=>s.a==='vernal'&&s.b===dinoFork)!;
const dinoBranchEnd=roadMapSegments.find(s=>s.a===dinoFork&&s.b===dinoStar)!;
if(!dinoMainStart||!dinoBranchStart||!dinoBranchEnd)throw Error('Missing Dinosaur National Monument road');
const [dinoMainWest,dinoMainEast]=splitAtPoint(dinoMainStart.points,dinoPoint);
const [,dinoSpur]=splitAtPoint([...dinoBranchStart.points,...dinoBranchEnd.points.slice(1)],dinoPoint);
const dinoMainMinutes=dinoMainStart.estimatedMinutes??0;
const dinoMainWestMinutes=dinoMainMinutes*segmentLength(dinoMainWest)/(segmentLength(dinoMainWest)+segmentLength(dinoMainEast));
const dinoSpurGeo=routeCoords('vernal','dinosaur-nm').slice(13);
const dinoSpurMinutes=dinoSpurGeo.slice(1).reduce((km,p,i)=>km+kilometers(dinoSpurGeo[i],p),0)/averageRoadSpeedKmh['State road']*60;
for(const segment of [dinoMainStart,dinoBranchStart,dinoBranchEnd]){
 spikeLegacyPoints.set(edgeKey(segment.a,segment.b),segment.points[Math.floor(segment.points.length/2)]);
 edges.splice(edges.findIndex(e=>e.a===segment.a&&e.b===segment.b&&e.road===segment.road),1);
 roadMapSegments.splice(roadMapSegments.indexOf(segment),1);
}
spaces[dinoFork]={...spaces[dinoFork],...dinoPoint,name:'US-40 / SR-149 · Dinosaur National Monument turnoff'};
verifiedJunctionIds.add(dinoFork);knownBlackDotLocations.add(dinoFork);
addGunnisonSegment('vernal',dinoFork,'Highway',dinoMainWest,dinoMainWestMinutes);
addGunnisonSegment(dinoFork,dinoMain,'Highway',dinoMainEast,dinoMainMinutes-dinoMainWestMinutes);
addGunnisonSegment(dinoFork,dinoStar,'State road',dinoSpur,dinoSpurMinutes);
// Myton town #56 and US-40 access #561 are only 1.5 map units apart.
// Keep #56, move it to the real highway junction and remove the redundant
// two-minute local spur. Preserve both red through directions.
const oldMyton='junction-us40-myton',mytonDot='myton';
const mytonPoint={x:spaces[oldMyton].x,y:spaces[oldMyton].y};
const mytonAccess=roadMapSegments.find(s=>s.a===oldMyton&&s.b===mytonDot)!;
if(!mytonAccess)throw Error('Missing Myton town access');
spikeLegacyPoints.set(oldMyton,mytonPoint);
spikeLegacyPoints.set(edgeKey(oldMyton,mytonDot),mytonPoint);
retargetedRoadDots.set(oldMyton,mytonDot);
for(const [old,target] of retargetedRoadDots)if(target===oldMyton)retargetedRoadDots.set(old,mytonDot);
edges.splice(edges.findIndex(e=>e.a===oldMyton&&e.b===mytonDot),1);
roadMapSegments.splice(roadMapSegments.indexOf(mytonAccess),1);
for(const segment of roadMapSegments.filter(s=>s.a===oldMyton||s.b===oldMyton)){
 const key=edgeKey(segment.a,segment.b);
 spikeLegacyPoints.set(key,segment.points[Math.floor(segment.points.length/2)]);
 const edge=edges.find(e=>e.a===segment.a&&e.b===segment.b&&e.road===segment.road)!;
 if(segment.a===oldMyton){segment.a=mytonDot;edge.a=mytonDot;}else{segment.b=mytonDot;edge.b=mytonDot;}
 retargetedRoadDots.set(key,edgeKey(segment.a,segment.b));
}
spaces[mytonDot]={...spaces[mytonDot],...mytonPoint};
const mytonHub=hubs.findIndex(([id])=>id===mytonDot);
if(mytonHub>=0)hubs[mytonHub]=[mytonDot,'Myton',mytonPoint.x,mytonPoint.y];
delete spaces[oldMyton];knownBlackDotLocations.delete(oldMyton);verifiedJunctionIds.delete(oldMyton);
verifiedJunctionIds.add(mytonDot);
// The last westbound SR-95 dot (#474) is less than a minute from
// the genuine SR-95/SR-276 junction (#564). Collapse the duplicate into
// the actual junction while preserving both highway directions and the
// Halls Crossing spur, and recover any saved driver or cone on #474.
const nearHalls='hanksville-natural-bridges-7',hallsJunction='junction-sr95-sr276-halls-crossing';
const nearHallsWest=roadMapSegments.find(s=>s.b===nearHalls&&s.road==='State road')!;
const nearHallsEast=roadMapSegments.find(s=>s.a===nearHalls&&s.b===hallsJunction)!;
if(!nearHallsWest||!nearHallsEast)throw Error('Missing SR-95 Halls Crossing approach');
spikeLegacyPoints.set(nearHalls,{x:spaces[nearHalls].x,y:spaces[nearHalls].y});
retargetedRoadDots.set(nearHalls,hallsJunction);
for(const segment of [nearHallsWest,nearHallsEast]){
 const key=edgeKey(segment.a,segment.b);
 spikeLegacyPoints.set(key,segment.points[Math.floor(segment.points.length/2)]);
 retargetedRoadDots.set(key,edgeKey(nearHallsWest.a,hallsJunction));
 edges.splice(edges.findIndex(e=>e.a===segment.a&&e.b===segment.b&&e.road===segment.road),1);
 roadMapSegments.splice(roadMapSegments.indexOf(segment),1);
}
addGunnisonSegment(nearHallsWest.a,hallsJunction,'State road',[...nearHallsWest.points,...nearHallsEast.points.slice(1)],(nearHallsWest.estimatedMinutes??0)+(nearHallsEast.estimatedMinutes??0));
delete spaces[nearHalls];knownBlackDotLocations.delete(nearHalls);verifiedJunctionIds.delete(nearHalls);
// In Cedar City, Kanab, Escalante and Farmington a destination is virtually at
// the town center. Stars replace #437, #438, #439 and #440 as the playable
// through spaces. Retain each real approach and its original road color.
const consolidatedTownStars=new Map([['cedar-city','suu'],['kanab','fort-kanab'],['escalante','grand-staircase'],['farmington','lagoon']]);
for(const [town,star] of consolidatedTownStars){
 const access=roadMapSegments.find(s=>s.a===town&&s.b===star)!;
 if(!access)throw Error('Missing town destination access '+town);
 const starPoint={x:spaces[star].x,y:spaces[star].y};
 const route=[...access.points.slice(0,-1),starPoint];
 spikeLegacyPoints.set(town,{x:spaces[town].x,y:spaces[town].y});
 spikeLegacyPoints.set(edgeKey(town,star),starPoint);
 retargetedRoadDots.set(town,star);
 for(const [old,target] of retargetedRoadDots)if(target===town)retargetedRoadDots.set(old,star);
 edges.splice(edges.findIndex(e=>e.a===town&&e.b===star),1);
 roadMapSegments.splice(roadMapSegments.indexOf(access),1);
 for(const segment of roadMapSegments.filter(s=>s.a===town||s.b===town)){
  const key=edgeKey(segment.a,segment.b),edge=edges.find(e=>e.a===segment.a&&e.b===segment.b&&e.road===segment.road)!;
  spikeLegacyPoints.set(key,segment.points[Math.floor(segment.points.length/2)]);
  if(segment.a===town){segment.a=star;edge.a=star;segment.points=[...route.slice().reverse(),...segment.points.slice(1)];}
  else{segment.b=star;edge.b=star;segment.points=[...segment.points,...route.slice(1)];}
  segment.estimatedMinutes=(segment.estimatedMinutes??0)+(access.estimatedMinutes??0);
  const newKey=edgeKey(segment.a,segment.b);
  retargetedRoadDots.set(key,newKey);
  const interstate=auditedInterstateEdges.get(key);
  if(interstate){auditedInterstateEdges.delete(key);auditedInterstateEdges.set(newKey,interstate);}
 }
 delete spaces[town];knownBlackDotLocations.delete(town);verifiedJunctionIds.delete(town);
 const townIndex=hubs.findIndex(([id])=>id===town);if(townIndex>=0)hubs.splice(townIndex,1);
}
// Heber Valley Railroad's passenger depot is in Heber City (450 S
// 600 W, https://hebervalleyrr.org/contact-us/). Use the existing city
// center as the single board destination instead of the mistaken rural
// railway geocode. Fold the adjacent two-minute highway junction into
// this star, and keep Soldier Hollow one ordinary road move west.
const heberRailStar='heber-valley-railroad',heberOldCity='heber-city',heberOldFork='junction-us40-us189',heberOldRailDot='heber-city-heber-valley-railroad-1';
const heberCenter={x:spaces[heberOldCity].x,y:spaces[heberOldCity].y};
const heberCityLink=roadMapSegments.find(s=>s.a===heberOldCity&&s.b===heberOldFork)!;
if(!heberCityLink)throw Error('Missing Heber city link');
const heberCityLinkPath=[heberCenter,...heberCityLink.points.slice(1)];
const oldHeberDots=new Set([heberOldCity,heberOldFork,heberOldRailDot]);
for(const id of oldHeberDots){
 spikeLegacyPoints.set(id,{x:spaces[id].x,y:spaces[id].y});
 retargetedRoadDots.set(id,heberRailStar);
 for(const [old,target] of retargetedRoadDots)if(target===id)retargetedRoadDots.set(old,heberRailStar);
}
const oldHeberBranch=roadMapSegments.filter(s=>s===heberCityLink||s.a===heberOldRailDot||s.b===heberOldRailDot);
for(const segment of oldHeberBranch){
 const key=edgeKey(segment.a,segment.b);
 spikeLegacyPoints.set(key,segment.points[Math.floor(segment.points.length/2)]);
 edges.splice(edges.findIndex(e=>e.a===segment.a&&e.b===segment.b&&e.road===segment.road),1);
 roadMapSegments.splice(roadMapSegments.indexOf(segment),1);
}
spaces[heberRailStar]={...spaces[heberRailStar],...heberCenter};
const heberRailHub=hubs.findIndex(([id])=>id===heberRailStar);
if(heberRailHub>=0)hubs[heberRailHub]=[heberRailStar,'Heber Valley Railroad',heberCenter.x,heberCenter.y];
for(const segment of roadMapSegments.filter(s=>oldHeberDots.has(s.a)||oldHeberDots.has(s.b))){
 const key=edgeKey(segment.a,segment.b),edge=edges.find(e=>e.a===segment.a&&e.b===segment.b&&e.road===segment.road)!;
 spikeLegacyPoints.set(key,segment.points[Math.floor(segment.points.length/2)]);
 const atFork=segment.a===heberOldFork||segment.b===heberOldFork;
 if(oldHeberDots.has(segment.a)){
  segment.a=heberRailStar;edge.a=heberRailStar;
  segment.points=atFork?[...heberCityLinkPath,...segment.points.slice(1)]:[heberCenter,...segment.points.slice(1)];
 }else{
  segment.b=heberRailStar;edge.b=heberRailStar;
  segment.points=atFork?[...segment.points,...heberCityLinkPath.slice().reverse().slice(1)]:[...segment.points.slice(0,-1),heberCenter];
 }
 if(atFork)segment.estimatedMinutes=(segment.estimatedMinutes??0)+(heberCityLink.estimatedMinutes??0);
 retargetedRoadDots.set(key,edgeKey(segment.a,segment.b));
}
for(const id of oldHeberDots){
 delete spaces[id];knownBlackDotLocations.delete(id);verifiedJunctionIds.delete(id);
 const index=hubs.findIndex(([hub])=>hub===id);if(index>=0)hubs.splice(index,1);
}
// Complete the I-215 belt using official Utah DOT 0215PM mainline
// geometry, with playable intersections on the existing I-15 and I-80
// mainlines. The old Snowbird and airport freeway legs share the belt
// instead of drawing a second parallel freeway.
const slcEast='junction-i215-i80-east',slcSouth='junction-i215-i15-south',slcWest='junction-i215-i80-west',slcNorth='junction-i215-i15-north';
const slcSnow='salt-lake-city-snowbird-1',slcSnowExit='interstate-access-salt-lake-city-snowbird-1--salt-lake-city-snowbird-2--1';
const slcAirportExit='interstate-access-salt-lake-city--slc-airport--1';
const slcBangerterExit='junction-i15-sr154',slcBangerterWest='junction-sr154-11400-south';
function slcMakeNode(id:string,name:string,point:MapPoint){
 if(spaces[id]){
  spaces[id]={...spaces[id],...point,name};
  for(const segment of roadMapSegments){if(segment.a===id)segment.points[0]=point;if(segment.b===id)segment.points[segment.points.length-1]=point;}
 }else spaces[id]={id,name,...point,hub:false};
 verifiedJunctionIds.add(id);knownBlackDotLocations.add(id);
}
function slcRemoveSegment(segment:RoadMapSegment){
 const key=edgeKey(segment.a,segment.b);
 spikeLegacyPoints.set(key,segment.points[Math.floor(segment.points.length/2)]);
 const index=edges.findIndex(e=>e.a===segment.a&&e.b===segment.b&&e.road===segment.road);
 if(index<0)throw Error('Missing playable Salt Lake road');
 edges.splice(index,1);roadMapSegments.splice(roadMapSegments.indexOf(segment),1);
 auditedInterstateEdges.delete(key);
}
function slcAddSegment(a:string,b:string,road:Road,points:MapPoint[],minutes:number,ref?:InterstateNumber){
 const key=edgeKey(a,b);
 // Shared interchange approaches replace parallel duplicates with one
 // playable edge, even if an older destination route used that mainline.
 const existing=roadMapSegments.find(s=>edgeKey(s.a,s.b)===key&&s.road===road);
 if(!existing)addGunnisonSegment(a,b,road,points,minutes);
 if(ref)auditedInterstateEdges.set(key,[...new Set([...(auditedInterstateEdges.get(key)??[]),ref])]);
}
function slcSplitFreeway(a:string,b:string,junction:string,ref:InterstateNumber){
 const segment=roadMapSegments.find(s=>s.a===a&&s.b===b&&s.road==='Freeway')!;
 if(!segment)throw Error('Missing Salt Lake freeway approach '+a+' '+b);
 const point={x:spaces[junction].x,y:spaces[junction].y};
 const [left,right]=splitAtPoint(segment.points,point);
 const minutes=(segment.estimatedMinutes??0)*segmentLength(left)/(segmentLength(left)+segmentLength(right));
 slcRemoveSegment(segment);
 slcAddSegment(a,junction,'Freeway',left,minutes,ref);
 slcAddSegment(junction,b,'Freeway',right,(segment.estimatedMinutes??0)-minutes,ref);
 retargetedRoadDots.set(edgeKey(a,b),edgeKey(a,junction));
}
for(const segment of slcBelt.segments){
 for(const [id,coord] of [[segment.a,segment.coordinates[0]],[segment.b,segment.coordinates.at(-1)!]] as [string,number[]][]){
  const name=id===slcEast?'I-215 / I-80 · East Belt':id===slcSouth?'I-215 / I-15 · South Belt':id===slcWest?'I-215 / I-80 · West Belt':id===slcNorth?'I-215 / I-15 · North Belt':spaces[id]?.name??'I-215 access';
  slcMakeNode(id,name,projectRoadPoint(coord as LonLat));
 }
}
slcSplitFreeway('salt-lake-city','salt-lake-city-echo-1',slcEast,80);
slcSplitFreeway('park-city-salt-lake-city-2','interstate-access-park-city-salt-lake-city-2--salt-lake-city--1',slcEast,80);
slcSplitFreeway('interstate-access-salt-lake-city--salt-lake-city-snowbird-1--1',slcSnow,slcEast,80);
slcSplitFreeway('sandy','salt-lake-city',slcSouth,15);
slcSplitFreeway('interstate-access-salt-lake-city--salt-lake-city-spanish-fork-1--1','salt-lake-city-spanish-fork-1',slcSouth,15);
slcSplitFreeway('salt-lake-city','salt-lake-city-tooele-1',slcWest,80);
slcSplitFreeway('salt-lake-city','salt-lake-city-grantsville-1',slcWest,80);
slcSplitFreeway('salt-lake-city','lagoon',slcNorth,15);
for(const [a,b] of [[slcEast,slcSnow],[slcSnow,slcSnowExit],['salt-lake-city',slcAirportExit]]){
 const segment=roadMapSegments.find(s=>s.a===a&&s.b===b&&s.road==='Freeway')!;
 if(!segment)throw Error('Missing overlapping I-215 approach');
 slcRemoveSegment(segment);
}
for(const {a,b,coordinates} of slcBelt.segments){
 const path=coordinates as LonLat[];
 const minutes=path.slice(1).reduce((sum,p,i)=>sum+kilometers(path[i],p),0)/95*60;
 slcAddSegment(a,b,'Freeway',projectPath(path),minutes,215);
}
// Bangerter Highway (SR-154) westbound from the actual I-15 Draper
// interchange to 11400 South, then the routed Daybreak/11800 South
// connector to the existing Kennecott Road access to the mine.
slcMakeNode(slcBangerterExit,'I-15 / SR-154 · Bangerter Highway',projectRoadPoint(slcBangerter.junction as LonLat));
slcMakeNode(slcBangerterWest,'SR-154 / 11400 South · Mine approach',projectRoadPoint(slcBangerter.westExit as LonLat));
slcSplitFreeway('lehi','draper',slcBangerterExit,15);
slcSplitFreeway('salt-lake-city-spanish-fork-1','salt-lake-city-spanish-fork-2',slcBangerterExit,15);
const mineJoin='salt-lake-city-bingham-canyon-mine-3';
const minePoint=projectRoadPoint(slcBangerter.mineJunction as LonLat);
const minePrev=roadMapSegments.find(s=>s.b===mineJoin&&s.road==='County road')!;
const mineNext=roadMapSegments.find(s=>s.a===mineJoin&&s.road==='County road')!;
if(!minePrev||!mineNext)throw Error('Missing Bingham Canyon Mine approach');
const [mineNorth,mineSouth]=splitAtPoint([...minePrev.points,...mineNext.points.slice(1)],minePoint);
const mineMinutes=(minePrev.estimatedMinutes??0)+(mineNext.estimatedMinutes??0);
const mineNorthMinutes=mineMinutes*segmentLength(mineNorth)/(segmentLength(mineNorth)+segmentLength(mineSouth));
slcRemoveSegment(minePrev);slcRemoveSegment(mineNext);
slcMakeNode(mineJoin,'11800 South / Kennecott Road · Bingham Canyon Mine',minePoint);
slcAddSegment(minePrev.a,mineJoin,'County road',mineNorth,mineNorthMinutes);
slcAddSegment(mineJoin,mineNext.b,'County road',mineSouth,mineMinutes-mineNorthMinutes);
const bangerterPath=slcBangerter.stateCoordinates as LonLat[];
const bangerterMinutes=bangerterPath.slice(1).reduce((sum,p,i)=>sum+kilometers(bangerterPath[i],p),0)/65*60;
slcAddSegment(slcBangerterExit,slcBangerterWest,'State road',projectPath(bangerterPath),bangerterMinutes);
slcAddSegment(slcBangerterWest,mineJoin,'County road',projectPath(slcBangerter.localCoordinates as LonLat[]),slcBangerter.localMinutes);
// #16 belongs at the official I-84/SR-30 interchange. The Idaho
// state line (#15) is not a separate road decision, and the original
// SR30 road was routed back through a duplicate freeway approach.
// Keep one mainline and one real green branch west to Park Valley.
const sr30Junction='i84-sr30-junction',oldIdahoBorder='i84-idaho-border';
const sr30Ramp='interstate-access-i84-sr30-junction--i84-sr30-junction-park-valley-1--1';
const sr30Point=projectRoadPoint(sr30Actual.junction as LonLat);
const sr30OldSouth=roadMapSegments.find(s=>s.a==='tremonton-i84-idaho-border-1'&&s.b===oldIdahoBorder)!;
const sr30OldNorth=roadMapSegments.find(s=>s.a===oldIdahoBorder&&s.b==='i84-idaho-extension-1')!;
if(!sr30OldSouth||!sr30OldNorth)throw Error('Missing I-84 state-line approaches');
const [sr30MainSouth,sr30MainNorth]=splitAtPoint(sr30OldSouth.points,sr30Point);
const sr30SouthMinutes=(sr30OldSouth.estimatedMinutes??0)*segmentLength(sr30MainSouth)/(segmentLength(sr30MainSouth)+segmentLength(sr30MainNorth));
const sr30NorthMinutes=(sr30OldSouth.estimatedMinutes??0)-sr30SouthMinutes+(sr30OldNorth.estimatedMinutes??0);
const oldSr30Ids=new Set([oldIdahoBorder,sr30Junction,sr30Ramp,'i84-sr30-junction-park-valley-1','i84-sr30-junction-park-valley-2']);
for(const id of [oldIdahoBorder,sr30Ramp]){
 spikeLegacyPoints.set(id,{x:spaces[id].x,y:spaces[id].y});
 retargetedRoadDots.set(id,sr30Junction);
 for(const [old,target] of retargetedRoadDots)if(target===id)retargetedRoadDots.set(old,sr30Junction);
}
for(const segment of roadMapSegments.filter(s=>oldSr30Ids.has(s.a)||oldSr30Ids.has(s.b)))slcRemoveSegment(segment);
for(const id of oldSr30Ids){delete spaces[id];knownBlackDotLocations.delete(id);verifiedJunctionIds.delete(id);}
const borderHub=hubs.findIndex(([id])=>id===oldIdahoBorder);
if(borderHub>=0)hubs.splice(borderHub,1);
spaces[sr30Junction]={id:sr30Junction,name:'I-84 / SR-30 · Snowville',...sr30Point,hub:true};
const sr30Hub=hubs.findIndex(([id])=>id===sr30Junction);
if(sr30Hub>=0)hubs[sr30Hub]=[sr30Junction,'I-84 / SR-30',sr30Point.x,sr30Point.y];
verifiedJunctionIds.add(sr30Junction);knownBlackDotLocations.add(sr30Junction);
slcAddSegment(sr30OldSouth.a,sr30Junction,'Freeway',sr30MainSouth,sr30SouthMinutes,84);
slcAddSegment(sr30Junction,sr30OldNorth.b,'Freeway',[...sr30MainNorth,...sr30OldNorth.points.slice(1)],sr30NorthMinutes,84);
addRoute(sr30Junction,'park-valley','State road',sr30Actual.path as LonLat[],sr30Actual.minutes,'i84-sr30-junction-park-valley',3);
for(const id of Object.keys(spaces).filter(id=>id.startsWith('i84-sr30-junction-park-valley-')))knownBlackDotLocations.add(id);
// Malad City #18 is represented on I-15 at its actual freeway exit.
// Remove the former downtown exit-and-return loop from both blue legs.
const maladDot='malad-city',maladPoint=projectRoadPoint(maladThrough.junction as LonLat);
const maladSouth=roadMapSegments.find(s=>s.b===maladDot&&s.road==='Freeway')!;
const maladNorth=roadMapSegments.find(s=>s.a===maladDot&&s.road==='Freeway')!;
if(!maladSouth||!maladNorth)throw Error('Missing Malad City freeway approach');
const [maladSouthMain]=splitAtPoint(maladSouth.points,projectRoadPoint(maladThrough.southJoin as LonLat));
const [,maladNorthMain]=splitAtPoint(maladNorth.points,projectRoadPoint(maladThrough.northJoin as LonLat));
const maladSouthPath=[...maladSouthMain,...projectPath(maladThrough.south as LonLat[]).slice(1)];
const maladNorthPath=[...projectPath(maladThrough.north as LonLat[]),...maladNorthMain.slice(1)];
const maladSouthMinutes=(maladSouth.estimatedMinutes??0)*segmentLength(maladSouthPath)/segmentLength(maladSouth.points);
const maladNorthMinutes=(maladNorth.estimatedMinutes??0)*segmentLength(maladNorthPath)/segmentLength(maladNorth.points);
slcRemoveSegment(maladSouth);slcRemoveSegment(maladNorth);
spaces[maladDot]={...spaces[maladDot],...maladPoint};
const maladHub=hubs.findIndex(([id])=>id===maladDot);
if(maladHub>=0)hubs[maladHub]=[maladDot,'Malad City, ID',maladPoint.x,maladPoint.y];
slcAddSegment(maladSouth.a,maladDot,'Freeway',maladSouthPath,maladSouthMinutes,15);
slcAddSegment(maladDot,maladNorth.b,'Freeway',maladNorthPath,maladNorthMinutes,15);
// Real Arizona shortcut: US-160 (Navajo Trail) from the existing
// AZ-98 junction near dot #325 west via Tuba City to US-89, just
// south of #179. Use US-160's actual highway geometry and join both
// preexisting routes rather than inventing a cross-country line.
const azEast='natural-bridges-rainbow-bridge-13',azWest='junction-us89-us160-tuba-city';
const azEastPoint=projectRoadPoint(azShortcut.eastJunction as LonLat),azWestPoint=projectRoadPoint(azShortcut.westJunction as LonLat);
const azOldEast=roadMapSegments.find(s=>s.b===azEast&&s.a==='natural-bridges-rainbow-bridge-12')!;
const azOldNorth=roadMapSegments.find(s=>s.a===azEast&&s.b==='natural-bridges-rainbow-bridge-14')!;
if(!azOldEast||!azOldNorth)throw Error('Missing AZ-98 / US-160 approach');
const [azEastMain,azNorthMain]=splitAtPoint([...azOldEast.points,...azOldNorth.points.slice(1)],azEastPoint);
const azOldMinutes=(azOldEast.estimatedMinutes??0)+(azOldNorth.estimatedMinutes??0);
const azEastMinutes=azOldMinutes*segmentLength(azEastMain)/(segmentLength(azEastMain)+segmentLength(azNorthMain));
slcRemoveSegment(azOldEast);slcRemoveSegment(azOldNorth);
slcMakeNode(azEast,'US-160 / AZ-98 · Shonto junction',azEastPoint);
spaces[azEast]={...spaces[azEast],name:'US-160 / AZ-98 · Shonto junction'};
slcAddSegment(azOldEast.a,azEast,'Highway',azEastMain,azEastMinutes);
slcAddSegment(azEast,azOldNorth.b,'State road',azNorthMain,azOldMinutes-azEastMinutes);
slcMakeNode(azWest,'US-89 / US-160 · Tuba City turnoff',azWestPoint);
function splitAzMainline(a:string,b:string,junction:string){
 const segment=roadMapSegments.find(r=>r.a===a&&r.b===b&&r.road==='Highway')!;
 if(!segment)throw Error('Missing Arizona highway approach');
 const [left,right]=splitAtPoint(segment.points,spaces[junction]);
 const minutes=(segment.estimatedMinutes??0)*segmentLength(left)/(segmentLength(left)+segmentLength(right));
 slcRemoveSegment(segment);
 slcAddSegment(a,junction,'Highway',left,minutes);
 slcAddSegment(junction,b,'Highway',right,(segment.estimatedMinutes??0)-minutes);
 retargetedRoadDots.set(edgeKey(a,b),edgeKey(a,junction));
}
splitAzMainline('page-kayenta-4','page-kayenta-5',azEast);
splitAzMainline('page-monument-valley-4','page-monument-valley-5',azEast);
splitAzMainline('page-grand-canyon-south-rim-4','page-grand-canyon-south-rim-5',azWest);
addRoute(azEast,azWest,'Highway',azShortcut.path as LonLat[],azShortcut.minutes,'us160-tuba-city',3);
for(const id of Object.keys(spaces).filter(id=>id.startsWith('us160-tuba-city-')))knownBlackDotLocations.add(id);
// #326 is the actual AZ-98 turnoff toward the Rainbow Bridge trail
// access. Fold the duplicate AZ-98 dots on the parallel Page-to-Kayenta
// routes into the two shared junctions (#325 and #326).
const rainbowJunction='natural-bridges-rainbow-bridge-14';
const rainbowPoint=projectRoadPoint([-110.795223,36.580669]);
const rainbowMain=roadMapSegments.find(r=>r.a===azEast&&r.b===rainbowJunction)!;
const rainbowAccess=roadMapSegments.find(r=>r.a===rainbowJunction&&r.b==='natural-bridges-rainbow-bridge-15')!;
if(!rainbowMain||!rainbowAccess)throw Error('Missing Rainbow Bridge approach');
const [rainbowShared,rainbowBranch]=splitAtPoint([...rainbowMain.points,...rainbowAccess.points.slice(1)],rainbowPoint);
const rainbowMinutes=(rainbowMain.estimatedMinutes??0)+(rainbowAccess.estimatedMinutes??0);
const sharedRainbowMinutes=rainbowMinutes*segmentLength(rainbowShared)/(segmentLength(rainbowShared)+segmentLength(rainbowBranch));
slcRemoveSegment(rainbowMain);slcRemoveSegment(rainbowAccess);
slcMakeNode(rainbowJunction,'AZ-98 · Rainbow Bridge approach turnoff',rainbowPoint);
spaces[rainbowJunction]={...spaces[rainbowJunction],name:'AZ-98 · Rainbow Bridge approach turnoff'};
slcAddSegment(azEast,rainbowJunction,'State road',rainbowShared,sharedRainbowMinutes);
slcAddSegment(rainbowJunction,rainbowAccess.b,'County road',rainbowBranch,rainbowMinutes-sharedRainbowMinutes);
for(const [previous,duplicate] of [['page-kayenta-3','page-kayenta-4'],['page-monument-valley-3','page-monument-valley-4']]){
 const old=roadMapSegments.find(r=>r.a===previous&&r.b===duplicate)!;
 const overlap=roadMapSegments.find(r=>r.a===duplicate&&r.b===azEast)!;
 if(!old||!overlap)throw Error('Missing duplicated AZ-98 approach');
 const [before]=splitAtPoint([...old.points,...overlap.points.slice(1)],rainbowPoint);
 const minutes=((old.estimatedMinutes??0)+(overlap.estimatedMinutes??0))*segmentLength(before)/(segmentLength(old.points)+segmentLength(overlap.points));
 spikeLegacyPoints.set(duplicate,{x:spaces[duplicate].x,y:spaces[duplicate].y});
 retargetedRoadDots.set(duplicate,rainbowJunction);
 slcRemoveSegment(old);slcRemoveSegment(overlap);
 slcAddSegment(previous,rainbowJunction,'State road',before,minutes);
 delete spaces[duplicate];knownBlackDotLocations.delete(duplicate);verifiedJunctionIds.delete(duplicate);
}
// #362 represents the actual US-163 / Navajo Mountain Road turnoff.
// Three old destination routes traced that same highway in parallel.
// Join them at the true turn and remove the nearby duplicate road dots.
const navajoTurn='bluff-navajo-mountain-7',navajoPoint=projectRoadPoint([-110.270443,36.85489]);
const navajoBefore=roadMapSegments.find(r=>r.b===navajoTurn)!;
const navajoAfter=roadMapSegments.find(r=>r.a===navajoTurn)!;
if(!navajoBefore||!navajoAfter)throw Error('Missing Navajo Mountain approach');
const [navajoHighway,navajoBranch]=splitAtPoint([...navajoBefore.points,...navajoAfter.points.slice(1)],navajoPoint);
const navajoMinutes=(navajoBefore.estimatedMinutes??0)+(navajoAfter.estimatedMinutes??0);
const navajoMainMinutes=navajoMinutes*segmentLength(navajoHighway)/(segmentLength(navajoHighway)+segmentLength(navajoBranch));
slcRemoveSegment(navajoBefore);slcRemoveSegment(navajoAfter);
slcMakeNode(navajoTurn,'US-163 · Navajo Mountain Road turnoff',navajoPoint);
spaces[navajoTurn]={...spaces[navajoTurn],name:'US-163 · Navajo Mountain Road turnoff'};
slcAddSegment(navajoBefore.a,navajoTurn,'Highway',navajoHighway,navajoMainMinutes);
slcAddSegment(navajoTurn,navajoAfter.b,'County road',navajoBranch,navajoMinutes-navajoMainMinutes);
for(const duplicate of ['monument-valley-kayenta-1','page-monument-valley-8','natural-bridges-rainbow-bridge-8']){
 const before=roadMapSegments.find(s=>s.b===duplicate)!;
 const after=roadMapSegments.find(s=>s.a===duplicate)!;
 if(!before||!after)throw Error('Missing US-163 duplicate approach '+duplicate);
 const [left,right]=splitAtPoint([...before.points,...after.points.slice(1)],navajoPoint);
 const minutes=(before.estimatedMinutes??0)+(after.estimatedMinutes??0);
 const beforeMinutes=minutes*segmentLength(left)/(segmentLength(left)+segmentLength(right));
 spikeLegacyPoints.set(duplicate,{x:spaces[duplicate].x,y:spaces[duplicate].y});
 retargetedRoadDots.set(duplicate,navajoTurn);
 slcRemoveSegment(before);slcRemoveSegment(after);
 slcAddSegment(before.a,navajoTurn,'Highway',left,beforeMinutes);
 slcAddSegment(navajoTurn,after.b,'Highway',right,minutes-beforeMinutes);
 delete spaces[duplicate];knownBlackDotLocations.delete(duplicate);verifiedJunctionIds.delete(duplicate);
}
// US-191 is a US highway even when a destination approach shares it.
// Use audited UDOT 0191PM centerline spans, retaining blue precedence
// on interstate concurrencies and leaving actual state/local branches
// their own colors. Match neighboring identical turnoffs to a single
// node; partial spans create authentic road-change decision points.
const us191Spans=us191Audit.spans as Record<string,number[][]>;
const us191NewJunctions:string[]=[];
for(const segment of [...roadMapSegments]){
 if(segment.road==='Freeway'||segment.road==='Highway')continue;
 const spans=us191Spans[segment.a+'>'+segment.b];
 if(!spans)continue;
 const edge=edges.find(e=>e.a===segment.a&&e.b===segment.b&&e.road===segment.road)!;
 if(spans.length===1&&spans[0][0]===0&&spans[0][1]===1){segment.road='Highway';edge.road='Highway';continue;}
 const breaks=[...new Set([0,1,...spans.flat()])].sort((a,b)=>a-b);
 const cum=[0];for(let i=1;i<segment.points.length;i++)cum.push(cum[i-1]+Math.hypot(segment.points[i].x-segment.points[i-1].x,segment.points[i].y-segment.points[i-1].y));
 const length=cum.at(-1)!;
 const at=(fraction:number)=>{
  if(fraction===0)return {x:spaces[segment.a].x,y:spaces[segment.a].y};
  if(fraction===1)return {x:spaces[segment.b].x,y:spaces[segment.b].y};
  const d=fraction*length,i=cum.findIndex(x=>x>=d);
  const t=(d-cum[i-1])/(cum[i]-cum[i-1]||1),a=segment.points[i-1],b=segment.points[i];
  return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t};
 };
 const path:{a:string;b:string;road:Road;points:MapPoint[];minutes:number}[]=[];
 let a=segment.a;
 for(let i=1;i<breaks.length;i++){
  const start=breaks[i-1],end=breaks[i],point=at(end),middle=(start+end)/2;
  const is191=spans.some(([lo,hi])=>middle>=lo&&middle<=hi);
  let b=segment.b;
  if(end!==1){
   b=us191NewJunctions.find(id=>id!==a&&Math.hypot(spaces[id].x-point.x,spaces[id].y-point.y)<.65)??`us191-junction-${segment.a}--${segment.b}--${i}`;
   if(!spaces[b]){spaces[b]={id:b,name:'US-191 · road junction',...point,hub:false};us191NewJunctions.push(b);}
   verifiedJunctionIds.add(b);knownBlackDotLocations.add(b);
  }
  const points=[at(start),...segment.points.filter((_,n)=>cum[n]>start*length&&cum[n]<end*length),point];
  if(a!==b)path.push({a,b,road:is191?'Highway':segment.road,points,minutes:(segment.estimatedMinutes??0)*(end-start)});
  a=b;
 }
 slcRemoveSegment(segment);
 for(const item of path)slcAddSegment(item.a,item.b,item.road,item.points,item.minutes);
 if(path.length)retargetedRoadDots.set(edgeKey(segment.a,segment.b),edgeKey(path[0].a,path[0].b));
}
// Reuse existing road dots at actual junctions and remove parallel approaches.
function repairSegment(a:string,b:string,road?:Road){
 const s=roadMapSegments.find(s=>edgeKey(s.a,s.b)===edgeKey(a,b)&&(!road||s.road===road));
 if(!s)throw Error('Missing cleanup segment '+a+' '+b);
 return s;
}
function repairOriented(s:RoadMapSegment,a:string){return s.a===a?[...s.points]:[...s.points].reverse();}
function repairJoined(a:string,b:string,c:string,road?:Road){
 const s=repairSegment(a,b,road),t=repairSegment(b,c,road);
 const points=[...repairOriented(s,a),...repairOriented(t,b).slice(1)];
 const minutes=(s.estimatedMinutes??0)+(t.estimatedMinutes??0);
 slcRemoveSegment(s);slcRemoveSegment(t);
 return {points,minutes};
}
function repairRetire(ids:string[],candidates:string[]){
 for(const id of ids){
  const old=spaces[id]; if(!old)continue;
  const point={x:old.x,y:old.y};
  const target=candidates.reduce((best,k)=>Math.hypot(spaces[k].x-point.x,spaces[k].y-point.y)<Math.hypot(spaces[best].x-point.x,spaces[best].y-point.y)?k:best);
  spikeLegacyPoints.set(id,point);
  for(const [key,value] of retargetedRoadDots)if(value===id)retargetedRoadDots.set(key,target);
  retargetedRoadDots.set(id,target);
  delete spaces[id];knownBlackDotLocations.delete(id);verifiedJunctionIds.delete(id);
  const i=hubs.findIndex(([hub])=>hub===id);if(i>=0)hubs.splice(i,1);
 }
}
const meadowStar='meadow-lava-tubes';
const meadowMain=repairSegment('beaver-fillmore-2','fillmore','Freeway');
const [meadowBefore,meadowAfter]=splitAtPoint(repairOriented(meadowMain,'beaver-fillmore-2'),spaces[meadowStar]);
const meadowMinutes=(meadowMain.estimatedMinutes??0)*segmentLength(meadowBefore)/(segmentLength(meadowBefore)+segmentLength(meadowAfter));
slcRemoveSegment(meadowMain);
const meadowOld=['meadow','interstate-access-fillmore--meadow--1','salina-meadow-lava-tubes-4','salina-meadow-lava-tubes-5','salina-meadow-lava-tubes-6'];
for(const s of roadMapSegments.filter(s=>meadowOld.includes(s.a)||meadowOld.includes(s.b)))slcRemoveSegment(s);
slcAddSegment('beaver-fillmore-2',meadowStar,'Freeway',meadowBefore,meadowMinutes,15);
slcAddSegment(meadowStar,'fillmore','Freeway',meadowAfter,(meadowMain.estimatedMinutes??0)-meadowMinutes,15);
repairRetire(meadowOld,[meadowStar,'fillmore','fillmore-nephi-1','beaver-fillmore-2','interstate-access-nephi-salina-3--nephi-salina-4--1']);
// One interchange at Cove Fort, and one actual SR-120 freeway exit at Richfield.
const coveJoin=repairJoined('junction-i15-i70','junction-i70-cove-fort','cove-fort-salina-1','Freeway');
slcAddSegment('junction-i15-i70','cove-fort-salina-1','Freeway',coveJoin.points,coveJoin.minutes,70);
const richExit='interstate-access-richfield--richfield-cove-fort-1--1';
const richOld=['interstate-access-richfield--richfield-fremont-indian-1--1','interstate-access-circleville-richfield-2--richfield--1'];
const richMain=repairJoined('cove-fort-salina-1','cove-fort-salina-2','salina','Freeway');
const [richWest,richEast]=splitAtPoint(richMain.points,spaces[richExit]);
const richMinutes=richMain.minutes*segmentLength(richWest)/(segmentLength(richWest)+segmentLength(richEast));
slcAddSegment('cove-fort-salina-1',richExit,'Freeway',richWest,richMinutes,70);
slcAddSegment(richExit,'salina','Freeway',richEast,richMain.minutes-richMinutes,70);
const richRetired=['cove-fort','junction-i70-cove-fort','richfield-cove-fort-1','richfield-cove-fort-2','cove-fort-salina-2',...richOld];
for(const s of roadMapSegments.filter(s=>richRetired.includes(s.a)||richRetired.includes(s.b))){
 const a=richOld.includes(s.a)?richExit:s.a,b=richOld.includes(s.b)?richExit:s.b;
 const replace=(a!==s.a||b!==s.b)&&a!=='richfield'&&b!=='richfield';
 slcRemoveSegment(s);
 if(replace)slcAddSegment(a,b,s.road,s.points,s.estimatedMinutes??0,s.road==='Freeway'?70:undefined);
}
slcRemoveSegment(repairSegment('salina','richfield','Freeway'));
repairRetire(richRetired,['junction-i15-i70','cove-fort-salina-1',richExit,'richfield','salina']);
const sr73West='tooele-dugway-1',sr73Faust='junction-sr73-faust',sr73Mid='spanish-fork-camp-floyd-4',sr73Saratoga='spanish-fork-camp-floyd-3',sr145Exit='interstate-access-spanish-fork-camp-floyd-2--spanish-fork-camp-floyd-3--1';
const sr36Combined=repairJoined('tooele',sr73West,'tooele-dugway-2','State road');
const sr36Point=projectRoadPoint(sr73CampFloyd.sr36Junction as LonLat);
const [sr36North,sr36South]=splitAtPoint(sr36Combined.points,sr36Point);
const sr36Minutes=sr36Combined.minutes*segmentLength(sr36North)/(segmentLength(sr36North)+segmentLength(sr36South));
slcMakeNode(sr73West,'SR-36 / SR-73 junction',sr36Point);
slcAddSegment('tooele',sr73West,'State road',sr36North,sr36Minutes);
slcAddSegment(sr73West,'tooele-dugway-2','State road',sr36South,sr36Combined.minutes-sr36Minutes);
const keepSr73=new Set([sr73Mid,sr73Saratoga,sr145Exit]);
const oldCamp=Object.keys(spaces).filter(id=>/spanish-fork-(camp-floyd|fairfield)|^fairfield$/.test(id)&&!keepSr73.has(id));
for(const s of roadMapSegments.filter(s=>oldCamp.includes(s.a)||oldCamp.includes(s.b)||keepSr73.has(s.a)||keepSr73.has(s.b)))slcRemoveSegment(s);
const oldVernon=repairSegment('camp-floyd','camp-floyd-vernon-1','State road');
const faustPoint=projectRoadPoint(sr73CampFloyd.faustJunction as LonLat);
const [oldCampRoad,faustVernon]=splitAtPoint(repairOriented(oldVernon,'camp-floyd'),faustPoint);
slcRemoveSegment(oldVernon);
slcMakeNode(sr73Faust,'SR-73 / Faust Road junction',faustPoint);
slcMakeNode(sr73Mid,'SR-73 · Cedar Valley',projectRoadPoint(sr73CampFloyd.midpoint as LonLat));
slcMakeNode(sr73Saratoga,'SR-73 / SR-145 · Saratoga Springs',projectRoadPoint(sr73CampFloyd.saratogaJunction as LonLat));
slcMakeNode(sr145Exit,'I-15 / SR-145 · Pioneer Crossing',projectRoadPoint(sr73CampFloyd.i15Junction as LonLat));
slcSplitFreeway('orem','lehi',sr145Exit,15);
slcSplitFreeway('salt-lake-city-spanish-fork-2','salt-lake-city-spanish-fork-3',sr145Exit,15);
for(const [a,b,path,minutes] of [
 [sr73West,sr73Faust,sr73CampFloyd.west,19],
 [sr73Faust,'camp-floyd',sr73CampFloyd.faustCamp,8],
 ['camp-floyd',sr73Mid,sr73CampFloyd.campMid,13],
 [sr73Mid,sr73Saratoga,sr73CampFloyd.midSaratoga,12],
 [sr73Saratoga,sr145Exit,sr73CampFloyd.saratogaI15,11],
] as [string,string,number[][],number][])slcAddSegment(a,b,'State road',projectPath(path as LonLat[]),minutes);
slcAddSegment(sr73Faust,'camp-floyd-vernon-1','County road',faustVernon,(oldVernon.estimatedMinutes??0)*segmentLength(faustVernon)/(segmentLength(oldCampRoad)+segmentLength(faustVernon)));
repairRetire(oldCamp,['camp-floyd',sr73Mid,sr73Saratoga,sr145Exit,'spanish-fork','orem','lehi']);

const sr95Spans=sr95Audit.spans as Record<string,number[][]>;
const sr95NewJunctions:string[]=[];
for(const segment of [...roadMapSegments]){
 if(segment.road==='Freeway'||segment.road==='Highway'||segment.road==='State road')continue;
 const spans=sr95Spans[segment.a+'>'+segment.b];
 if(!spans)continue;
 const edge=edges.find(e=>e.a===segment.a&&e.b===segment.b&&e.road===segment.road)!;
 if(spans.length===1&&spans[0][0]===0&&spans[0][1]>=.95){segment.road='State road';edge.road='State road';continue;}
 const breaks=[...new Set([0,1,...spans.flat()])].sort((a,b)=>a-b);
 const cum=[0];for(let i=1;i<segment.points.length;i++)cum.push(cum[i-1]+Math.hypot(segment.points[i].x-segment.points[i-1].x,segment.points[i].y-segment.points[i-1].y));
 const length=cum.at(-1)!;
 const at=(fraction:number)=>{
  if(fraction===0)return {x:spaces[segment.a].x,y:spaces[segment.a].y};
  if(fraction===1)return {x:spaces[segment.b].x,y:spaces[segment.b].y};
  const d=fraction*length,i=cum.findIndex(x=>x>=d);
  const t=(d-cum[i-1])/(cum[i]-cum[i-1]||1),a=segment.points[i-1],b=segment.points[i];
  return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t};
 };
 const path:{a:string;b:string;road:Road;points:MapPoint[];minutes:number}[]=[];
 let a=segment.a;
 for(let i=1;i<breaks.length;i++){
  const start=breaks[i-1],end=breaks[i],point=at(end),middle=(start+end)/2;
  const is95=spans.some(([lo,hi])=>middle>=lo&&middle<=hi);
  let b=segment.b;
  if(end!==1){
   b=sr95NewJunctions.find(id=>id!==a&&Math.hypot(spaces[id].x-point.x,spaces[id].y-point.y)<.65)??`sr95-junction-${segment.a}--${segment.b}--${i}`;
   if(!spaces[b]){spaces[b]={id:b,name:'SR-95 · road junction',...point,hub:false};sr95NewJunctions.push(b);}
   verifiedJunctionIds.add(b);knownBlackDotLocations.add(b);
  }
  const points=[at(start),...segment.points.filter((_,n)=>cum[n]>start*length&&cum[n]<end*length),point];
  if(a!==b)path.push({a,b,road:is95?'State road':segment.road,points,minutes:(segment.estimatedMinutes??0)*(end-start)});
  a=b;
 }
 slcRemoveSegment(segment);
 for(const item of path)slcAddSegment(item.a,item.b,item.road,item.points,item.minutes);
 if(path.length)retargetedRoadDots.set(edgeKey(segment.a,segment.b),edgeKey(path[0].a,path[0].b));
}

// NV-487 meets US-6/50 northwest of Baker. Keep the existing dot number
// at the actual turnoff and the park star at its visitor center on NV-487.
const basinDot='milford-baker-6',basinPark='baker';
const basinRoad=repairJoined('milford-baker-5',basinDot,basinPark,'State road');
const [basinSouth]=splitAtPoint(basinRoad.points,projectRoadPoint(greatBasinAccess.start as LonLat));
const basinWest=repairSegment('ely-baker-3',basinPark,'Highway');
const basinEast=repairSegment(basinPark,'baker-delta-1','Highway');
const basinJunction=projectRoadPoint(greatBasinAccess.junction as LonLat);
const [basinWestPath]=splitAtPoint(repairOriented(basinWest,'ely-baker-3'),basinJunction);
const basinRedEast=[...projectPath(greatBasinAccess.redEast as LonLat[]),...repairOriented(basinEast,basinPark).slice(1)];
slcRemoveSegment(basinWest);slcRemoveSegment(basinEast);
slcMakeNode(basinDot,'US-6 / US-50 / NV-487 · Great Basin turnoff',basinJunction);
const basinVisitor=projectRoadPoint(greatBasinAccess.visitor as LonLat);
spaces[basinPark]={...spaces[basinPark],...basinVisitor,name:'Great Basin National Park'};
const basinHubIndex=hubs.findIndex(([id])=>id===basinPark);
hubs[basinHubIndex]=[basinPark,'Road Junction',basinVisitor.x,basinVisitor.y];
slcAddSegment('ely-baker-3',basinDot,'Highway',basinWestPath,15);
slcAddSegment(basinDot,'baker-delta-1','Highway',basinRedEast,23);
slcAddSegment('milford-baker-5',basinPark,'State road',[...basinSouth,...projectPath(greatBasinAccess.south as LonLat[]).slice(1)],26);
slcAddSegment(basinPark,basinDot,'State road',projectPath(greatBasinAccess.north as LonLat[]),8);

// One US-163 corridor south of Bluff; real SR-261/SR-316 branches,
// rather than overlapping routes that draw multiple road colors.
const gooseTurn='bluff-monument-valley-2',gooseFork='bluff-goosenecks-2',bluffStart='us191-junction-bluff--bluff-monument-valley-1--2';
const mvTurn='bluff-navajo-mountain-6',mvEnd='bluff-navajo-mountain-7';
const gooseMain=repairJoined('bluff-navajo-mountain-2','bluff-navajo-mountain-3','bluff-navajo-mountain-4','County road');
const [gooseBefore,gooseAfter]=splitAtPoint(gooseMain.points,projectRoadPoint(goosenecksAccess.junction as LonLat));
const gooseToBluff=repairJoined(bluffStart,'bluff-navajo-mountain-1','bluff-navajo-mountain-2','County road');
const mvMain=repairJoined('bluff-navajo-mountain-5',mvTurn,mvEnd);
const [mvBefore,mvAfter]=splitAtPoint(mvMain.points,projectRoadPoint(goosenecksAccess.monumentTurn as LonLat));
const oldBluffPaths=['bluff-monument-valley-3','bluff-navajo-mountain-1','bluff-navajo-mountain-2','bluff-navajo-mountain-3','bluff-goosenecks-1','bluff-valley-of-the-gods-1','bluff-valley-of-the-gods-2','bluff-valley-of-the-gods-3'];
// main red leg retains the real SR-261 fork and formerly separate Navajo
// route's road dots. Each shared segment has a single playable edge.
for(const s of roadMapSegments.filter(s=>oldBluffPaths.includes(s.a)||oldBluffPaths.includes(s.b)||s.a===gooseTurn||s.b===gooseTurn||s.a===gooseFork||s.b===gooseFork||s.a==='bluff-monument-valley-1'||s.b==='bluff-monument-valley-1'||(edgeKey(s.a,s.b)===edgeKey('monument-valley',mvEnd))))slcRemoveSegment(s);
slcMakeNode(gooseTurn,'US-163 / SR-261 · Goosenecks turnoff',projectRoadPoint(goosenecksAccess.junction as LonLat));

slcMakeNode(mvTurn,'US-163 · Monument Valley turnoff',projectRoadPoint(goosenecksAccess.monumentTurn as LonLat));
const bluffUnified=[...gooseToBluff.points,...gooseBefore.slice(1)];
const [bluffFirst,bluffSecond]=splitAtPoint(bluffUnified,spaces['bluff-monument-valley-1']);
slcMakeNode('bluff-monument-valley-1','US-163 · Bluff–Mexican Hat',bluffFirst.at(-1)!);
slcAddSegment(bluffStart,'bluff-monument-valley-1','Highway',bluffFirst,13);
slcAddSegment('bluff-monument-valley-1',gooseTurn,'Highway',bluffSecond,18);
slcAddSegment(gooseTurn,'bluff-navajo-mountain-4','Highway',gooseAfter,12);
const mvIntermediate=repairSegment('bluff-navajo-mountain-4','bluff-navajo-mountain-5');
const mvMidPath=mvIntermediate.points;slcRemoveSegment(mvIntermediate);slcAddSegment(mvIntermediate.a,mvIntermediate.b,'Highway',mvMidPath,mvIntermediate.estimatedMinutes??0);
slcAddSegment('bluff-navajo-mountain-5',mvTurn,'Highway',mvBefore,15);
slcAddSegment(mvTurn,mvEnd,'Highway',mvAfter,14);
slcAddSegment(mvTurn,'monument-valley','Highway',projectPath(goosenecksAccess.monument as LonLat[]),14);
slcAddSegment(gooseTurn,'goosenecks','State road',projectPath([...goosenecksAccess.sr261Short,...goosenecksAccess.goosenecks.slice(1)] as LonLat[]),11);
slcAddSegment(gooseTurn,'valley-of-the-gods','County road',projectPath([...goosenecksAccess.sr261Short,...goosenecksAccess.valley.slice(1)] as LonLat[]),20);
repairRetire([...oldBluffPaths,gooseFork],[bluffStart,gooseTurn,'bluff-navajo-mountain-4','bluff-navajo-mountain-5',mvTurn,'monument-valley','valley-of-the-gods','goosenecks']);
const bluffNear='us191-junction-bluff--bluff-monument-valley-1--1';
for(const s of roadMapSegments.filter(s=>edgeKey(s.a,s.b)===edgeKey('bluff',bluffNear))){slcRemoveSegment(s);slcAddSegment('bluff',bluffNear,'Highway',repairOriented(s,'bluff'),s.estimatedMinutes??0);}
// Kayenta has two nearly identical US-160/US-163 markers. Consolidate
// the duplicate into the existing named city dot and keep connected roads.
const kayentaDuplicate='page-monument-valley-7';
const kayentaPoint={x:spaces[kayentaDuplicate].x,y:spaces[kayentaDuplicate].y};
slcMakeNode('kayenta','Kayenta, AZ · US-160 / US-163',kayentaPoint);
const kayentaHubIndex=hubs.findIndex(([id])=>id==='kayenta');hubs[kayentaHubIndex]=['kayenta','Kayenta, AZ',kayentaPoint.x,kayentaPoint.y];
for(const s of roadMapSegments.filter(s=>s.a===kayentaDuplicate||s.b===kayentaDuplicate)){
 const a=s.a===kayentaDuplicate?'kayenta':s.a,b=s.b===kayentaDuplicate?'kayenta':s.b;
 slcRemoveSegment(s);slcAddSegment(a,b,s.road,s.points,s.estimatedMinutes??0);
}
repairRetire([kayentaDuplicate],['kayenta']);

// Northern Wasatch Front: follow the audited interstate centerlines and
// consolidate the overlapping destination approaches into one road graph.
const northOgdenExit='interstate-access-ogden--ogden-logan-1--1';
const northI84='interstate-access-ogden--ogden-park-city-1--1';
const wasatchUS89='ogden-park-city-1';
const northMid='ogden-logan-1',eastMid='ogden-echo-2';
const northData=ogdenCorridor.points,northPaths=ogdenCorridor.paths;
const northRetired=['layton','interstate-access-farmington--cherry-hill--1','interstate-access-ogden--hill-aerospace-museum--1','interstate-access-ogden-logan-1--ogden-logan-2--1','ogden-echo-1','ogden-park-city-2','ogden-park-city-3','ogden-park-city-4'];
const northPairs=[['kaysville','lagoon'],['junction-i15-sr108','ogden'],['ogden','brigham-city'],['brigham-city','tremonton'],['ogden',northOgdenExit],[northOgdenExit,northMid],['ogden',northI84],[northI84,wasatchUS89],[eastMid,'echo']];
const coalvilleApproach=repairSegment('ogden-park-city-4','ogden-park-city-5','Freeway');
const loganAnchor={x:spaces['ogden-logan-2'].x,y:spaces['ogden-logan-2'].y};
const [northBrighamUS91]=splitAtPoint(projectPath(northPaths.brighamUS91 as LonLat[]),loganAnchor);
for(const segment of roadMapSegments.filter(s=>northRetired.includes(s.a)||northRetired.includes(s.b)||northPairs.some(([a,b])=>edgeKey(a,b)===edgeKey(s.a,s.b))))slcRemoveSegment(segment);
function wasatchPoint(id:string,name:string,point:LonLat){
 const p=projectRoadPoint(point);slcMakeNode(id,name,p);
 const i=hubs.findIndex(([hub])=>hub===id);if(i>=0){const original=hubs[i];hubs[i]=[original[0],original[1],p.x,p.y];}
}
wasatchPoint('brigham-city','Brigham City · I-15 / US-91',northData.brigham as LonLat);
wasatchPoint(northOgdenExit,'Ogden · I-15 exit',northData.ogdenExit as LonLat);
wasatchPoint(northI84,'I-15 / I-84 · South Ogden junction',northData.i84 as LonLat);
wasatchPoint(wasatchUS89,'I-84 / US-89 · Weber Canyon',northData.us89 as LonLat);
wasatchPoint(northMid,'I-15 · Ogden–Brigham City',northData.northMid as LonLat);
wasatchPoint('kaysville','Kaysville · I-15 exit 328',northData.kaysville as LonLat);
wasatchPoint(eastMid,'I-84 · Weber Canyon',northData.eastMid as LonLat);
wasatchPoint('cherry-hill','Cherry Hill Water Park, Kaysville',northData.cherry as LonLat);
for(const [a,b,path,minutes,ref] of [
 ['lagoon','kaysville',northPaths.lagoonKaysville,6,15],
 ['kaysville','junction-i15-sr108',northPaths.kaysvilleSR108,8,15],
 ['junction-i15-sr108',northI84,northPaths.sr108I84,9,15],
 [northI84,northOgdenExit,northPaths.i84Ogden,6,15],
 [northOgdenExit,northMid,northPaths.ogdenMid,15,15],
 [northMid,'brigham-city',northPaths.midBrigham,10,15],
 ['brigham-city','tremonton',northPaths.brighamTremonton,19,15],
 [northI84,wasatchUS89,northPaths.i84US89,8,84],
 [wasatchUS89,eastMid,northPaths.i84East1,17,84],
 [eastMid,'echo',northPaths.i84East2,17,84]
] as [string,string,number[][],number,InterstateNumber][])slcAddSegment(a,b,'Freeway',projectPath(path as LonLat[]),minutes,ref);
slcAddSegment('brigham-city','ogden-logan-2','Highway',northBrighamUS91,13);
slcAddSegment('ogden',northOgdenExit,'County road',projectPath(northPaths.ogdenAccess as LonLat[]),4);
// Weber State is a through destination on the US-89 board corridor rather
// than a separate county-road spur. Snap the campus to the nearest point on
// the existing red route, preserve its card/space ID, and inherit the actual
// approach geometry and travel time in both directions.
const weberUS89Path=projectPath(northPaths.ogdenUS89 as LonLat[]);
const weberCampus=spaces['weber-state'];
let weberRoadPoint=weberUS89Path[0],weberRoadDistance=Infinity;
for(let i=1;i<weberUS89Path.length;i++){
 const a=weberUS89Path[i-1],b=weberUS89Path[i],dx=b.x-a.x,dy=b.y-a.y;
 const t=Math.max(0,Math.min(1,((weberCampus.x-a.x)*dx+(weberCampus.y-a.y)*dy)/(dx*dx+dy*dy||1)));
 const point={x:a.x+dx*t,y:a.y+dy*t},distance=Math.hypot(weberCampus.x-point.x,weberCampus.y-point.y);
 if(distance<weberRoadDistance){weberRoadPoint=point;weberRoadDistance=distance;}
}
const [weberNorth, weberSouth]=splitAtPoint(weberUS89Path,weberRoadPoint);
const weberNorthMinutes=10*segmentLength(weberNorth)/(segmentLength(weberNorth)+segmentLength(weberSouth));
slcRemoveSegment(repairSegment('ogden','weber-state','County road'));
slcMakeNode('weber-state','Weber State University',weberRoadPoint);
const weberHub=hubs.findIndex(([id])=>id==='weber-state');
if(weberHub>=0){const [id,name]=hubs[weberHub];hubs[weberHub]=[id,name,weberRoadPoint.x,weberRoadPoint.y];}
slcAddSegment('ogden','weber-state','Highway',weberNorth,weberNorthMinutes);
slcAddSegment('weber-state',wasatchUS89,'Highway',weberSouth,10-weberNorthMinutes);
slcAddSegment(northI84,'hill-aerospace-museum','County road',projectPath(northPaths.hill as LonLat[]),7);
slcAddSegment('kaysville','cherry-hill','County road',projectPath(northPaths.cherry as LonLat[]),7);
slcAddSegment('cherry-hill','lagoon','County road',projectPath(northPaths.cherryLagoon as LonLat[]),7);
slcAddSegment('coalville','ogden-park-city-5','Freeway',coalvilleApproach.points,coalvilleApproach.estimatedMinutes??17,80);
repairRetire(northRetired,['junction-i15-sr108','kaysville','lagoon','cherry-hill',northI84,northOgdenExit,'ogden','brigham-city',wasatchUS89,eastMid,'echo','coalville']);

// The Logan home-base circle was visually on top of the nearby USU star.
// Move that playable dot west along the existing US-89/91 approach, not
// off-road. Preserve the remainder of the routed streets for eastbound trips.
const loganApproach=repairSegment('ogden-logan-2','logan','Highway');
const loganRoute=repairOriented(loganApproach,'ogden-logan-2');
const loganOld={x:spaces.logan.x,y:spaces.logan.y},usuPoint=spaces.usu;
let loganWest:MapPoint|undefined;
for(let n=loganRoute.length-1;n>0&&!loganWest;n--){
 const a=loganRoute[n],b=loganRoute[n-1],steps=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/.15));
 for(let i=0;i<=steps;i++){const t=i/steps,p={x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t};if(p.x<=loganOld.x-3&&Math.hypot(p.x-usuPoint.x,p.y-usuPoint.y)>=11.2){loganWest=p;break;}}
}
if(!loganWest)throw Error('Could not place Logan home base west of Utah State University');
const [loganWestRoad,loganTownRoad]=splitAtPoint(loganRoute,loganWest);
const loganTotal=segmentLength(loganWestRoad)+segmentLength(loganTownRoad);
const loganTailMinutes=(loganApproach.estimatedMinutes??19)*segmentLength(loganTownRoad)/loganTotal;
const loganOutgoing=roadMapSegments.filter(s=>s!==loganApproach&&(s.a==='logan'||s.b==='logan')).map(s=>({s,to:s.a==='logan'?s.b:s.a,points:repairOriented(s,'logan')}));
slcRemoveSegment(loganApproach);
for(const {s} of loganOutgoing)slcRemoveSegment(s);
slcMakeNode('logan','Logan',loganWest);
const loganHubIndex=hubs.findIndex(([id])=>id==='logan');hubs[loganHubIndex]=['logan','Logan',loganWest.x,loganWest.y];
slcAddSegment('ogden-logan-2','logan','Highway',loganWestRoad,(loganApproach.estimatedMinutes??19)-loganTailMinutes);
for(const {s,to,points} of loganOutgoing)slcAddSegment('logan',to,s.road,[...loganTownRoad,...points.slice(1)],(s.estimatedMinutes??0)+loganTailMinutes);

// Blanding's home base and Edge of the Cedars are a single starred
// playable space. Keep the stable home-base ID and the SR-95/US-191 dot.
const blandingJunction='us191-junction-natural-bridges-blanding-2--blanding--1';
const blandingPark='edge-of-cedars',blandingDuplicate='monticello-bears-ears-2',monticelloMid='monticello-bears-ears-1';
const blandingMain=repairSegment('monticello','blanding','Highway');
const [monticelloNorth,monticelloSouth]=splitAtPoint(repairOriented(blandingMain,'monticello'),spaces[monticelloMid]);
const monticelloMinutes=(blandingMain.estimatedMinutes??25)*segmentLength(monticelloNorth)/(segmentLength(monticelloNorth)+segmentLength(monticelloSouth));
slcRemoveSegment(blandingMain);
slcRemoveSegment(repairSegment('monticello',monticelloMid,'Highway'));
for(const s of roadMapSegments.filter(s=>s.a===blandingDuplicate||s.b===blandingDuplicate||s.a===blandingPark||s.b===blandingPark))slcRemoveSegment(s);
const blandingPoint={x:spaces[blandingPark].x,y:spaces[blandingPark].y};
slcMakeNode('blanding','Blanding',blandingPoint);
const blandingHubIndex=hubs.findIndex(([id])=>id==='blanding');hubs[blandingHubIndex]=['blanding','Blanding',blandingPoint.x,blandingPoint.y];
slcAddSegment('monticello',monticelloMid,'Highway',monticelloNorth,monticelloMinutes);
slcAddSegment(monticelloMid,'blanding','Highway',monticelloSouth,(blandingMain.estimatedMinutes??25)-monticelloMinutes);
repairRetire([blandingPark,blandingDuplicate],['blanding']);
// One SR-95 mainline. Natural Bridges is a real SR-275 spur, with the
// close Bears Ears/Dark Canyon turnoffs bundled into one game junction.
const sr95Fork='sr95-junction-natural-bridges--natural-bridges-rainbow-bridge-1--1';
const sr95SouthFork='sr95-junction-natural-bridges--natural-bridges-rainbow-bridge-1--2';
const sr95MidA='natural-bridges-blanding-1',sr95MidB='natural-bridges-blanding-2';
const sr95Near='junction-sr95-sr276-halls-crossing',sr95Bear1='monticello-bears-ears-7';
const sr95Old=['monticello-bears-ears-3','monticello-bears-ears-4','monticello-bears-ears-5','monticello-bears-ears-6','blanding-dark-canyon-1','blanding-dark-canyon-2','blanding-dark-canyon-3','blanding-dark-canyon-4'];
const sr95Pairs=[[sr95Near,'natural-bridges'],['natural-bridges',sr95MidA],[sr95MidA,sr95MidB],[sr95MidB,blandingJunction],['natural-bridges',sr95Fork],[sr95Fork,sr95SouthFork],[sr95SouthFork,'natural-bridges-rainbow-bridge-1']];
const southAccess=repairSegment(sr95SouthFork,'natural-bridges-rainbow-bridge-1','County road');
const bearAccess=repairSegment('monticello-bears-ears-6',sr95Bear1,'County road');
const [sr95A,sr95Remainder]=splitAtPoint(projectPath(sr95Shared.southToBlanding as LonLat[]),spaces[sr95MidA]);
const [sr95B,sr95C]=splitAtPoint(sr95Remainder,spaces[sr95MidB]);
const [bearPrefix]=splitAtPoint(projectPath(sr95Shared.bearsEars as LonLat[]),spaces[sr95Bear1]);
for(const s of roadMapSegments.filter(s=>sr95Old.includes(s.a)||sr95Old.includes(s.b)||sr95Pairs.some(([a,b])=>edgeKey(a,b)===edgeKey(s.a,s.b))))slcRemoveSegment(s);
slcMakeNode(sr95Fork,'SR-95 / SR-275 · Natural Bridges, Bears Ears and Dark Canyon turnoff',projectRoadPoint(sr95Shared.junction as LonLat));
slcMakeNode(sr95SouthFork,'SR-95 · South road turnoff',projectRoadPoint(sr95Shared.southJunction as LonLat));
slcMakeNode(sr95MidA,'SR-95 · Blanding–Natural Bridges',sr95A.at(-1)!);
slcMakeNode(sr95MidB,'SR-95 · Blanding–Natural Bridges',sr95B.at(-1)!);
slcAddSegment(sr95Near,sr95Fork,'State road',projectPath(sr95Shared.hallsToFork as LonLat[]),10);
slcAddSegment(sr95Fork,sr95SouthFork,'State road',projectPath(sr95Shared.forkToSouth as LonLat[]),3);
slcAddSegment(sr95SouthFork,sr95MidA,'State road',sr95A,14);
slcAddSegment(sr95MidA,sr95MidB,'State road',sr95B,19);
slcAddSegment(sr95MidB,blandingJunction,'State road',sr95C,13);
slcAddSegment(sr95Fork,'natural-bridges','State road',projectPath(sr95Shared.naturalBridges as LonLat[]),8);
slcAddSegment(sr95Fork,sr95Bear1,'County road',bearPrefix,bearAccess.estimatedMinutes??18);
slcAddSegment(sr95Fork,'dark-canyon','County road',projectPath(sr95Shared.darkCanyon as LonLat[]),16);
slcAddSegment(sr95SouthFork,'natural-bridges-rainbow-bridge-1','County road',repairOriented(southAccess,sr95SouthFork),southAccess.estimatedMinutes??6);
repairRetire(sr95Old,[blandingJunction,sr95MidA,sr95MidB,sr95Fork,sr95SouthFork,'dark-canyon',sr95Bear1]);
// Two almost coincident Bluff street nodes share one city location; the
// separately located US-191/US-163 split farther west stays a true junction.
const oldBluffDot='us191-junction-bluff--bluff-monument-valley-1--1';
const bluffRoute=repairJoined('bluff',oldBluffDot,'us191-junction-bluff--bluff-monument-valley-1--2','Highway');
slcAddSegment('bluff','us191-junction-bluff--bluff-monument-valley-1--2','Highway',bluffRoute.points,bluffRoute.minutes);
repairRetire([oldBluffDot],['bluff']);

// US-191 north of Moab has one route through the Arches (#613) and
// SR-313 (#616) turnoffs, not three parallel destination approaches.
const archesTurn='us191-junction-moab--moab-arches-1--1';
const canyonTurn='us191-junction-moab-dead-horse-point-1--moab-dead-horse-point-2--1';
const moabMain=repairSegment('moab','junction-crescent-moab-1','Highway');
const moabLine=repairOriented(moabMain,'moab');
const [moabArchesRoad,moabAfterArches]=splitAtPoint(moabLine,spaces[archesTurn]);
const [moabCanyonRoad,moabCrescentRoad]=splitAtPoint(moabAfterArches,spaces[canyonTurn]);
const archesApproach=repairJoined(archesTurn,'moab-arches-1','arches','State road');
const canyonMid='moab-canyonlands-2',deadHorseFork='moab-dead-horse-point-2';
const sr313Line=projectPath(moabShared.sr313Main as LonLat[]);
const [sr313West,sr313South]=splitAtPoint(sr313Line,spaces[canyonMid]);
const moabOld=['moab-arches-1','moab-canyonlands-1','moab-dead-horse-point-1'];
const moabPairs=[['moab',archesTurn],[canyonMid,'canyonlands'],[deadHorseFork,'dead-horse-point'],[deadHorseFork,canyonTurn]];
slcRemoveSegment(moabMain);
for(const s of roadMapSegments.filter(s=>moabOld.includes(s.a)||moabOld.includes(s.b)||moabPairs.some(([a,b])=>edgeKey(a,b)===edgeKey(s.a,s.b))))slcRemoveSegment(s);
slcMakeNode(archesTurn,'US-191 · Arches National Park turnoff',moabArchesRoad.at(-1)!);
slcMakeNode(canyonTurn,'US-191 / SR-313 · Canyonlands and Dead Horse Point turnoff',moabCanyonRoad.at(-1)!);
slcMakeNode(canyonMid,'SR-313 · Island in the Sky–Dead Horse Point',sr313West.at(-1)!);
slcMakeNode(deadHorseFork,'SR-313 · Canyonlands / Dead Horse Point split',projectRoadPoint(moabShared.fork as LonLat));
const moabLen=segmentLength(moabArchesRoad)+segmentLength(moabCanyonRoad)+segmentLength(moabCrescentRoad);
for(const [a,b,path] of [['moab',archesTurn,moabArchesRoad],[archesTurn,canyonTurn,moabCanyonRoad],[canyonTurn,'junction-crescent-moab-1',moabCrescentRoad]] as [string,string,MapPoint[]][])slcAddSegment(a,b,'Highway',path,(moabMain.estimatedMinutes??21)*segmentLength(path)/moabLen);
slcAddSegment(archesTurn,'arches','State road',archesApproach.points,archesApproach.minutes);
slcAddSegment(canyonTurn,canyonMid,'State road',sr313West,16);
slcAddSegment(canyonMid,deadHorseFork,'State road',sr313South,12);
slcAddSegment(deadHorseFork,'canyonlands','County road',projectPath(moabShared.canyonlands as LonLat[]),16);
slcAddSegment(deadHorseFork,'dead-horse-point','State road',projectPath(moabShared.deadHorse as LonLat[]),14);
repairRetire(['moab-arches-1'],[archesTurn]);
repairRetire(['moab-canyonlands-1','moab-dead-horse-point-1'],[canyonTurn]);

// Consolidated map markers: each of these IDs described the same junction
// or a redundant short approach. Preserve the real road geometry and migrate
// saved driver/cone locations instead of merely hiding extra playable spaces.
function mergeDuplicateJunction(keep:string,remove:string){
 const connection=roadMapSegments.find(s=>edgeKey(s.a,s.b)===edgeKey(keep,remove));
 const attached=roadMapSegments.filter(s=>s.a===remove||s.b===remove);
 const entries=attached.map(segment=>({segment,other:segment.a===remove?segment.b:segment.a,refs:[...(auditedInterstateEdges.get(edgeKey(segment.a,segment.b))??[])]}));
 for(const entry of entries)slcRemoveSegment(entry.segment);
 for(const {segment,other,refs} of entries){
  if(other===keep)continue;
  const same=roadMapSegments.find(s=>edgeKey(s.a,s.b)===edgeKey(keep,other)&&s.road===segment.road);
  if(same){for(const ref of refs)auditedInterstateEdges.set(edgeKey(keep,other),[...new Set([...(auditedInterstateEdges.get(edgeKey(keep,other))??[]),ref])]);continue;}
  const path=repairOriented(segment,remove);
  const prefix=connection&&connection.road===segment.road?repairOriented(connection,keep):[{x:spaces[keep].x,y:spaces[keep].y}];
  slcAddSegment(keep,other,segment.road,[...prefix,...path.slice(connection&&connection.road===segment.road?1:0)],(segment.estimatedMinutes??0)+(connection?.road===segment.road?(connection.estimatedMinutes??0):0));
  for(const ref of refs)auditedInterstateEdges.set(edgeKey(keep,other),[...new Set([...(auditedInterstateEdges.get(edgeKey(keep,other))??[]),ref])]);
 }
 repairRetire([remove],[keep]);verifiedJunctionIds.add(keep);
}
// I-70/SR-24 #538 and the San Rafael turnoff share the real I-70 mainline.
// Remove repeated destination routes and their redundant nearby dots.
const greenRiverSR24='interstate-access-hanksville-green-river-3--hanksville-green-river-4--1';
const auditSwellExit='interstate-access-green-river-san-rafael-swell-3--green-river-san-rafael-swell-4--1';
const i70West=repairSegment('salina-green-river-4','salina-green-river-5','Freeway');
const i70East=repairSegment('salina-green-river-5','green-river','Freeway');
const [i70WestA,i70WestB]=splitAtPoint(repairOriented(i70West,'salina-green-river-4'),spaces[auditSwellExit]);
const [i70EastA,i70EastB]=splitAtPoint(repairOriented(i70East,'salina-green-river-5'),spaces[greenRiverSR24]);
const i70WestMinutes=(i70West.estimatedMinutes??18)*segmentLength(i70WestA)/(segmentLength(i70WestA)+segmentLength(i70WestB));
const i70EastMinutes=(i70East.estimatedMinutes??18)*segmentLength(i70EastA)/(segmentLength(i70EastA)+segmentLength(i70EastB));
const retiredGreenRiver=['hanksville-green-river-4','green-river-san-rafael-swell-1','green-river-san-rafael-swell-2','green-river-san-rafael-swell-3'];
slcRemoveSegment(i70West);slcRemoveSegment(i70East);
for(const s of roadMapSegments.filter(s=>retiredGreenRiver.includes(s.a)||retiredGreenRiver.includes(s.b)))slcRemoveSegment(s);
slcMakeNode(greenRiverSR24,'I-70 / SR-24 · Hanksville turnoff',i70EastA.at(-1)!);
slcMakeNode(auditSwellExit,'I-70 · San Rafael Swell turnoff',i70WestA.at(-1)!);
slcAddSegment('salina-green-river-4',auditSwellExit,'Freeway',i70WestA,i70WestMinutes,70);
slcAddSegment(auditSwellExit,'salina-green-river-5','Freeway',i70WestB,(i70West.estimatedMinutes??18)-i70WestMinutes,70);
slcAddSegment('salina-green-river-5',greenRiverSR24,'Freeway',i70EastA,i70EastMinutes,70);
slcAddSegment(greenRiverSR24,'green-river','Freeway',i70EastB,(i70East.estimatedMinutes??18)-i70EastMinutes,70);
repairRetire(retiredGreenRiver,[greenRiverSR24,auditSwellExit,'salina-green-river-5','green-river']);
// The two very short neighboring SR-95 turnoffs and south-road approach
// count as one board junction, retaining the requested #622.
const singleSR95='sr95-junction-natural-bridges--natural-bridges-rainbow-bridge-1--2';
mergeDuplicateJunction(singleSR95,'sr95-junction-natural-bridges--natural-bridges-rainbow-bridge-1--1');
mergeDuplicateJunction(singleSR95,'natural-bridges-rainbow-bridge-1');
// Put the retained numbered marker at the true SR-275/north-access fork,
// not the nearby southern SR-261 turnoff. Every road starts at its center.
const retainedSouthExit=repairSegment(singleSR95,'natural-bridges-rainbow-bridge-2','County road');
const retainedSouthPath=repairOriented(retainedSouthExit,singleSR95);
for(const segment of roadMapSegments.filter(r=>r.a===singleSR95||r.b===singleSR95))slcRemoveSegment(segment);
slcMakeNode(singleSR95,'SR-95 / SR-275 · Natural Bridges, Dark Canyon and Bears Ears turnoff',projectRoadPoint(sr95Shared.junction as LonLat));
const forkToSouthPath=projectPath(sr95Shared.forkToSouth as LonLat[]);
slcAddSegment(sr95Near,singleSR95,'State road',projectPath(sr95Shared.hallsToFork as LonLat[]),10);
slcAddSegment(singleSR95,sr95MidA,'State road',[...forkToSouthPath,...sr95A.slice(1)],17);
slcAddSegment(singleSR95,'natural-bridges','State road',projectPath(sr95Shared.naturalBridges as LonLat[]),8);
slcAddSegment(singleSR95,sr95Bear1,'County road',bearPrefix,bearAccess.estimatedMinutes??18);
slcAddSegment(singleSR95,'dark-canyon','County road',projectPath(sr95Shared.darkCanyon as LonLat[]),16);
slcAddSegment(singleSR95,'natural-bridges-rainbow-bridge-2','State road',[...forkToSouthPath,...retainedSouthPath.slice(1)],(retainedSouthExit.estimatedMinutes??20)+3);

// Move #319 to the western Valley of the Gods access on SR-261. The
// old route from US-163 to the star retraced SR-261 without a playable
// intersection. Share the actual mainline and branch to the destination.
const valleyTurn='natural-bridges-rainbow-bridge-3',valleyNorth='natural-bridges-rainbow-bridge-2',valleySouth='natural-bridges-rainbow-bridge-4';
const valleyRoad=goosenecksAccess.valley as LonLat[];
// Verified western entrance: the road bends east from SR-261 here.
const valleyEntrance=valleyRoad[12],valleyPoint=projectRoadPoint(valleyEntrance);
const northSouth=repairJoined(valleyNorth,valleyTurn,valleySouth,'County road');
const [valleyUp,valleyDown]=splitAtPoint(northSouth.points,valleyPoint);
const southOfValley=repairSegment(valleySouth,'natural-bridges-rainbow-bridge-5','County road');
const [southToUS163]=splitAtPoint(repairOriented(southOfValley,valleySouth),spaces[gooseTurn]);
const parallelUS163=['natural-bridges-rainbow-bridge-5','natural-bridges-rainbow-bridge-6'];
for(const segment of roadMapSegments.filter(r=>r.a===valleyTurn||r.b===valleyTurn||parallelUS163.includes(r.a)||parallelUS163.includes(r.b)||edgeKey(r.a,r.b)===edgeKey(gooseTurn,'valley-of-the-gods')))slcRemoveSegment(segment);
slcMakeNode(valleyTurn,'SR-261 · Valley of the Gods west entrance',valleyPoint);
const valleyMinutes=northSouth.minutes*segmentLength(valleyUp)/(segmentLength(valleyUp)+segmentLength(valleyDown));
slcAddSegment(valleyNorth,valleyTurn,'State road',valleyUp,valleyMinutes);
slcAddSegment(valleyTurn,valleySouth,'State road',valleyDown,northSouth.minutes-valleyMinutes);
slcAddSegment(valleySouth,gooseTurn,'State road',southToUS163,4);
slcAddSegment(valleyTurn,'valley-of-the-gods','County road',projectPath(valleyRoad.slice(12)),12);
repairRetire(parallelUS163,['bluff-navajo-mountain-4','bluff-navajo-mountain-5',gooseTurn]);

// #135 overlapped the Blanding–Bluff US-191 corridor used by SR-95
// and Hovenweep. Use the actual junctions and one shared red mainline.
const bluffOldDot='blanding-bluff-1',blandingSouthMid='blanding-hovenweep-1';
const hovenweepTurn='us191-junction-blanding-hovenweep-1--blanding-hovenweep-2--1';
const blandingSouth=repairJoined('blanding',bluffOldDot,'bluff','Highway');
const [blandingTo95,blandingAfter95]=splitAtPoint(blandingSouth.points,spaces[blandingJunction]);
const [blandingToMid,blandingAfterMid]=splitAtPoint(blandingAfter95,spaces[blandingSouthMid]);
const [blandingToHovenweep,blandingToBluff]=splitAtPoint(blandingAfterMid,spaces[hovenweepTurn]);
for(const [a,b] of [['blanding',blandingJunction],['blanding',blandingSouthMid],[blandingSouthMid,hovenweepTurn]])slcRemoveSegment(repairSegment(a,b,'Highway'));
const blandingLengths=[blandingTo95,blandingToMid,blandingToHovenweep,blandingToBluff],blandingLength=blandingLengths.reduce((n,path)=>n+segmentLength(path),0);
const blandingIds=['blanding',blandingJunction,blandingSouthMid,hovenweepTurn,'bluff'];
for(let i=0;i<blandingLengths.length;i++)slcAddSegment(blandingIds[i],blandingIds[i+1],'Highway',blandingLengths[i],blandingSouth.minutes*segmentLength(blandingLengths[i])/blandingLength);
repairRetire([bluffOldDot],[blandingJunction,blandingSouthMid,hovenweepTurn,'bluff']);

// #137 is the US-191 / US-160 junction at Mexican Water. The original
// routes from Bluff and Four Corners duplicated the red highway to Kayenta.
const mexicanWater='bluff-kayenta-2',mexicanWaterPoint=projectRoadPoint([-109.574586,36.930458]);
const mexicanMain=repairJoined('bluff-kayenta-1',mexicanWater,'bluff-kayenta-3','Highway');
const [mexicanNorth,mexicanWest]=splitAtPoint(mexicanMain.points,mexicanWaterPoint);
const mexicanEast=repairJoined('four-corners-kayenta-1','four-corners-kayenta-2','four-corners-kayenta-3','Highway');
const [mexicanEastPath]=splitAtPoint(mexicanEast.points,mexicanWaterPoint);
for(const [a,b] of [['four-corners-kayenta-3','four-corners-kayenta-4'],['four-corners-kayenta-4','kayenta']])slcRemoveSegment(repairSegment(a,b,'Highway'));
slcMakeNode(mexicanWater,'US-191 / US-160 · Mexican Water junction',mexicanWaterPoint);
const mexicanNorthMinutes=mexicanMain.minutes*segmentLength(mexicanNorth)/(segmentLength(mexicanNorth)+segmentLength(mexicanWest));
slcAddSegment('bluff-kayenta-1',mexicanWater,'Highway',mexicanNorth,mexicanNorthMinutes);
slcAddSegment(mexicanWater,'bluff-kayenta-3','Highway',mexicanWest,mexicanMain.minutes-mexicanNorthMinutes);
slcAddSegment('four-corners-kayenta-1',mexicanWater,'Highway',mexicanEastPath,mexicanEast.minutes*segmentLength(mexicanEastPath)/segmentLength(mexicanEast.points));
repairRetire(['four-corners-kayenta-2','four-corners-kayenta-3','four-corners-kayenta-4'],[mexicanWater,'bluff-kayenta-3','bluff-kayenta-4']);

// #322 was on a redundant US-163 approach before Kayenta. Take the
// existing highway through the actual US-160/US-163 junction instead.
const kayentaExtra='natural-bridges-rainbow-bridge-9',kayentaWest='natural-bridges-rainbow-bridge-10';
const kayentaDuplicateApproach=repairJoined(navajoTurn,kayentaExtra,kayentaWest);
const [,kayentaWestPath]=splitAtPoint(kayentaDuplicateApproach.points,spaces.kayenta);
slcAddSegment('kayenta',kayentaWest,'Highway',kayentaWestPath,kayentaDuplicateApproach.minutes*segmentLength(kayentaWestPath)/segmentLength(kayentaDuplicateApproach.points));
repairRetire([kayentaExtra],[navajoTurn,'kayenta',kayentaWest]);
// The official SR-211 turnoff is the same junction as the older #617
// overlay. Keep its audited geographic anchor, display number 617.
mergeDuplicateJunction('junction-us191-sr211','us191-junction-blanding-newspaper-rock-3--blanding-newspaper-rock-4--1');
mergeDuplicateJunction('junction-us191-sr211','moab-monticello-3');
spaces['junction-us191-sr211'].name='US-191 / SR-211 · Newspaper Rock turnoff';
// Other effectively co-located copies discovered in the whole-board audit.
mergeDuplicateJunction('interstate-access-nephi--nephi-goshen-1--1','interstate-access-spanish-fork-nephi-1--nephi--1');
mergeDuplicateJunction('interstate-access-park-city-salt-lake-city-2--salt-lake-city--1','interstate-access-salt-lake-city--salt-lake-city-snowbird-1--1');
mergeDuplicateJunction('bluff-navajo-mountain-6','natural-bridges-rainbow-bridge-7');
mergeDuplicateJunction('interstate-access-hurricane--hurricane-enterprise-1--1','st-george-hurricane-1');
mergeDuplicateJunction('interstate-access-hurricane--hurricane-enterprise-1--1','hurricane-enterprise-1');

// Temple Square previously had only its southbound downtown access. Add
// a northern exit along real local streets, SR-268 and the 600 North
// northbound I-15 entrance; split the existing freeway at the actual merge.
const templeNorthStreet='junction-slc-400w-sr268',templeNorthFreeway='junction-i15-sr268';
slcMakeNode(templeNorthStreet,'400 West / SR-268 · 600 North',projectRoadPoint(templeSquareNorth.state[0] as LonLat));
slcMakeNode(templeNorthFreeway,'I-15 / SR-268 · 600 North',projectRoadPoint(templeSquareNorth.freeway[0] as LonLat));
slcSplitFreeway('salt-lake-city',slcNorth,templeNorthFreeway,15);
const templeLocalPath=projectPath(templeSquareNorth.local as LonLat[]);
templeLocalPath[0]={x:spaces['temple-square'].x,y:spaces['temple-square'].y};
slcAddSegment('temple-square',templeNorthStreet,'County road',templeLocalPath,4.5);
slcAddSegment(templeNorthStreet,templeNorthFreeway,'State road',projectPath(templeSquareNorth.state as LonLat[]),2);
// Utah County: one I-15 mainline rather than overlapping freeway copies.
// Universities are ordinary destination spaces; the UVU star is the
// University Parkway interchange, and the red gameplay corridor continues
// one move east along University Parkway to BYU and then real US-189.
const ucNorth='interstate-access-spanish-fork-camp-floyd-2--spanish-fork-camp-floyd-3--1';
const ucOldUVU='salt-lake-city-spanish-fork-3',ucCaveExit='spanish-fork-timpanogos-cave-2',ucSouthDot='spanish-fork-timpanogos-cave-1';
const ucProvoExit='interstate-access-spanish-fork--spanish-fork-mount-timpanogos-1--1',ucSpanishExit='junction-i15-us6';
const ucOldProvo='spanish-fork-mount-timpanogos-1',ucSundance='spanish-fork-mount-timpanogos-2';
const ucMainNorth=repairSegment(ucNorth,ucOldUVU,'Freeway'),ucMainSouth=repairSegment(ucOldUVU,'spanish-fork','Freeway');
const ucMainPath=[...repairOriented(ucMainNorth,ucNorth),...repairOriented(ucMainSouth,ucOldUVU).slice(1)];
const ucMainMinutes=(ucMainNorth.estimatedMinutes??10)+(ucMainSouth.estimatedMinutes??16);
const ucProvoAccess=repairSegment(ucProvoExit,ucOldProvo,'County road');
const ucOldByu=repairSegment('provo','byu','County road');
const ucSpineIds=new Set([ucNorth,ucOldUVU,ucCaveExit,ucSouthDot,ucProvoExit,ucSpanishExit,'spanish-fork','orem','provo']);
for(const segment of roadMapSegments.filter(s=>(
 (s.road==='Freeway'&&ucSpineIds.has(s.a)&&ucSpineIds.has(s.b))||
 ['orem',ucOldProvo,ucSundance].includes(s.a)||['orem',ucOldProvo,ucSundance].includes(s.b)||
 edgeKey(s.a,s.b)===edgeKey('provo','byu')
)))slcRemoveSegment(segment);
function ucNearestOnLine(path:MapPoint[],target:MapPoint){
 let best=path[0],distance=Infinity;
 for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i],dx=b.x-a.x,dy=b.y-a.y,t=Math.max(0,Math.min(1,((target.x-a.x)*dx+(target.y-a.y)*dy)/(dx*dx+dy*dy||1)));
  const point={x:a.x+dx*t,y:a.y+dy*t},d=Math.hypot(target.x-point.x,target.y-point.y);
  if(d<distance){best=point;distance=d;}
 }
 return best;
}
function ucHubPoint(id:string,name:string,point:MapPoint){
 slcMakeNode(id,name,point);
 const index=hubs.findIndex(([hub])=>hub===id);
 if(index>=0){const [hub,label]=hubs[index];hubs[index]=[hub,label,point.x,point.y];}
}
const ucJunctions:[string,string,MapPoint][]=[
 [ucCaveExit,'I-15 · Orem / Timpanogos Cave exit',spaces[ucCaveExit]],
 ['uvu','Utah Valley University · I-15 / University Parkway',projectRoadPoint(utahCountyCorridor.uvuExit as LonLat)],
 [ucSouthDot,'I-15 · Provo interchange',spaces[ucSouthDot]],
 [ucProvoExit,'I-15 / US-189 · Provo exit',spaces[ucProvoExit]],
 [ucSpanishExit,spaces[ucSpanishExit].name,spaces[ucSpanishExit]]
];
let ucRemainder=ucMainPath,ucPrevious=ucNorth;
const ucWholeLength=segmentLength(ucMainPath);
for(const [id,name,target] of ucJunctions){
 const point=ucNearestOnLine(ucRemainder,target),[first,rest]=splitAtPoint(ucRemainder,point);
 ucHubPoint(id,name,point);
 slcAddSegment(ucPrevious,id,'Freeway',first,ucMainMinutes*segmentLength(first)/ucWholeLength,15);
 ucPrevious=id;ucRemainder=rest;
}
slcAddSegment(ucPrevious,'spanish-fork','Freeway',ucRemainder,ucMainMinutes*segmentLength(ucRemainder)/ucWholeLength,15);
// Keep Provo's home base accessible from its real US-189 interchange.
slcAddSegment(ucProvoExit,'provo','Highway',repairOriented(ucProvoAccess,ucProvoExit),ucProvoAccess.estimatedMinutes??5);
ucHubPoint('byu','Brigham Young University',projectRoadPoint(utahCountyCorridor.byuJunction as LonLat));
// SR-265's actual University Parkway geometry is a short board connector
// on the requested continuous red corridor; the US-189 shield belongs only
// on the actual US-189 portion north of BYU.
slcAddSegment('uvu','byu','Highway',projectPath(utahCountyCorridor.universityParkway as LonLat[]),utahCountyCorridor.minutes.universityParkway);
slcAddSegment('provo','byu','Highway',repairOriented(ucOldByu,'provo'),ucOldByu.estimatedMinutes??5);
const ucCanyonPath=projectPath(utahCountyCorridor.us189 as LonLat[]);
const ucCanyonJunction=ucNearestOnLine(ucCanyonPath,projectRoadPoint(utahCountyCorridor.sr92Junction as LonLat));
const [ucCanyonWest,ucCanyonEast]=splitAtPoint(ucCanyonPath,ucCanyonJunction);
slcMakeNode(ucSundance,'US-189 / SR-92 · Sundance turnoff',ucCanyonJunction);
const ucCanyonMinutes=utahCountyCorridor.minutes.us189;
const ucCanyonWestMinutes=ucCanyonMinutes*segmentLength(ucCanyonWest)/(segmentLength(ucCanyonWest)+segmentLength(ucCanyonEast));
slcAddSegment('byu',ucSundance,'Highway',ucCanyonWest,ucCanyonWestMinutes);
slcAddSegment(ucSundance,'heber-valley-railroad','Highway',ucCanyonEast,ucCanyonMinutes-ucCanyonWestMinutes);
slcAddSegment(ucSundance,'mount-timpanogos','State road',projectPath(utahCountyCorridor.mountTimpanogos as LonLat[]),utahCountyCorridor.minutes.mountTimpanogos);
repairRetire([ucOldUVU,'orem',ucOldProvo],['uvu','provo',ucCaveExit]);
// Real US-191 northbound from the Flaming Gorge/Dutch John destination
// to the I-80 merge west of Rock Springs. Join the existing I-80
// mainline rather than drawing a duplicate freeway into the city.
const flamingI80='junction-i80-us191';
slcMakeNode(flamingI80,'I-80 / US-191 · Rock Springs west junction',projectRoadPoint(flamingGorgeI80.junction as LonLat));
slcSplitFreeway('evanston-rock-springs-5','rock-springs',flamingI80,80);
addRoute('flaming-gorge',flamingI80,'Highway',flamingGorgeI80.us191 as LonLat[],flamingGorgeI80.durationMinutes,'flaming-gorge-i80');
// Use Bear Lake's destination star as the actual US-89/SR-30 Garden City
// intersection (UDOT Functional Class 0030PM at its US-89 endpoint).
// The old separate marina destination spur and duplicated Logan approach
// are unnecessary once the star is the junction itself.
const bearTown='garden-city',bearStar='bear-lake',bearMarina='junction-us89-bear-lake-marina';
const bearTownPoint=projectRoadPoint([-111.39341326795423,41.9466589824647]);
const bearWest=repairSegment('logan-garden-city-2',bearTown,'Highway');
const bearSouth=repairSegment('evanston-garden-city-4',bearTown,'State road');
const bearNorth=repairJoined(bearTown,bearMarina,'garden-city-preston-1','Highway');
const bearDuplicate=['logan-bear-lake-1','logan-bear-lake-2','logan-bear-lake-3'];
for(const segment of roadMapSegments.filter(s=>[bearTown,bearStar,bearMarina,...bearDuplicate].some(id=>s.a===id||s.b===id)))slcRemoveSegment(segment);
slcMakeNode(bearStar,'Bear Lake · US-89 / SR-30 Garden City junction',bearTownPoint);
const bearHub=hubs.findIndex(([id])=>id===bearStar);
if(bearHub>=0){const [id,name]=hubs[bearHub];hubs[bearHub]=[id,name,bearTownPoint.x,bearTownPoint.y];}
slcAddSegment('logan-garden-city-2',bearStar,'Highway',repairOriented(bearWest,'logan-garden-city-2'),bearWest.estimatedMinutes??16);
slcAddSegment(bearStar,'garden-city-preston-1','Highway',bearNorth.points,bearNorth.minutes);
slcAddSegment('evanston-garden-city-4',bearStar,'State road',repairOriented(bearSouth,'evanston-garden-city-4'),bearSouth.estimatedMinutes??16);
repairRetire([bearTown,bearMarina], [bearStar]);
repairRetire(bearDuplicate,['logan','logan-garden-city-1','logan-garden-city-2',bearStar]);
retargetedRoadDots.set('junction-bear-lake-marina-legacy',bearStar);
// Cedar City's destination is a through-stop on I-15. The previous
// merged city marker used the green urban access road north of SUU; that
// incorrectly required a scenario card during a freeway journey. Align the
// two blue segments with the official UDOT I-15 northbound mainline.
const cedarSouthI15='st-george-cedar-city-2';
const cedarOldSouthRoad=repairSegment(cedarSouthI15,'suu','Freeway');
const cedarOldNorthRoad=repairSegment('suu',cedarAccess,'State road');
slcRemoveSegment(cedarOldSouthRoad);slcRemoveSegment(cedarOldNorthRoad);
const cedarSuuI15=projectRoadPoint(cedarI15Mainline.suuInterstate as LonLat);
const cedarI15NorthPoint=projectRoadPoint(cedarI15Mainline.northJunction as LonLat);
ucHubPoint('suu','Southern Utah University · I-15',cedarSuuI15);
slcMakeNode(cedarAccess,'I-15 · North Cedar City junction',cedarI15NorthPoint);
const cedarI15SouthPath=projectPath(cedarI15Mainline.south as LonLat[]);
const cedarI15NorthPath=projectPath(cedarI15Mainline.north as LonLat[]);
const cedarI15TravelMinutes=20.73;
const cedarI15SouthMinutes=cedarI15TravelMinutes*segmentLength(cedarI15SouthPath)/(segmentLength(cedarI15SouthPath)+segmentLength(cedarI15NorthPath));
slcAddSegment(cedarSouthI15,'suu','Freeway',cedarI15SouthPath,cedarI15SouthMinutes,15);
slcAddSegment('suu',cedarAccess,'Freeway',cedarI15NorthPath,cedarI15TravelMinutes-cedarI15SouthMinutes,15);
// East Zion follows SR-9 to its actual terminus at US-89 Mount Carmel
// Junction. Reuse dot 464 as the common intersection, remove the overlapping
// US-89 copy from the Panguitch route, and make red/green changes real.
const mountCarmel='zion-kanab-2',mountCarmelDuplicate='panguitch-kanab-4';
const mountCarmelPoint=projectRoadPoint([-112.68111972409415,37.223228589864966]);
const zionWest=repairSegment('zion','zion-kanab-1','Highway');
const zionToKanab=repairJoined('zion-kanab-1',mountCarmel,'fort-kanab','Highway');
const [zionToCarmel]=splitAtPoint(zionToKanab.points,mountCarmelPoint);
const carmelMain=repairJoined('panguitch-kanab-3',mountCarmelDuplicate,'junction-us89-hancock','Highway');
const [carmelNorth,carmelSouth]=splitAtPoint(carmelMain.points,mountCarmelPoint);
slcRemoveSegment(zionWest);
slcMakeNode(mountCarmel,'US-89 / SR-9 · Mount Carmel Junction',mountCarmelPoint);
slcAddSegment('zion','zion-kanab-1','State road',repairOriented(zionWest,'zion'),zionWest.estimatedMinutes??16);
slcAddSegment('zion-kanab-1',mountCarmel,'State road',zionToCarmel,zionToKanab.minutes*segmentLength(zionToCarmel)/segmentLength(zionToKanab.points));
const carmelNorthMinutes=carmelMain.minutes*segmentLength(carmelNorth)/(segmentLength(carmelNorth)+segmentLength(carmelSouth));
slcAddSegment('panguitch-kanab-3',mountCarmel,'Highway',carmelNorth,carmelNorthMinutes);
slcAddSegment(mountCarmel,'junction-us89-hancock','Highway',carmelSouth,carmelMain.minutes-carmelNorthMinutes);
repairRetire([mountCarmelDuplicate],[mountCarmel,'junction-us89-hancock']);
// Every I-15 driver must pass the real Exit 16 SR-9 junction. A former
// direct St. George–Cedar City edge bypassed the two interstate exits while
// the old Hurricane/Enterprise route made those exits a dead-end detour.
const zionI15Exit='interstate-access-hurricane--hurricane-enterprise-1--1';
const enterpriseI15Exit='interstate-access-hurricane-enterprise-1--hurricane-enterprise-2--1';
const i15StGeorgeNorth='st-george-cedar-city-1';
const oldStGeorgeThrough=repairSegment('st-george',i15StGeorgeNorth,'Freeway');
const stGeorgeThrough=repairOriented(oldStGeorgeThrough,'st-george');
const enterpriseOnI15=ucNearestOnLine(stGeorgeThrough,spaces[enterpriseI15Exit]);
const [stGeorgeToEnterprise,afterEnterprise]=splitAtPoint(stGeorgeThrough,enterpriseOnI15);
const zionOnI15=ucNearestOnLine(afterEnterprise,projectRoadPoint([-113.45249218147447,37.16778285739678]));
const [enterpriseToZion,zionToCedar]=splitAtPoint(afterEnterprise,zionOnI15);
for(const segment of [oldStGeorgeThrough,repairSegment('st-george',zionI15Exit,'Freeway'),repairSegment(zionI15Exit,enterpriseI15Exit,'Freeway')])slcRemoveSegment(segment);
slcMakeNode(enterpriseI15Exit,'I-15 · St. George / Enterprise access',enterpriseOnI15);
slcMakeNode(zionI15Exit,'I-15 / SR-9 · Exit 16, Zion National Park',zionOnI15);
const stGeorgeLength=segmentLength(stGeorgeThrough),stGeorgeMinutes=oldStGeorgeThrough.estimatedMinutes??17;
for(const [a,b,path] of [['st-george',enterpriseI15Exit,stGeorgeToEnterprise],[enterpriseI15Exit,zionI15Exit,enterpriseToZion],[zionI15Exit,i15StGeorgeNorth,zionToCedar]] as [string,string,MapPoint[]][]){
 slcAddSegment(a,b,'Freeway',path,stGeorgeMinutes*segmentLength(path)/stGeorgeLength,15);
}
// The hidden duplicate Page-to-Monument-Valley path included the same
// color-changing junction as the visible Page–Kayenta corridor. Use one
// shared real road and one junction everywhere along this approach.
for(const n of [1,2,3,5,6])mergeDuplicateJunction('page-kayenta-'+n,'page-monument-valley-'+n);
// Canyonlands' Needles district is a separate access point for the same
// park. Follow SR-211 west from the existing Newspaper Rock stop, then
// BLM/County Road 1291 to the actual Needles Visitor Center; there is no
// paved road between the two districts.
const needlesStar='canyonlands-needles',needlesJunction='junction-sr211-needles';
spaces[needlesStar]={id:needlesStar,name:'Canyonlands · Needles',hub:true,...projectRoadPoint(canyonlandsNeedles.visitorCenter as LonLat)};
slcMakeNode(needlesJunction,'SR-211 / National Park Highway · Needles approach',projectRoadPoint(canyonlandsNeedles.junction as LonLat));
addRoute('newspaper-rock',needlesJunction,'State road',canyonlandsNeedles.state as LonLat[],canyonlandsNeedles.stateMinutes,'newspaper-rock-needles');
slcAddSegment(needlesJunction,needlesStar,'County road',projectPath(canyonlandsNeedles.local as LonLat[]),canyonlandsNeedles.localMinutes);
spaces.canyonlands.name='Canyonlands · Island in the Sky';
// Central Utah previously had separately generated destination routes drawn
// on top of the same interstate. One ordered playable mainline makes every
// actual junction count exactly once, in both driving directions.
const centralI15Ids=['fillmore','fillmore-nephi-1','interstate-access-delta-scipio-2--scipio--1','interstate-access-nephi-salina-3--nephi-salina-4--1','nephi-salina-3','yuba-i15-exit','fillmore-nephi-2','nephi','interstate-access-nephi--nephi-goshen-1--1','interstate-access-nephi--nephi-goshen-1--2','spanish-fork-nephi-1'];
const oldYubaStar='nephi-salina-1',oldYubaDot='yuba-state-park',oldNephiExit='interstate-access-nephi--nephi-salina-1--1';
const centralI15Old=new Set([...centralI15Ids,oldYubaStar,oldNephiExit,'nephi-salina-2']);
for(const segment of roadMapSegments.filter(s=>
 (s.road==='Freeway'&&centralI15Old.has(s.a)&&centralI15Old.has(s.b))||
 edgeKey(s.a,s.b)===edgeKey('spanish-fork','spanish-fork-nephi-1')||
 edgeKey(s.a,s.b)===edgeKey('nephi',centralI15Ids[8])||
 [oldNephiExit,oldYubaDot].includes(s.a)||[oldNephiExit,oldYubaDot].includes(s.b)
))slcRemoveSegment(segment);
repairRetire([oldNephiExit],['nephi']);
repairRetire(['nephi-salina-2'],[centralI15Ids[4],centralI15Ids[5],centralI15Ids[6]]);
repairRetire([oldYubaDot],[oldYubaStar]);
function installCentralMainline(ids:string[],data:{nodes:Record<string,number[]>;legs:number[][][];miles:number[]},ref:InterstateNumber,names:Record<string,string>,preserve=new Set<string>()){
 for(let i=0;i<ids.length;i++){
  const id=ids[i],point=projectRoadPoint(data.nodes[String(data.miles[i])] as LonLat);
  if(!preserve.has(id))ucHubPoint(id,names[id]??spaces[id].name,point);
 }
 for(let i=0;i<ids.length-1;i++){
  const a=ids[i],b=ids[i+1],points=projectPath(data.legs[i] as LonLat[]);
  slcAddSegment(a,b,'Freeway',points,(data.miles[i+1]-data.miles[i])*60/70,ref);
 }
}
installCentralMainline(centralI15Ids,centralInterstates.i15,15,{
 'fillmore-nephi-1':'I-15 · north of Fillmore',
 'interstate-access-delta-scipio-2--scipio--1':'I-15 / US-50 · Holden Exit 179',
 'interstate-access-nephi-salina-3--nephi-salina-4--1':'I-15 / US-50 · Scipio Exit 188',
 'nephi-salina-3':'I-15 · north of Scipio',
 'yuba-i15-exit':'I-15 · Yuba Lake Exit 202',
 'fillmore-nephi-2':'I-15 · north of Yuba Lake',
 'nephi':'Nephi · I-15 / SR-28',
 'interstate-access-nephi--nephi-goshen-1--1':'I-15 · Nephi Exit 225',
 'interstate-access-nephi--nephi-goshen-1--2':'I-15 · north of Nephi',
},new Set(['spanish-fork-nephi-1']));
splitInterstateEdges.set(edgeKey('nephi','payson'),edgeKey('nephi',centralI15Ids[8]));
// Use the real Oasis entrance via Exit 202, with a separate shared turnoff
// toward SR-28 instead of the erroneous blue path to the park.
const yubaCountyJunction='junction-yuba-dam-old-botham';
ucHubPoint(oldYubaStar,'Yuba Lake - SP',projectRoadPoint(centralInterstates.yuba.park as LonLat));
slcMakeNode(yubaCountyJunction,'Yuba Dam Road / Old Botham Road',projectRoadPoint(centralInterstates.yuba.intersection as LonLat));
slcAddSegment('yuba-i15-exit',yubaCountyJunction,'County road',projectPath(centralInterstates.yuba.exitToJunction as LonLat[]),6);
slcAddSegment(yubaCountyJunction,oldYubaStar,'County road',projectPath(centralInterstates.yuba.junctionToPark as LonLat[]),7);
// Old SR-28 Yuba junction was for the Painted Rocks area. Place the shared
// junction on the actual Old Botham Road crossing, splitting the green road.
const oldSr28North='sr28-nephi-yuba-1';
const sr28Full=[...projectPath(sr28Gunnison.north as LonLat[]),...projectPath(sr28Gunnison.south as LonLat[]).slice(1)];
const sr28At=ucNearestOnLine(sr28Full,projectRoadPoint(centralInterstates.yuba.sr28 as LonLat));
const [sr28Before,sr28After]=splitAtPoint(sr28Full,sr28At);
const sr28Mid=ucNearestOnLine(sr28Before,spaces[oldSr28North]),sr28SouthMid=ucNearestOnLine(sr28After,spaces[yubaSouthDot]);
const [sr28A,sr28B]=splitAtPoint(sr28Before,sr28Mid),[sr28C,sr28D]=splitAtPoint(sr28After,sr28SouthMid);
for(const segment of roadMapSegments.filter(s=>s.road==='State road'&&[oldSr28North,yubaTurnoff,yubaSouthDot].some(id=>s.a===id||s.b===id)))slcRemoveSegment(segment);
slcMakeNode(yubaTurnoff,'SR-28 / Old Botham Road · Yuba access',sr28At);
slcMakeNode(oldSr28North,'SR-28 · Nephi–Levan',sr28Mid);
slcMakeNode(yubaSouthDot,'SR-28 · Yuba turnoff–Gunnison',sr28SouthMid);
const sr28Total=sr28Gunnison.northMinutes+sr28Gunnison.southMinutes;
for(const [a,b,path] of [['nephi',oldSr28North,sr28A],[oldSr28North,yubaTurnoff,sr28B],[yubaTurnoff,yubaSouthDot,sr28C],[yubaSouthDot,gunnison,sr28D]] as [string,string,MapPoint[]][])slcAddSegment(a,b,'State road',path,sr28Total*segmentLength(path)/segmentLength(sr28Full));
slcAddSegment(yubaCountyJunction,yubaTurnoff,'County road',projectPath(centralInterstates.yuba.junctionToSr28 as LonLat[]),22);
// Richfield home base and #539 are the same game intersection. Make the
// I-70 corridor a single chain through the Fremont Indian destination and
// US-89 junction, rather than three overlapping blue approaches.
const centralI70Ids=['junction-i15-i70','fremont-indian','circleville-richfield-2','richfield-fremont-indian-1','richfield','salina'];
const centralI70Old=new Set([...centralI70Ids,richExit,'cove-fort-salina-1','richfield-fremont-indian-2']);
for(const segment of roadMapSegments.filter(s=>(s.road==='Freeway'&&centralI70Old.has(s.a)&&centralI70Old.has(s.b))||edgeKey(s.a,s.b)===edgeKey(richExit,'richfield')))slcRemoveSegment(segment);
repairRetire([richExit],['richfield']);
repairRetire(['cove-fort-salina-1'],['fremont-indian']);
repairRetire(['richfield-fremont-indian-2'],['circleville-richfield-2']);
installCentralMainline(centralI70Ids,centralInterstates.i70,70,{
 'fremont-indian':'Fremont Indian - SP',
 'circleville-richfield-2':'I-70 / US-89 · Sevier junction',
 'richfield-fremont-indian-1':'I-70 · south of Richfield',
 'richfield':'Richfield · I-70 / SR-120',
 'salina':'Salina · I-70 / US-89',
},new Set(['junction-i15-i70']));
knownBlackDotLocations.delete('richfield'); // Home-base marker is not a cone placement target.
// Downtown's legacy destination approaches were parallel copies of the
// real freeway. Collapse them into the one I-15/I-80 spine and preserve
// the actual northern and southern I-80 merges as ordinary intersections.
const downtown='salt-lake-city';
const downtownSouth='interstate-access-salt-lake-city--salt-lake-city-bingham-canyon-mine-1--2';
const obsoleteDowntown=[
 'interstate-access-salt-lake-city--salt-lake-city-bingham-canyon-mine-1--1',
 'interstate-access-salt-lake-city--salt-lake-city-spanish-fork-1--1',
 'interstate-access-park-city-salt-lake-city-2--salt-lake-city--1',
 'salt-lake-city-spanish-fork-1','salt-lake-city-spanish-fork-2'
];
const downtownFreeway=new Set(downtownMainline.segments.flatMap(s=>[s.a,s.b]));
for(const segment of roadMapSegments.filter(s=>obsoleteDowntown.includes(s.a)||obsoleteDowntown.includes(s.b)||
 (s.road==='Freeway'&&downtownFreeway.has(s.a)&&downtownFreeway.has(s.b)&&edgeKey(s.a,s.b)!==edgeKey(slcSouth,slcWest))
)){
 slcRemoveSegment(segment);
}
repairRetire(obsoleteDowntown,[downtown,downtownSouth,'sandy','draper','lehi',slcEast,slcSouth]);
ucHubPoint(downtown,'Salt Lake City · I-15 / I-80 downtown',projectRoadPoint(downtownMainline.anchors[downtown] as LonLat));
slcMakeNode(downtownSouth,'I-15 / I-80 · South downtown interchange',projectRoadPoint(downtownMainline.anchors[downtownSouth] as LonLat));
for(const id of ['sandy','draper'] as const)ucHubPoint(id,spaces[id].name,projectRoadPoint(downtownMainline.anchors[id] as LonLat));
for(const {a,b,coordinates,refs} of downtownMainline.segments){
 const path=coordinates as LonLat[],minutes=path.slice(1).reduce((total,point,i)=>total+kilometers(path[i],point),0)/95*60;
 slcAddSegment(a,b,'Freeway',projectPath(path),minutes,refs[0] as InterstateNumber);
 auditedInterstateEdges.set(edgeKey(a,b),refs as InterstateNumber[]);
}
// Keep the real 600 North interchange, but make its very short downtown
// street-to-SR-268 connector one board space, so a Temple Square driver
// doesn't stop twice on the same city access.
const templeShort=repairJoined('temple-square',templeNorthStreet,templeNorthFreeway);
slcAddSegment('temple-square',templeNorthFreeway,'State road',templeShort.points,templeShort.minutes);
repairRetire([templeNorthStreet],[templeNorthFreeway]);
export const boardJunctionIds=new Set<string>(verifiedJunctionIds);
const neighborsBySpace=new Map<string,(Edge&{to:string})[]>();
for(const edge of edges)for(const [from,to] of [[edge.a,edge.b],[edge.b,edge.a]]){
 const candidates=neighborsBySpace.get(from)??[];
 candidates.push({...edge,to});neighborsBySpace.set(from,candidates);
}
for(const [id,adjacent] of neighborsBySpace)if(new Set(adjacent.map(edge=>edge.to)).size>=3||new Set(adjacent.map(edge=>edge.road)).size>=2)boardJunctionIds.add(id);
// All road junctions are ordinary round dots. Their graph connectivity
// and cone eligibility are independent of marker shape.
export const displayJunctionIds=new Set<string>();
const interstateCorridors:{route:'15'|'70'|'84';legs:[string,string][]}[]=[
 {route:'15',legs:[['st-george','cedar-city'],['cedar-city','beaver'],['beaver','fillmore'],['fillmore','nephi'],['nephi','payson'],['payson','spanish-fork'],['spanish-fork','uvu'],['uvu','lehi'],['lehi','draper'],['draper','sandy'],['sandy','salt-lake-city'],['salt-lake-city','farmington'],['farmington','kaysville'],['kaysville','layton'],['layton','ogden'],['ogden','brigham-city'],['brigham-city','tremonton'],['tremonton','malad-city'],['malad-city','pocatello']]},
 {route:'15',legs:[['mesquite','las-vegas']]},
 {route:'70',legs:[['cove-fort','salina'],['salina','green-river'],['green-river','cisco']]},
 {route:'84',legs:[['i84-idaho-border','tremonton']]},
 {route:'84',legs:[['i84-idaho-border','i84-sr30-junction']]},
];
const routeNodePath=(from:string,to:string)=>{
 const definition=routeDefinitions.find(([a,b])=>(a===from&&b===to)||(a===to&&b===from));if(!definition)return [];
 const [start,end]=definition, prefix=`${start}-${end}-`, middle=Object.keys(spaces).filter(id=>id.startsWith(prefix)).sort((a,b)=>Number(a.slice(prefix.length))-Number(b.slice(prefix.length)));
 const path=[consolidatedTownStars.get(start)??retargetedRoadDots.get(start)??start,...middle,consolidatedTownStars.get(end)??retargetedRoadDots.get(end)??end].filter((id,i,all)=>i===0||id!==all[i-1]);return from===start?path:path.reverse();
};
export const interstateSegmentKeys=new Set<string>(auditedInterstateEdges.keys());
export const interstateRouteMarkers:{route:string;a:string;b:string;offsetX:number;offsetY:number}[]=[];
for(const corridor of interstateCorridors){
 const nodes:string[]=[];
 for(const [from,to] of corridor.legs){const path=routeNodePath(from,to);if(!path.length)continue;nodes.push(...(nodes.length?path.slice(1):path));for(let i=1;i<path.length;i++)interstateSegmentKeys.add(edgeKey(path[i-1],path[i]));}
 const usedPositions:{x:number;y:number}[]=[];
 for(let index=10;index<nodes.length;index+=10){
  const a=nodes[index-1],b=nodes[index],start=spaces[a],end=spaces[b],dx=end.x-start.x,dy=end.y-start.y,length=Math.hypot(dx,dy)||1,position={x:(start.x+end.x)/2,y:(start.y+end.y)/2};
  if(usedPositions.some(previous=>Math.hypot(position.x-previous.x,position.y-previous.y)<58))continue;
  usedPositions.push(position);interstateRouteMarkers.push({route:corridor.route,a,b,offsetX:dy/length*12,offsetY:-dx/length*12});
 }
}
// The Idaho continuation has nine normal freeway moves and no new destination.
const idahoFreeway=roadMapSegments.filter(s=>s.road==='Freeway'&&idahoExtensionDots.includes(s.b));
for(const segment of idahoFreeway)interstateSegmentKeys.add(edgeKey(segment.a,segment.b));
const idahoShield=idahoFreeway[Math.floor(idahoFreeway.length/2)];
if(idahoShield)interstateRouteMarkers.push({route:'84',a:idahoShield.a,b:idahoShield.b,offsetX:7,offsetY:-10});
// The short Las Vegas extension does not reach the regular 10-space shield interval.
const vegasSegments=roadMapSegments.filter(segment=>segment.a.startsWith('mesquite-las-vegas-')||segment.b.startsWith('mesquite-las-vegas-'));
const vegasShield=vegasSegments[Math.floor(vegasSegments.length/2)];
if(vegasShield)interstateRouteMarkers.push({route:'15',a:vegasShield.a,b:vegasShield.b,offsetX:7,offsetY:-10});
// Mark the eastbound I-70 continuation; its independent three-space leg is
// shorter than the board's regular ten-space route-shield interval.
const coloradoFreeway=roadMapSegments.filter(s=>s.road==='Freeway'&&(s.a===ciscoExit||s.a.startsWith(ciscoExit+'-grand-junction-'))&&(s.b==='grand-junction'||s.b.startsWith(ciscoExit+'-grand-junction-')));
for(const segment of [...coloradoFreeway,...roadMapSegments.filter(s=>s.b===ciscoExit&&s.road==='Freeway')])interstateSegmentKeys.add(edgeKey(segment.a,segment.b));
const coloradoShield=coloradoFreeway[Math.floor(coloradoFreeway.length/2)];
if(coloradoShield)interstateRouteMarkers.push({route:'70',a:coloradoShield.a,b:coloradoShield.b,offsetX:4,offsetY:-10});
// Both halves of the newly split I-80 mainline retain freeway identity.
for(const segment of roadMapSegments.filter(s=>s.road==='Freeway'&&(s.a===bonnevilleExit||s.b===bonnevilleExit)))interstateSegmentKeys.add(edgeKey(segment.a,segment.b));
// The split I-84 segment only becomes freeway after leaving SR-102.
for(const segment of roadMapSegments.filter(s=>s.road==='Freeway'&&(s.a===spikeI84Exit||s.b===spikeI84Exit)))interstateSegmentKeys.add(edgeKey(segment.a,segment.b));
// Mark central Utah using actual shared mainline edges, not a retired
// duplicate approach to a destination.
interstateRouteMarkers.push({route:'70',a:'richfield-fremont-indian-1',b:'richfield',offsetX:-10,offsetY:-7});
// Mark the previously unlabelled eastern corridors and the Salt Lake belt route.
for(const route of [80,84,215] as const){
 const center=route===80?projectRoadPoint([-111.69,40.735]):route===84?projectRoadPoint([-111.66,41.03]):projectRoadPoint([-112.01,40.83]);
 const candidates=roadMapSegments.filter(segment=>auditedInterstateEdges.get(edgeKey(segment.a,segment.b))?.includes(route));
 const distance=({a,b}:RoadMapSegment)=>Math.hypot((spaces[a].x+spaces[b].x)/2-center.x,(spaces[a].y+spaces[b].y)/2-center.y);
 const segment=candidates.sort((a,b)=>distance(a)-distance(b))[0];
 if(segment)interstateRouteMarkers.push({route:String(route),a:segment.a,b:segment.b,offsetX:7,offsetY:-9});
}
// Keep the I-15 shield out of the crowded Lagoon/Farmington names.
// The freeway remains marked north of Brigham City, on its own centerline.
const crowdedNorthShield=interstateRouteMarkers.find(m=>m.route==='15'&&[m.a,m.b].some(id=>['lagoon','kaysville','junction-i15-sr108'].includes(id)));
if(crowdedNorthShield){crowdedNorthShield.a='brigham-city';crowdedNorthShield.b='tremonton';crowdedNorthShield.offsetX=-12;crowdedNorthShield.offsetY=-5;}
export function roadRouteName(a:string,b:string,road:Road):string|undefined{
 const key=edgeKey(a,b);
 if(road==='Freeway'){
  const refs=auditedInterstateEdges.get(key);
  if(refs?.length)return refs.map(ref=>'I-'+ref).join(' / ');
 }
 if(road==='State road'){
  if([a,b].includes(templeNorthFreeway)&&[a,b].includes('temple-square'))return 'SR-268 / 600 North';
  if([a,b].includes(slcBangerterExit)&&[a,b].includes(slcBangerterWest))return 'SR-154 / Bangerter Highway';
 }
 return undefined;
}
export function isInterstateSegment(a:string,b:string){
 return interstateSegmentKeys.has(edgeKey(a,b))&&edges.some(edge=>edgeKey(edge.a,edge.b)===edgeKey(a,b)&&edge.road==='Freeway');
}
export const destinationLocations=[
 'evanston','simpson-springs','bonneville-salt-flats','hill-aerospace-museum','lagoon','hogle-zoo','heber-valley-railroad','timpanogos-cave','utah-olympic-park','bear-lake',
 'mirror-lake','bingham-canyon-mine','temple-square','this-is-the-place','antelope-island','camp-floyd','snowbird','living-planet-aquarium','slc-airport','scofield-reservoir',
 'goshen-movie-set','spiral-jetty','mount-timpanogos','soldier-hollow','cherry-hill','dugway','starvation-reservoir','golden-spike','lava-hot-springs','nephi-salina-1',
 'nine-mile-canyon','little-sahara','meadow-lava-tubes','halls-crossing','arches','bryce-canyon','canyonlands','capitol-reef','mesa-verde','baker',
 'grand-canyon','natural-bridges','bears-ears','grand-staircase','cedar-breaks','hole-in-rock','flaming-gorge','monument-valley','newspaper-rock','topaz-mountain',
 'the-wave','zion','snow-canyon','mountain-meadows','coyote-gulch','dark-canyon','valley-of-the-gods','navajo-mountain','fort-kanab','coral-pink-sand-dunes',
 'dinosaur-nm','rainbow-bridge','hovenweep','goosenecks','san-rafael-swell','wilberg-mine','four-corners','glen-canyon-dam','goblin-valley','dead-horse-point',
 'blanding','fremont-indian','usu','uofu','weber-state','uvu','byu','snow-college','suu','utah-tech',
] as const;
export const destinations=cards.map(card=>({id:card.id,hub:destinationLocations[card.id-1],alternateHubs:card.id===41?['grand-canyon-south-rim']:card.id===37?[needlesStar]:[],type:card.id<=32?'easy' as StopType:card.id<=72?'hard' as StopType:'education' as StopType}));
export function destinationHubs(destination:number|typeof destinations[number]){const selected=typeof destination==='number'?destinations.find(item=>item.id===destination):destination;return selected?[selected.hub,...selected.alternateHubs]:[]}
export const homeBases=['st-george','richfield','blanding','provo','fillmore','salt-lake-city','ogden','logan'] as const;
export type Player={name:string;bot:boolean;pos:string;homeBase:string;road:Road|null;lastRoadSegment?:{from:string;to:string;road:Road};cards:number[];visited:number[];cones:string[];hand:string[];skipTurns:number;extraTurns:number;passCount:number;roadCardDue:boolean;reservedRoadCard?:string;nextRollBonus?:number;halveNextRoll?:boolean;doubleNextTurn?:boolean;electricRoad:Road|null;doubleTurn:boolean;slowRoad:Road|null;token?:string};
export type CardReveal={id:string;ownerSeat:number;recipientSeat:number;cardId:string};
export type TriviaResult=TriviaGrade&{cardId:number;question:string;response:string;timedOut:boolean};
export type Game={players:Player[];turn:number;round:number;roll:number;left:number;movedThisTurn?:boolean;phase:'lobby'|'cones'|'roll'|'move'|'relocate'|'question'|'trivia-result'|'destination-choice'|'event'|'hand'|'card-reveal'|'won';pending:number|null;pendingDestination:number|null;destinationChoiceReturnPhase:'move'|'roll'|'end'|null;pendingQuestion:string|null;submittedTriviaAnswer:string|null;questionDeadline:number|null;triviaResult?:TriviaResult|null;pendingScenario:string|null;pendingRoad:Road|null;roadChangeDot:string|null;roadChangeType:Road|null;coneToMove:string|null;coneMovedThisTurn:boolean;constructionChoiceMade:boolean;constructionPromptDismissed:boolean;roadChoicePending:boolean;cardDrawReturnPhase:'move'|'roll'|'end'|null;nextRollBonus:number;halveNextRoll:boolean;cardReveals:CardReveal[];scenarioDeck:string[];scenarioDiscard:string[];stock:number[];stopMix:StopMix;log:string[];winner:number|null;humans:number;online:boolean;host?:string;rev:number;connectedHumans?:number};
export function edgeKey(a:string,b:string){return [a,b].sort().join('|')}
export function isConstruction(g:Game,e:Edge){const key=edgeKey(e.a,e.b),to=(e as Edge & {to?:string}).to;return e.barrel||g.players.some(p=>p.cones.includes(key)||(!!to&&p.cones.includes(to)))}
export function die(){return 1+Math.floor(Math.random()*6)}
export function createGame(humans:number,bots:number,name='You',online=false,stopMix:StopMix=defaultStopMix):Game{
 if(!Number.isInteger(humans)||!Number.isInteger(bots)||humans<1||bots<0||humans+bots>8)throw Error('Choose 1–8 players with at least one human.');
 const total=stopMix.easy+stopMix.hard+stopMix.education,count=humans+bots;
 if(![stopMix.easy,stopMix.hard,stopMix.education].every(n=>Number.isInteger(n)&&n>=0)||!Number.isInteger(total)||total<1)throw Error('Choose at least one stop and use whole numbers for each type.');
 if(stopMix.easy*count>32||stopMix.hard*count>40||stopMix.education*count>8)throw Error('There are not enough unique cards for that stop mix and player count.');
 const pools:Record<StopType,number[]>={easy:destinations.filter(d=>d.type==='easy').map(d=>d.id),hard:destinations.filter(d=>d.type==='hard').map(d=>d.id),education:destinations.filter(d=>d.type==='education').map(d=>d.id)};
 for(const pool of Object.values(pools))for(let j=pool.length-1;j>0;j--){const k=Math.floor(Math.random()*(j+1));[pool[j],pool[k]]=[pool[k],pool[j]];}
 const players:Player[]=[];
 for(let i=0;i<count;i++){
  const assigned:number[]=[];for(const type of ['easy','hard','education'] as StopType[])assigned.push(...pools[type].splice(0,stopMix[type]));
  const homeBase=homeBases[Math.floor(Math.random()*homeBases.length)];
  players.push({name:i===0?name:i<humans?`Driver ${i+1}`:`Computer ${i-humans+1}`,bot:i>=humans,pos:homeBase,homeBase,road:null,cards:assigned,visited:[],cones:[],hand:[],skipTurns:0,extraTurns:0,passCount:0,roadCardDue:false,electricRoad:null,doubleTurn:false,slowRoad:null});
 }
 const stock=[...pools.easy,...pools.hard,...pools.education];
 const scenarioDeck=scenarioCards.map(c=>c.id);for(let j=scenarioDeck.length-1;j>0;j--){const k=Math.floor(Math.random()*(j+1));[scenarioDeck[j],scenarioDeck[k]]=[scenarioDeck[k],scenarioDeck[j]];}
 return {players,turn:0,round:1,roll:0,left:0,movedThisTurn:false,phase:online?'lobby':'cones',pending:null,pendingDestination:null,destinationChoiceReturnPhase:null,pendingQuestion:null,submittedTriviaAnswer:null,questionDeadline:null,pendingScenario:null,pendingRoad:null,roadChangeDot:null,roadChangeType:null,coneToMove:null,coneMovedThisTurn:false,constructionChoiceMade:false,constructionPromptDismissed:false,roadChoicePending:false,cardDrawReturnPhase:null,nextRollBonus:0,halveNextRoll:false,cardReveals:[],scenarioDeck,scenarioDiscard:[],stock,stopMix:{...stopMix},log:[`Place two construction cones each, then collect ${total} stops and return to your assigned home base.`],winner:null,humans,online,rev:0};
}
export function hydrateGame(game:Game,validBlackDots?:ReadonlySet<string>){
 if(!Array.isArray(game.players)||game.players.length===0)throw new Error('This saved game is incomplete. Start a new game to continue.');
 let recoveredPosition=false,recoveredBoisePosition=false;
 // Migrate old Spike route cones onto actual visible black dots, avoiding
 // collisions with already placed cones or other migrated legacy cones.
 const spikeOccupied=new Set(validBlackDots?game.players.flatMap(p=>(p.cones??[]).filter(id=>validBlackDots.has(id)&&!spikeLegacyPoints.has(id))):[]);
 const spikeConeReplacements=new Map<string,string>();
 function recoverSpikeCone(id:string){
  const point=spikeLegacyPoints.get(id);
  if(point&&validBlackDots){
   const candidates=[...validBlackDots].filter(dot=>spaces[dot]&&!spikeOccupied.has(dot));
   if(candidates.length){
    const best=candidates.reduce((best,dot)=>Math.hypot(spaces[dot].x-point.x,spaces[dot].y-point.y)<Math.hypot(spaces[best].x-point.x,spaces[best].y-point.y)?dot:best);
    spikeOccupied.add(best);spikeConeReplacements.set(id,best);return best;
   }
  }
  return splitInterstateEdges.get(id)??retargetedRoadDots.get(id)??id;
 }
 game.players.forEach(player=>{if(isRetiredBoiseLocation(player.pos)){player.pos='i84-sr30-junction';recoveredBoisePosition=true;}player.pos=retargetedRoadDots.get(player.pos)??player.pos;if(!spaces[player.homeBase]){player.homeBase=homeBases[Math.floor(Math.random()*homeBases.length)];recoveredPosition=true;}if(!spaces[player.pos]){player.pos=player.homeBase;recoveredPosition=true;}player.hand??=[];player.cones??=[];player.cones=player.cones.map(recoverSpikeCone);player.skipTurns??=0;player.extraTurns??=0;player.passCount??=0;player.roadCardDue??=false;player.electricRoad??=null;player.doubleTurn??=false;player.slowRoad??=null;});
 // Recover cones from the removed Boise spur without changing existing cones.
 // Reuse the nearest unused playable dot, keeping the normal two-cone setup.
 let recoveredBoiseCone=false;
 if(game.players.some(player=>player.cones.some(isRetiredBoiseCone))){
  const occupied=new Set(game.players.flatMap(player=>player.cones.filter(cone=>!isRetiredBoiseCone(cone)).flatMap(cone=>cone.split('|'))));
  const border=spaces['i84-sr30-junction'];
  const replacements=Array.from(validBlackDots??knownBlackDotLocations).filter(id=>!!spaces[id]&&!occupied.has(id))
   .sort((a,b)=>Math.hypot(spaces[a].x-border.x,spaces[a].y-border.y)-Math.hypot(spaces[b].x-border.x,spaces[b].y-border.y)||a.localeCompare(b));
  for(const player of game.players)player.cones=player.cones.flatMap(cone=>{
   if(!isRetiredBoiseCone(cone))return [cone];
   const next=replacements.shift();recoveredBoiseCone=true;
   if(game.coneToMove===cone){game.coneToMove=next??null;if(!next&&game.phase==='relocate')game.phase='move';}
   return next?[next]:[];
  });
 }
 if(game.coneToMove&&isRetiredBoiseCone(game.coneToMove)){game.coneToMove=null;if(game.phase==='relocate')game.phase='move';}
 if(game.coneToMove)game.coneToMove=spikeConeReplacements.get(game.coneToMove)??splitInterstateEdges.get(game.coneToMove)??retargetedRoadDots.get(game.coneToMove)??game.coneToMove;
 if(validBlackDots){const occupied=new Set<string>(),replacements=new Map<string,string>();for(const player of game.players)player.cones=player.cones.map(cone=>{if(!cone.includes('|')){occupied.add(cone);return cone;}const [a,b]=cone.split('|'),replacement=[a,b].find(id=>validBlackDots.has(id)&&!occupied.has(id));if(!replacement)return cone;occupied.add(replacement);replacements.set(cone,replacement);return replacement;});if(game.coneToMove&&replacements.has(game.coneToMove))game.coneToMove=replacements.get(game.coneToMove)!;}
 if(!Number.isInteger(game.turn)||game.turn<0||game.turn>=game.players.length)game.turn=0;
 game.log??=[];for(const driver of game.players)recoverUnavailableRoad(game,driver);if(recoveredPosition)game.log=['Recovered an older save with an outdated map position; the affected driver returned to their home base.',...game.log].slice(0,40);
 if(recoveredBoisePosition||recoveredBoiseCone)game.log=['The Boise road was retired. Drivers on that road returned to the Idaho line, and affected construction cones were reassigned.',...game.log].slice(0,40);
 game.pendingQuestion??=game.pending===null?null:cards.find(c=>c.id===game.pending)?.questions[0]??null;
 game.submittedTriviaAnswer??=null;if(game.phase!=='question')game.submittedTriviaAnswer=null;game.triviaResult??=null;
 // Re-ask revised/unknown older prompts rather than grading a different question.
 if(game.phase==='question'&&game.pending!==null){
  const key=triviaKeyFor(game.pending,game.pendingQuestion);
  if(!key){const fresh=revisedTriviaKeyFor(game.pending,game.pendingQuestion)??getTriviaKeys(game.pending)[0];if(fresh){game.pendingQuestion=fresh.question;game.submittedTriviaAnswer=null;game.questionDeadline=Date.now()+60000;}}
  else if(game.submittedTriviaAnswer){const response=game.submittedTriviaAnswer;game.submittedTriviaAnswer=null;game.questionDeadline=Date.now()+60000;submitTriviaAnswer(game,response);}
 }
 game.movedThisTurn??=game.phase==='move'&&game.left<game.roll;
 game.pendingDestination??=null;game.destinationChoiceReturnPhase??=null;game.cardReveals??=[];if(game.submittedTriviaAnswer)game.questionDeadline=null;else game.questionDeadline??=game.phase==='question'?Date.now()+60000:null;game.pendingScenario??=null;game.pendingRoad??=null;game.roadChangeDot??=null;game.roadChangeType??=null;game.coneToMove??=null;game.coneMovedThisTurn??=false;game.constructionChoiceMade??=false;game.constructionPromptDismissed??=false;game.roadChoicePending??=false;game.cardDrawReturnPhase??=null;game.nextRollBonus??=0;game.halveNextRoll??=false;
 if(game.roadChangeDot===oldGoshen)game.roadChangeDot=goshenStar;
 if(game.roadChangeDot===oldEphraim)game.roadChangeDot=snowStar;
 if(game.roadChoicePending&&(!game.players[game.turn].road||game.players[game.turn].road===game.roadChangeType||!neighbors(game.players[game.turn].pos).some(edge=>edge.to===game.roadChangeDot&&edge.road===game.roadChangeType))){
  game.roadChoicePending=false;game.roadChangeDot=null;game.roadChangeType=null;
 }
 game.scenarioDeck??=shuffle(scenarioCards.map(c=>c.id));game.scenarioDiscard??=[];game.stopMix??={...defaultStopMix};
 return game;
}
export function startGame(g:Game){if(g.phase!=='lobby')throw Error('Game already started.');g.turn=0;g.phase='cones';log(g,'Drivers: place two construction cones each before the first roll.')}
export function neighbors(id:string){return neighborsBySpace.get(id)??[];}
function log(g:Game,s:string){g.log=[s,...g.log].slice(0,40)}
// A scenario may relocate a driver without driving along any edge, or an
// older save may refer to a road color that no longer exists at its dot.
// Do not charge another card to leave a place that has no road of that color.
function recoverUnavailableRoad(g:Game,p:Player){
 if(!p.road||neighbors(p.pos).some(e=>e.road===p.road))return;
 const previous=p.road;
 p.road=null;
 delete p.lastRoadSegment;
 p.electricRoad=null;
 log(g,`${p.name} arrived at ${spaces[p.pos].name}, where ${previous} is unavailable. Choose an available road without drawing another card.`);
}
function relocateDriver(g:Game,p:Player,to:string){
 if(p.pos===to)return;
 p.pos=to;
 // The relocation itself was authorized by a scenario, not by driving.
 // Every road at the new location is a free first choice, even if the
 // previously selected color also happens to be present there.
 p.road=null;
 delete p.lastRoadSegment;
 // Keep an active mileage benefit only if the chosen departure road matches.
 log(g,`${p.name} was relocated to ${spaces[to].name}. Choose any connected road without drawing another card.`);
}
function moveCost(g:Game,e:Edge){const p=g.players[g.turn];return (p.doubleTurn||p.electricRoad===e.road)?0.5:1}
function canPassCone(g:Game,e:Edge){return !isConstruction(g,e)||g.roll===5||(g.roll===6&&g.constructionChoiceMade)||g.players[g.turn].passCount>0}
export function allowed(g:Game){const p=g.players[g.turn];return g.phase==='move'&&g.left>0?neighbors(p.pos).filter(e=>(!p.road||p.road===e.road)&&g.left>=moveCost(g,e)&&canPassCone(g,e)&&!(p.slowRoad===e.road&&!isConstruction(g,e)&&g.players.some((other,i)=>i!==g.turn&&other.pos!==p.pos&&distanceOnRoad(p.pos,other.pos,e.road)<distanceOnRoad(p.pos,e.to,e.road)))):[];}
export type ReachableRoadMove=Edge&{to:string;path:string[];cost:number};
/** Find every destination within the remaining dice allowance while staying
 * on one road color. The first road choice is free, but a path never mixes
 * colors. Simulate the same step costs and cone rules without mutating play. */
export function reachableRoadMoves(g:Game):ReachableRoadMove[]{
 if(g.phase!=='move'||g.left<=0)return [];
 const original=g.players[g.turn],results=new Map<string,ReachableRoadMove>();
 type RouteState={player:Player;left:number;constructionChoiceMade:boolean;path:string[]};
 const queue:RouteState[]=[{player:{...original},left:g.left,constructionChoiceMade:g.constructionChoiceMade,path:[]}];
 const best=new Map<string,number>();
 for(let i=0;i<queue.length;i++){
  const state=queue[i],players=g.players.slice();players[g.turn]=state.player;
  const simulation={...g,players,left:state.left,constructionChoiceMade:state.constructionChoiceMade};
  for(const edge of allowed(simulation)){
   const step=moveCost(simulation,edge),left=state.left-step,path=[...state.path,edge.to];
   const spentPass=isConstruction(simulation,edge)&&g.roll!==5&&state.player.passCount>0;
   const player={...state.player,pos:edge.to,road:edge.road,passCount:state.player.passCount-Number(spentPass)};
   const cost=g.left-left;
   if(edge.to!==original.pos){
    const previous=results.get(edge.to);
    if(!previous||cost<previous.cost||(cost===previous.cost&&path.length<previous.path.length))results.set(edge.to,{...edge,path,cost});
   }
   // Preserve a construction pass if a different route to the same location
   // leaves it available, and don't re-explore more expensive loops.
   const key=player.pos+'|'+player.road+'|'+player.passCount;
   if(left>0&&left>(best.get(key)??-1)){best.set(key,left);queue.push({player,left,constructionChoiceMade:false,path});}
  }
 }
 return [...results.values()].sort((a,b)=>a.cost-b.cost||a.to.localeCompare(b.to));
}
/** Click any reachable road space. Move through the actual graph, spending
 * each step and starting trivia only at the selected destination or ending at home. */
export function moveTo(g:Game,to:string){
 const route=reachableRoadMoves(g).find(candidate=>candidate.to===to);
 if(!route)throw Error('Choose a yellow dot within your remaining roll on the same road.');
 const turn=g.turn,round=g.round;
 for(let i=0;i<route.path.length;i++){
  if(g.phase!=='move'||g.turn!==turn||g.round!==round)break;
  move(g,route.path[i],true,i===route.path.length-1);
 }
}
export function roadChangeOptions(g:Game){const p=g.players[g.turn];return g.phase==='move'&&p.road&&g.left>0?neighbors(p.pos).filter(e=>e.road!==p.road&&g.left>=moveCost(g,e)&&canPassCone(g,e)):[];}
export function switchableRoads(g:Game){const p=g.players[g.turn];return g.phase==='move'&&g.left>0&&p.road?Array.from(new Set(neighbors(p.pos).map(e=>e.road).filter(r=>r!==p.road))):[];}
function shuffle<T>(items:T[]){for(let j=items.length-1;j>0;j--){const k=Math.floor(Math.random()*(j+1));[items[j],items[k]]=[items[k],items[j]];}return items}
function drawScenarioId(g:Game){if(!g.scenarioDeck.length){g.scenarioDeck=shuffle(g.scenarioDiscard.splice(0));}return g.scenarioDeck.shift()}
function discardScenario(g:Game,id:string){g.scenarioDiscard.push(id);g.cardReveals=g.cardReveals.filter(reveal=>reveal.cardId!==id)}
function resumeAfterCard(g:Game){const phase=g.cardDrawReturnPhase??'move';g.cardDrawReturnPhase=null;if(phase==='end')endTurn(g);else g.phase=phase;}
function revealRoadCard(g:Game,p:Player,id:string,returnPhase:'move'|'roll'|'end'){
 const card=scenarioCards.find(item=>item.id===id)!;
 if(card.type!=='hold')log(g,`${p.name} drew “${card.title}” for changing road type.`);
 g.pendingScenario=id;g.pendingRoad=p.road;g.cardDrawReturnPhase=returnPhase;
 if(card.type==='hold'){
  if(p.hand.length<3){p.hand.push(id);g.phase='card-reveal';return;}
  g.phase='hand';return;
 }
 g.phase='event';
}
function drawDueRoadCard(g:Game,p:Player){
 if(!p.roadCardDue){g.phase='roll';return;}
 // Older saved games had no reservation. Draw it before allowing travel.
 const id=p.reservedRoadCard??drawScenarioId(g);
 p.roadCardDue=false;delete p.reservedRoadCard;
 if(!id){log(g,`${p.name} could not complete the road change because no scenario card was available.`);p.road=null;g.phase='roll';return;}
 revealRoadCard(g,p,id,'roll');
}
export function changeRoad(g:Game,road:Road){
 if(g.phase!=='move'||g.left<=0)throw Error('You need to be at an active road junction to change road types.');
 const p=g.players[g.turn];if(road===p.road)throw Error('You are already on that type of road.');
 if(!neighbors(p.pos).some(e=>e.road===road))throw Error('There is no road of that type at this junction.');
 if(!p.road){if(p.electricRoad&&p.electricRoad!==road)p.electricRoad=null;p.road=road;log(g,`${p.name} chose ${road} for the first road.`);return;}
 const id=drawScenarioId(g);
 if(!id)throw Error('No scenario cards are available. Stay on this road for now.');
 p.road=road;delete p.lastRoadSegment;p.roadCardDue=false;delete p.reservedRoadCard;g.roadChoicePending=false;g.roadChangeDot=null;g.roadChangeType=null;if(p.electricRoad&&p.electricRoad!==road)p.electricRoad=null;
 const returnPhase=(g.movedThisTurn??g.left<g.roll)?'end':'move';
 log(g,`${p.name} changed to ${road}. Resolve the scenario now ${returnPhase==='end'?'before ending the turn':'before continuing to drive'}.`);revealRoadCard(g,p,id,returnPhase);
}
export function beginRoadChange(g:Game,to:string,road:Road){
 const p=g.players[g.turn],edge=neighbors(p.pos).find(item=>item.to===to&&item.road===road);
 if(g.phase!=='move'||!p.road||!edge||road===p.road||g.left<moveCost(g,edge)||!canPassCone(g,edge))throw Error('That dot is not available on a different road type.');
 g.roadChangeDot=to;g.roadChangeType=road;g.roadChoicePending=true;
}
export function confirmRoadChange(g:Game,confirm:boolean){
 if(g.phase!=='move'||!g.roadChoicePending||!g.roadChangeDot||!g.roadChangeType)throw Error('There is no road change waiting for confirmation.');
 if(confirm){changeRoad(g,g.roadChangeType);return;}
 g.roadChoicePending=false;g.roadChangeDot=null;g.roadChangeType=null;
}
export function playChangeRoadCard(g:Game,id:string,road:Road){
 const p=g.players[g.turn],card=scenarioCards.find(c=>c.id===id);
 if(g.phase!=='move'||!card||card.effect!=='switch-road'||!p.hand.includes(id))throw Error('Choose a held Change Road Card.');
 if(!neighbors(p.pos).some(e=>e.road===road)||road===p.road)throw Error('Choose a different road type at this junction.');
 const drawn=drawScenarioId(g);
 if(!drawn)throw Error('No scenario cards are available. Stay on this road for now.');
 p.hand.splice(p.hand.indexOf(id),1);discardScenario(g,id);p.road=road;g.roadChoicePending=false;g.roadChangeDot=null;g.roadChangeType=null;
 if(p.electricRoad&&p.electricRoad!==road)p.electricRoad=null;
 log(g,`${p.name} played a Change Road Card to switch to ${road} without ending the turn.`);
 revealRoadCard(g,p,drawn,'move');
}
export function playConstructionPass(g:Game,id:string){const p=g.players[g.turn],card=scenarioCards.find(c=>c.id===id);if(g.phase!=='move'||!card||card.effect!=='construction-pass'||!p.hand.includes(id))throw Error('Choose a held Construction Pass.');p.hand.splice(p.hand.indexOf(id),1);discardScenario(g,id);p.passCount++;log(g,`${p.name} saved a Construction Pass for the next cone.`)}
export function discardHeldCard(g:Game,id:string){
 if(g.phase!=='hand'||!g.pendingScenario)throw Error('No hand limit choice is waiting.');
 const p=g.players[g.turn],incoming=g.pendingScenario;
 if(id===incoming){discardScenario(g,incoming);log(g,`${p.name} discarded the newly drawn hold card.`);g.pendingScenario=null;g.pendingRoad=null;resumeAfterCard(g);}
 else{const index=p.hand.indexOf(id);if(index<0)throw Error('Choose a card from your hand.');p.hand.splice(index,1);discardScenario(g,id);p.hand.push(incoming);log(g,`${p.name} discarded a held card and kept the new one.`);g.pendingScenario=incoming;g.phase='card-reveal';}
}
export function keepCardPrivate(g:Game,id:string){const p=g.players[g.turn],card=scenarioCards.find(item=>item.id===id);if(g.phase!=='card-reveal'||g.pendingScenario!==id||!p.hand.includes(id)||card?.type!=='hold')throw Error('Choose the newly drawn hold card.');g.pendingScenario=null;g.pendingRoad=null;resumeAfterCard(g);}
export function showCardToPlayer(g:Game,id:string,recipientSeat:number){
 const p=g.players[g.turn],card=scenarioCards.find(item=>item.id===id);if(g.phase!=='card-reveal'||g.pendingScenario!==id||!p.hand.includes(id)||card?.type!=='hold')throw Error('Choose the newly drawn hold card.');
 if(!Number.isInteger(recipientSeat)||recipientSeat<0||recipientSeat>=g.players.length||recipientSeat===g.turn)throw Error('Choose another driver to show the card to.');
 if(g.online&&g.players[recipientSeat].bot)throw Error('Choose another human driver to show the card to.');
 g.cardReveals.push({id:`${g.round}-${g.turn}-${Date.now()}-${g.cardReveals.length}`,ownerSeat:g.turn,recipientSeat,cardId:id});g.pendingScenario=null;g.pendingRoad=null;resumeAfterCard(g);
}
export function dismissCardReveal(g:Game,revealId:string,recipientSeat:number){const index=g.cardReveals.findIndex(reveal=>reveal.id===revealId&&reveal.recipientSeat===recipientSeat);if(index<0)throw Error('That shared card is no longer available.');g.cardReveals.splice(index,1);}
export function cancelScenario(g:Game,cardId:string){
 if(g.phase!=='event'||!g.pendingScenario)throw Error('There is no event to cancel.');
 const p=g.players[g.turn],card=scenarioCards.find(c=>c.id===cardId);
 if(!card||card.effect!=='cancel-event'||!p.hand.includes(cardId))throw Error('Choose a held birthday or Christmas card.');
 p.hand.splice(p.hand.indexOf(cardId),1);discardScenario(g,cardId);discardScenario(g,g.pendingScenario);log(g,`${p.name} cancelled the event with ${card.title}.`);g.pendingScenario=null;g.pendingRoad=null;resumeAfterCard(g);
}
function startQuestion(g:Game,id:number){const card=cards.find(c=>c.id===id)!;g.pending=id;g.pendingDestination=null;g.destinationChoiceReturnPhase=null;g.submittedTriviaAnswer=null;g.triviaResult=null;g.pendingQuestion=card.questions[Math.floor(Math.random()*card.questions.length)]||'Share one thing you know about this place.';g.questionDeadline=Date.now()+60000;g.phase='question';g.left=0;log(g,`${g.players[g.turn].name} chose to play ${card.name}. Trivia starts now: 60 seconds.`)}
function askToPlayDestination(g:Game,id:number,returnPhase:'move'|'roll'|'end'){g.pendingDestination=id;g.destinationChoiceReturnPhase=returnPhase;g.phase='destination-choice';}
function distanceOnRoad(from:string,to:string,road:Road){if(from===to)return 0;const queue:[string,number][]=[[from,0]],seen=new Set([from]);for(let i=0;i<queue.length;i++){const [id,n]=queue[i];for(const e of neighbors(id).filter(edge=>edge.road===road)){if(e.to===to)return n+1;if(!seen.has(e.to)){seen.add(e.to);queue.push([e.to,n+1]);}}}return Infinity}
function maybeQuestionAtCurrentSpace(g:Game,returnPhase:'move'|'roll'|'end'='move'){const p=g.players[g.turn],id=p.cards.find(cardId=>!p.visited.includes(cardId)&&destinationHubs(cardId).includes(p.pos));if(id!==undefined){askToPlayDestination(g,id,returnPhase);return true}return false}
export function chooseDestination(g:Game,play:boolean){
 if(g.phase!=='destination-choice'||g.pendingDestination===null)throw Error('There is no destination card to choose.');
 const id=g.pendingDestination,returnPhase=g.destinationChoiceReturnPhase??'move';
 const p=g.players[g.turn];if(p.visited.includes(id)||!p.cards.includes(id)||!destinationHubs(id).includes(p.pos))throw Error('That destination card is not available here.');
 if(play){startQuestion(g,id);return;}
 g.pendingDestination=null;g.destinationChoiceReturnPhase=null;
 if(returnPhase==='end'){endTurn(g);return;}
 g.phase=returnPhase;
 if(returnPhase==='move'){// A blocked next dot is a construction decision, not an automatic end turn.
 if(g.left<=0||(!allowed(g).length&&!roadChangeOptions(g).length&&!nearbyCones(g).length))endTurn(g);}
}
export function resolveScenario(g:Game,choice:string|undefined,validBlackDots:ReadonlySet<string>=knownBlackDotLocations){
 if(g.phase!=='event'||!g.pendingScenario)throw Error('There is no immediate scenario to resolve.');
 const id=g.pendingScenario,card=scenarioCards.find(c=>c.id===id)!;const p=g.players[g.turn],returnPhase=g.cardDrawReturnPhase??'move';let ends=false,checkArrival=false;
 const left=(g.turn+1)%g.players.length,selected=choice?Number(choice):left;
 switch(card.effect as ScenarioEffect){
  case 'travel-friend':{const friend=card.friend==='left'?left:Number.isInteger(selected)&&selected!==g.turn?selected:left;relocateDriver(g,p,card.target!);relocateDriver(g,g.players[friend],card.target!);checkArrival=true;break;}
  case 'go-to':relocateDriver(g,p,card.target!);checkArrival=true;break;
  case 'all-to':{const target=card.target==='current'?p.pos:card.target!;g.players.forEach(player=>relocateDriver(g,player,target));checkArrival=true;break;}
  case 'home':relocateDriver(g,p,p.homeBase);ends=true;checkArrival=true;break;
  case 'schools':{const schools:string[]=destinations.filter(d=>d.type==='education').map(d=>d.hub);let assigned:string[]=[];try{const parsed=JSON.parse(choice||'') as unknown;if(Array.isArray(parsed)&&parsed.length===g.players.length&&parsed.every((hub):hub is string=>typeof hub==='string'&&schools.includes(hub))&&new Set(parsed).size===parsed.length)assigned=parsed;}catch{}if(!assigned.length)assigned=shuffle([...schools]).slice(0,g.players.length);g.players.forEach((player,i)=>relocateDriver(g,player,assigned[i]));checkArrival=true;break;}
  case 'ski':{const resorts=['park-city','snowbird','logan','suu'];const resort=choice==='cedar-city'?'suu':choice;relocateDriver(g,p,resorts.includes(resort||'')?resort!:resorts[Math.floor(Math.random()*resorts.length)]);checkArrival=true;break;}
  case 'end-turn':ends=true;break;
  case 'skip-two':p.skipTurns+=2;ends=true;break;
  case 'add-two':if(returnPhase==='end')p.nextRollBonus=(p.nextRollBonus??0)+2;else if(returnPhase==='roll')g.nextRollBonus+=2;else g.left+=2;break;
  case 'snowstorm':if(returnPhase==='end')p.halveNextRoll=true;else if(returnPhase==='roll')g.halveNextRoll=true;else g.left=Math.ceil(g.left/2);break;
  case 'speeding-ticket':{const held=choice&&p.hand.includes(choice)?choice:p.hand[0];if(held){p.hand.splice(p.hand.indexOf(held),1);discardScenario(g,held);}break;}
  case 'move-cone':{const all=g.players.flatMap(owner=>owner.cones.map(key=>({owner,key})));if(all.length){const moved=all[Math.floor(Math.random()*all.length)],used=new Set(g.players.flatMap(player=>player.cones)),open=[...validBlackDots].filter(dot=>!used.has(dot));if(open.length)moved.owner.cones[moved.owner.cones.indexOf(moved.key)]=open[Math.floor(Math.random()*open.length)];}break;}
  case 'business-trip':{const destination=p.cards.find(cardId=>!p.visited.includes(cardId));if(destination){const colleague=Number.isInteger(selected)&&selected!==g.turn?selected:left;relocateDriver(g,g.players[colleague],destinations.find(d=>d.id===destination)!.hub);g.pendingScenario=null;discardScenario(g,id);g.pendingRoad=null;g.cardDrawReturnPhase=null;startQuestion(g,destination);return;}break;}
  case 'slow-driver':p.slowRoad=g.pendingRoad??p.road;break;
  case 'stay-put':ends=true;break;
  case 'extra-turn':p.extraTurns++;break;
  case 'electric-car':p.electricRoad=p.road;break;
  case 'new-car':if(returnPhase==='end')p.doubleNextTurn=true;else p.doubleTurn=true;break;
  default:break;
 }
 discardScenario(g,id);g.pendingScenario=null;g.pendingRoad=null;g.cardDrawReturnPhase=null;
 if(checkArrival&&maybeQuestionAtCurrentSpace(g,ends?'end':returnPhase))return;
 if(ends){log(g,`${p.name} ends the turn because of ${card.title}.`);endTurn(g);return;}
 if(returnPhase==='end')endTurn(g);else g.phase=returnPhase;
}
export function nearbyCones(g:Game){const pos=g.players[g.turn].pos;return edges.filter(e=>(e.a===pos&&g.players.some(p=>p.cones.includes(e.b)||p.cones.includes(edgeKey(e.a,e.b))))||(e.b===pos&&g.players.some(p=>p.cones.includes(e.a)||p.cones.includes(edgeKey(e.a,e.b))))).map(e=>e.a===pos?e.b:e.a).filter((id,index,list)=>list.indexOf(id)===index);}
export function dismissConstructionChoice(g:Game){if(g.phase!=='move'||!nearbyCones(g).length)throw Error('There is no nearby construction zone to dismiss.');g.constructionPromptDismissed=true;}
export function reviewConstructionChoice(g:Game){if(g.phase!=='move'||!nearbyCones(g).length)throw Error('There is no nearby construction zone.');g.constructionPromptDismissed=false;}
export function waitAtConstruction(g:Game){
 if(g.phase!=='move'||!nearbyCones(g).length)throw Error('Stop next to a construction cone before waiting.');
 const driver=g.players[g.turn];
 log(g,`${driver.name} waited beside the construction cone. Roll again on the next turn.`);
 endTurn(g);
}

export function passConstruction(g:Game,dotId:string,cardId?:string){
 const p=g.players[g.turn],edge=edges.find(item=>(item.a===p.pos&&item.b===dotId)||(item.b===p.pos&&item.a===dotId));
 if(g.phase!=='move'||!edge||!nearbyCones(g).includes(dotId))throw Error('Choose a construction zone beside your current dot.');
 if(p.road&&p.road!==edge.road)throw Error(`This cone is on a ${edge.road} road. Change road types before passing through it.`);
 if(cardId){const card=scenarioCards.find(item=>item.id===cardId);if(!card||card.effect!=='construction-pass'||!p.hand.includes(cardId))throw Error('Choose a held Construction Pass.');p.hand.splice(p.hand.indexOf(cardId),1);discardScenario(g,cardId);if(g.roll!==5)p.passCount++;log(g,`${p.name} played a Construction Pass to get through the cone.`);}
 else if(g.roll===6)g.constructionChoiceMade=true;
 else if(g.roll!==5&&p.passCount<1)throw Error('You need a 5, a 6, or a Construction Pass to get through this cone.');
 return move(g,edge.a===p.pos?edge.b:edge.a,g.roll!==6||!!cardId);
}
export function stayOnRoad(g:Game){if(g.phase!=='move'||!g.roadChoicePending)throw Error('There is no road type choice waiting.');g.roadChoicePending=false;g.roadChangeDot=null;g.roadChangeType=null;}
export function beginConeMove(g:Game,dotId:string){
 if(g.phase!=='move'||g.roll!==6)throw Error('Roll a six during your turn to move a cone.');
 if(g.coneMovedThisTurn)throw Error('You can move only one cone per turn.');
 if(!nearbyCones(g).includes(dotId))throw Error('You can only move a cone on a black dot beside your car.');
 g.coneToMove=dotId;g.phase='relocate';
}
export function relocateCone(g:Game,dotId:string,validBlackDots:ReadonlySet<string>){
 if(g.phase!=='relocate'||!g.coneToMove)throw Error('Choose a cone to move first.');
 if(!spaces[dotId]||!validBlackDots.has(dotId))throw Error('Cones can only be placed on black dots.');
 if(g.players.some(driver=>driver.cones.includes(dotId)))throw Error('That black dot already has a cone.');
 const owner=g.players.find(driver=>driver.cones.includes(g.coneToMove!));
 if(!owner)throw Error('That cone is no longer on the road.');
 owner.cones[owner.cones.indexOf(g.coneToMove)]=dotId;
 log(g,`${g.players[g.turn].name} moved a construction cone to a new black dot.`);
 g.coneToMove=null;g.coneMovedThisTurn=true;g.constructionChoiceMade=false;g.constructionPromptDismissed=false;g.phase='move';
}
export function placeCone(g:Game,dotId:string,validBlackDots:ReadonlySet<string>){
 if(g.phase!=='cones')throw Error('Cone placement is over.');
 const p=g.players[g.turn];
 if(!spaces[dotId]||!validBlackDots.has(dotId))throw Error('Cones can only be placed on black dots.');
 if(p.cones.length>=2)throw Error('You already placed both cones.');
 if(g.players.some(driver=>driver.cones.includes(dotId)))throw Error('A cone is already on that black dot.');
 p.cones.push(dotId);log(g,`${p.name} placed construction cone ${p.cones.length} of 2.`);
 if(p.cones.length<2)return;
 const next=Array.from({length:g.players.length-1},(_,i)=>(g.turn+i+1)%g.players.length).find(i=>g.players[i].cones.length<2);
 if(next!==undefined){g.turn=next;return;}
 g.turn=0;g.round=1;g.phase='roll';log(g,'All cones are placed. The road trip begins!');
}
export function endTurn(g:Game){
 const current=g.players[g.turn];g.left=0;current.doubleTurn=false;g.constructionChoiceMade=false;g.constructionPromptDismissed=false;g.roadChoicePending=false;g.roadChangeDot=null;g.roadChangeType=null;
 if(current.extraTurns>0){current.extraTurns--;g.phase='roll';drawDueRoadCard(g,current);return;}
 for(let tries=0;tries<g.players.length;tries++){
  g.turn=(g.turn+1)%g.players.length;if(g.turn===0)g.round++;
  const next=g.players[g.turn];if(next.skipTurns>0){next.skipTurns--;log(g,`${next.name} loses a turn to a scenario card.`);continue;}
  g.phase='roll';drawDueRoadCard(g,next);return;
 }
 g.phase='roll';
}
export function roll(g:Game,value=die()){
 if(g.phase!=='roll')throw Error('Finish the current turn first.');
 if(g.players[g.turn].roadCardDue){drawDueRoadCard(g,g.players[g.turn]);return;}
 if(!Number.isInteger(value)||value<1||value>6)throw Error('Invalid die.');
 const p=g.players[g.turn];g.roll=value;g.movedThisTurn=false;const allowance=value+g.nextRollBonus+(p.nextRollBonus??0);g.nextRollBonus=0;p.nextRollBonus=0;g.left=g.halveNextRoll||p.halveNextRoll?Math.ceil(allowance/2):allowance;g.halveNextRoll=false;p.halveNextRoll=false;if(p.doubleNextTurn){p.doubleTurn=true;p.doubleNextTurn=false;}g.coneMovedThisTurn=false;g.constructionChoiceMade=false;g.constructionPromptDismissed=false;g.roadChoicePending=false;g.roadChangeDot=null;g.roadChangeType=null;g.phase='move';log(g,`${g.players[g.turn].name} rolled ${value}.`);
 if(!allowed(g).length&&!roadChangeOptions(g).length&&!nearbyCones(g).length){log(g,'No open road: wait for another roll or take a different route next turn.');endTurn(g);}
}
export function move(g:Game,to:string,consumeSavedPass=true,stopAtDestination=true){
 const e=allowed(g).find(e=>e.to===to);if(!e)throw Error('That space is not available on this roll.');
 const p=g.players[g.turn],cost=moveCost(g,e);if(consumeSavedPass&&isConstruction(g,e)&&g.roll!==5&&p.passCount>0)p.passCount--;p.lastRoadSegment={from:p.pos,to,road:e.road};p.pos=to;g.movedThisTurn=true;if(p.electricRoad&&p.electricRoad!==e.road)p.electricRoad=null;p.road=e.road;g.left=Math.max(0,g.left-cost);g.constructionChoiceMade=false;g.constructionPromptDismissed=false;g.roadChoicePending=false;
 const destination=p.cards.find(id=>!p.visited.includes(id)&&destinationHubs(id).includes(to));
 if(destination&&stopAtDestination){askToPlayDestination(g,destination,'move');return;}
 if(to===p.homeBase&&p.visited.length===p.cards.length){g.phase='won';g.winner=g.turn;log(g,`${p.name} reached home and wins the Tour of Utah!`);return;}
 // A blocked next dot is a construction decision, not an automatic end turn.
 if(g.left<=0||(!allowed(g).length&&!roadChangeOptions(g).length&&!nearbyCones(g).length))endTurn(g);
}
export const triviaAnswerMaxLength=500;
export function submitTriviaAnswer(g:Game,response:string){
 if(g.phase!=='question'||g.pending===null)throw Error('No destination question is waiting.');
 if(g.submittedTriviaAnswer!==null)throw Error('Your answer has already been submitted.');
 if(g.questionDeadline===null||Date.now()>=g.questionDeadline)throw Error('The trivia timer has expired.');
 if(typeof response!=='string'||!response.trim()||response.length>triviaAnswerMaxLength)throw Error('Enter an answer of 1–500 characters.');
 const key=triviaKeyFor(g.pending,g.pendingQuestion);
 if(!key)throw Error('This question changed. Refresh the game for the current question.');
 const grade=gradeTriviaAnswer(key,response.trim());
 // Award or replace immediately, with no player-supplied correctness flag.
 // Keep the active turn while the player reads the automatically graded result.
 g.triviaResult={...grade,cardId:g.pending,question:key.question,response:response.trim(),timedOut:false};
 g.questionDeadline=null;
 settleTrivia(g,grade.passed);
 g.phase='trivia-result';
}
export function expireTriviaQuestion(g:Game){
 if(g.phase!=='question'||g.pending===null||g.questionDeadline===null||Date.now()<g.questionDeadline)throw Error('The trivia timer has not expired.');
 const key=triviaKeyFor(g.pending,g.pendingQuestion);
 if(!key){answer(g,false);return;}
 g.triviaResult={matched:0,required:key.required,percent:0,passed:false,expected:key.answer,cardId:g.pending,question:key.question,response:'',timedOut:true};
 settleTrivia(g,false);g.phase='trivia-result';
}
// Apply the card award/replacement exactly once before leaving the question.
function settleTrivia(g:Game,correct:boolean){
 if(g.phase!=='question'||g.pending===null)throw Error('No destination question is waiting.');
 const p=g.players[g.turn],id=g.pending;if(g.questionDeadline!==null&&Date.now()>=g.questionDeadline)correct=false;
 if(correct){if(!p.visited.includes(id))p.visited.push(id);log(g,`${p.name} answered correctly and collected ${spaces[p.pos].name}!`);}
 else{
  const index=p.cards.indexOf(id),type=destinations.find(d=>d.id===id)?.type;
  const replacement=g.stock.findIndex(next=>destinations.find(d=>d.id===next)?.type===type);
  if(index>=0&&replacement>=0){p.cards[index]=g.stock.splice(replacement,1)[0];log(g,`${p.name} missed the question and drew a new destination of the same type.`);}
  else log(g,`${p.name} missed the question. No matching destination cards are left, so this stop stays on the itinerary for another try.`);
 }
 g.pending=null;g.pendingQuestion=null;g.submittedTriviaAnswer=null;g.questionDeadline=null;
}
function finishTriviaTurn(g:Game){
 const p=g.players[g.turn];
 if(p.pos===p.homeBase&&p.visited.length===p.cards.length&&p.cards.length){g.phase='won';g.winner=g.turn;log(g,`${p.name} reached home and wins the Tour of Utah!`);return;}
 endTurn(g);
}
export function continueTrivia(g:Game){
 if(g.phase!=='trivia-result'||!g.triviaResult)throw Error('No graded trivia result is waiting.');
 g.triviaResult=null;finishTriviaTurn(g);
}
// Internal bot/simulation path. The player API never accepts a correctness flag.
export function answer(g:Game,correct:boolean){
 settleTrivia(g,correct);g.triviaResult=null;finishTriviaTurn(g);
}
function distance(from:string,target:string){const queue:[string,number][]=[[from,0]];const seen=new Set([from]);for(let i=0;i<queue.length;i++){let [id,n]=queue[i];if(id===target)return n;for(const e of neighbors(id))if(!seen.has(e.to)){seen.add(e.to);queue.push([e.to,n+1]);}}return Infinity;}
export function botTurn(g:Game,validBlackDots:ReadonlySet<string>=knownBlackDotLocations){
 if(!g.players[g.turn].bot||g.phase==='lobby'||g.phase==='won')return;
 if(g.phase==='destination-choice'){chooseDestination(g,true);return;}
 if(g.phase==='card-reveal'){if(g.pendingScenario)keepCardPrivate(g,g.pendingScenario);return;}
 if(g.phase==='cones'){
  while(g.players[g.turn].bot&&g.phase==='cones'){
   const used=new Set(g.players.flatMap(player=>player.cones));const open=[...validBlackDots].filter(id=>spaces[id]&&!used.has(id));
   if(!open.length)throw Error('No open black dots remain for cone placement.');
   placeCone(g,open[Math.floor(Math.random()*open.length)],validBlackDots);
  }
  return;
 }
 if(g.phase==='event'){resolveScenario(g,undefined,validBlackDots);return;}
 if(g.phase==='hand'){const incoming=g.pendingScenario;if(incoming)discardHeldCard(g,g.players[g.turn].hand[0]??incoming);return;}
 if(g.phase==='relocate'){const used=new Set(g.players.flatMap(player=>player.cones));const open=[...validBlackDots].find(id=>!used.has(id));if(open)relocateCone(g,open,validBlackDots);return;}
 if(g.phase==='question'){answer(g,true);return;}
 if(g.phase==='trivia-result'){continueTrivia(g);return;}
 const turn=g.turn;const p=g.players[turn];const targets=p.cards.filter(id=>!p.visited.includes(id)).map(id=>destinationHubs(id).sort((a,b)=>distance(p.pos,a)-distance(p.pos,b))[0]);if(!targets.length)targets.push(p.homeBase);
 const target=targets.sort((a,b)=>distance(p.pos,a)-distance(p.pos,b))[0];
 if(target===p.pos){
  if(!maybeQuestionAtCurrentSpace(g,g.phase==='move'?'move':'roll')&&p.pos===p.homeBase&&p.visited.length===p.cards.length){
   g.phase='won';g.winner=g.turn;log(g,`${p.name} reached home and wins the Tour of Utah!`);
  }
  return;
 }
 if(g.phase==='roll')roll(g);
 let steps=0;
 while(g.turn===turn&&g.phase==='move'&&steps++<6){
  const here=distance(p.pos,target),rank=(a:{to:string},b:{to:string})=>distance(a.to,target)-distance(b.to,target);
  const same=allowed(g).sort(rank)[0],other=roadChangeOptions(g).sort(rank)[0];
  const sameDistance=same?distance(same.to,target):Infinity,otherDistance=other?distance(other.to,target):Infinity;
  if(other&&otherDistance<Math.min(sameDistance,here)&&(g.scenarioDeck.length||g.scenarioDiscard.length)){
   changeRoad(g,other.road);break;
  }
  if(same&&sameDistance<here){move(g,same.to);continue;}
  if(g.roll===6&&nearbyCones(g).length&&!g.constructionChoiceMade){
   g.constructionChoiceMade=true;continue;
  }
  endTurn(g);break;
 }
}
