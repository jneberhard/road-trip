import {roadRouteName,type Player,type Road} from '../lib/game';
import {roadColors} from '../lib/map-display';
export const roadTypeLabel:Record<Road,string>={
 Freeway:'Blue · Interstate / freeway',Highway:'Red · U.S. highway','State road':'Green · State road','County road':'Gray · County / local road'
};
export function RoadColorBadge({road,route}:{road:Road|null;route?:string}){
 return <span className="road-color-badge" data-current-road={road??'none'}>
  <i style={{background:road?roadColors[road]:'#b8bdb4'}} aria-hidden="true"/>
  <b>{road?roadTypeLabel[road]:'No road selected'}</b>{road&&route&&<span className="road-route-name">{route}</span>}
 </span>;
}
export function currentRouteName(player:Pick<Player,'road'|'lastRoadSegment'|'pos'>){
 const edge=player.lastRoadSegment;
 return edge&&player.road===edge.road&&edge.to===player.pos?roadRouteName(edge.from,edge.to,edge.road):undefined;
}
export function CurrentRoadStatus({driver,moving,regional=false}:{driver:Player;moving:boolean;regional?:boolean}){
 return <div className="current-road-status" aria-label="Current road">
  <div className="current-road-main"><span>{driver.name} · Current road</span><RoadColorBadge road={driver.road} route={currentRouteName(driver)}/></div>
  <div className="road-status-hint">{driver.road?moving?<><span className="yellow-move-dot"/>Yellow: drive on this road <span className="road-status-separator">·</span> Other colors: switch with a card</>:'Stay on this color without drawing a card.':'Choose your first road color freely after rolling.'}{regional&&<small> Changing between blue interstates does not require a card.</small>}</div>
 </div>
}
