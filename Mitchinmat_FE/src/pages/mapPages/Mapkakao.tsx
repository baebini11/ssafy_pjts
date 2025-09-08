import React, { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import { useAppDispatch, useAppSelector } from "@/store/hook";
import { hostname, refreshToken } from "@/Template";
import { setCur, setBounds } from "@/store/store";
import base64 from "base-64";
import Target from '../../assets/target.png';
import Plus from '../../assets/plus.png';
import Share from '../../assets/share.png';
import markerpng from "@/assets/icons/markesFoF.svg";
import mainMarkerpng from "@/assets/mainPlace.png";
import markerFof from "@/assets/icons/marker.svg"
import mainmarkerFof from "@/assets/icons/marker-main.svg"
import markerLen from "@/assets/icons/marker-overlay-len.svg"
import myMarkerpng from "@/assets/mymarker.png";
import ToggleComponent from "@/components/ToggleComponent";
import ShareComponent from "@/components/ShareComponent"
import PagiNationComponent from "@/components/PagiNationComponent";
import NewToggleComponent from "@/components/NewToggleComponent";
import "../../css/map.css"
import ReSearch from "@/components/ReSearch";

declare global {
    namespace kakao.maps {
        class LatLng {
            constructor(lat: number, lng: number);
        }
        class Map {
            getBounds(): any {
                throw new Error("Method not implemented.");
            }
            setLevel(arg0: number) {
                throw new Error("Method not implemented.");
            }
            setCenter(arg0: LatLng) {
                throw new Error("Method not implemented.");
            }
            constructor(container: HTMLElement, options: { center: LatLng; level: number });
            panTo(latlng: LatLng): void;
            setBounds(bounds: LatLngBounds): void;
            getCenter(): LatLng;
            getLevel(): number;
        }
        class Marker {
            getTitle() {
                throw new Error("Method not implemented.");
            }
            getPosition(): LatLng {
                throw new Error("Method not implemented.");
            }
            constructor(options: { map: Map; position: LatLng; title?: string, image?: MarkerImage });
            setMap(map: Map | null): void;
            setPosition(position: LatLng): void;
        }
        class LatLngBounds {
            extend(latlng: LatLng): void;
        }
        class MarkerImage {
            constructor(src: string, size: Size, options: { offset: Point });
        }
        class Size {
            constructor(width: number, height: number);
        }
        class Point {
            constructor(x: number, y: number);
        }
        class CustomOverlay {
            constructor(options: { map?: Map; position: LatLng; content: string; xAnchor: number; yAnchor: number });
            setMap(map: Map | null): void;
        }

    }
    interface window {
        kakao: any;
    }
}

interface Props {
    id: string;
}

const KakaoMap: React.FC<Props> = ({ id }) => {
    const [map, setMap] = useState<kakao.maps.Map | null>(null);
    const [overlaysF, setOverlaysF] = useState<kakao.maps.CustomOverlay[]>([]);
    const [markers, setMarkers] = useState<kakao.maps.Marker[]>([]);
    const [overlays, setOverlays] = useState<kakao.maps.CustomOverlay[]>([]);
    const [currentCenter, setCurrentCenter] = useState<kakao.maps.LatLng | null>(null);
    const [currentLevel, setCurrentLevel] = useState<number>(6);
    const [myMarker, setMyMarker] = useState<kakao.maps.Marker | null>(null);
    let mylist = useAppSelector(state => state.auth.mylist) ?? [];
    const curX = useAppSelector(state => state.auth.curX);
    const curY = useAppSelector(state => state.auth.curY);
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const location = useLocation();
    const token = useAppSelector(state => state.auth.token);
    const [isactive,setActive] = useState(location.state?.isactive ? true : false);
    const anny = useAppSelector(state => state.auth.anny);
    const [loginpage, setLoginpage] = useState(false);
    const [shareUrl, setShareUrl] = useState("");
    const myMarkerRef = useRef<kakao.maps.Marker | null>(null);
    const [totalPages,setTotalPages] = useState(0);
    const [activeNumber, setActiveNumber] = useState(0);
    const [bounds,setBounds] = useState(location.state?.bounds ? location.state.bounds : {oa: 300,
        ha: 0,
        pa: 300,
        qa:0})

    const toggleLogin = () => {
        setLoginpage(!loginpage)
    }
    useEffect(() => {
        kakao.maps.load(() => {
            const container = document.getElementById("map");
            if (!container) return;
            let centerLatLng
            
            if(location.state?.x) {
                centerLatLng = new kakao.maps.LatLng(location.state.y, location.state.x);
            } else if (location.state?.data?.x){
                centerLatLng = new kakao.maps.LatLng(location.state.data.y, location.state.data.x);
            }
            else if (location.search){
                const data = JSON.parse(base64.decode(location.search.split("=")[1]))
                centerLatLng = new kakao.maps.LatLng(data.center?.Ma ? data.center.Ma : data.y, data.center?.La ? data.center.La : data.x);
            }
            else {
                if (curX && curY) centerLatLng = new kakao.maps.LatLng(curY, curX)
                else centerLatLng = new kakao.maps.LatLng(37.5001, 127.0385);
            }
            const options = { center: centerLatLng, level: location.state?.level ? location.state.level : currentLevel };
            const newMap = new kakao.maps.Map(container, options);
            setMap(newMap);
            setCurrentCenter(newMap.getCenter());
            
            if(location.state?.activeNumber){
                setActiveNumber(location.state?.activeNumber)
            }
            
        });
    }, []);
    

    const createMarker = (map: kakao.maps.Map) => {
        
        const newMarkers: kakao.maps.Marker[] = [];
        markers.forEach(marker => marker.setMap(null));
        setMarkers([])
        if(location.state?.isactive || location.state?.list){
            if(location.state?.list){
                mylist = location.state?.list
            }
            newMarkers.push(...mylist.map(el => {
                const position = new kakao.maps.LatLng(el.y, el.x);
                const markerImg = new kakao.maps.MarkerImage(markerpng, 
                    new kakao.maps.Size(20, 20), { offset: new kakao.maps.Point(10, 20) });
                const marker = new kakao.maps.Marker({
                    map,
                    position,
                    title: el.place_name,
                    image: (!location.state?.isFirst && location.state?.data && location.state?.data.place_id===el.place_id) ? 
                    new kakao.maps.MarkerImage(mainMarkerpng, 
                        new kakao.maps.Size(35, 49), { offset: new kakao.maps.Point(17.5, 49) }) : markerImg,
                });
                if(mylist.length > 1) {
                    window.kakao.maps.event.addListener(marker, 'click', () => {
                                            navigate('/places/' + el.place_id, { state: { id: 0, data: el, 
                                                place_id: el.place_id, isactive: isactive,level: map.getLevel(), place_img: el.image_url,activeNumber:activeNumber, list:location.state?.list, isFirst:false, user_id:location.state?.user_id,
                                                isMy: location.state?.isMy ? true : false} });
                                        });
                }
                return marker;
            }));
            setMarkers(newMarkers);
        } else {
            axios.post(`${hostname}/api/good-place/search/friend-of-friend/maximum`, {
                place_search: {
                    max_longitude: anny ? 300 : bounds.oa,
                    min_longitude: anny ? 0 : bounds.ha,
                    max_latitude: anny ? 300 : bounds.pa,
                    min_latitude: anny ? 0 : bounds.qa,
                    query: ""
                },
                paging: {
                    page: activeNumber,
                    size: anny? 100 : 30
                }
            }, { headers: { Authorization: `Bearer ${token}`} })
                .then(res => {
                    overlaysF.forEach(overlay => overlay.setMap(null))
                    const result = res.data.data.good_place_list;
                    const total_pages = res.data.data.total_pages;
                    let overlayArr: React.SetStateAction<kakao.maps.CustomOverlay[]> = []

                    setTotalPages(total_pages)
                    const markerImg = new kakao.maps.MarkerImage(markerpng, 
                        new kakao.maps.Size(20, 20), { offset: new kakao.maps.Point(10, 20) });
                    newMarkers.push(...result.map((el: {
                        friend_list: any; y: number; x: number; place_id: string; place_name: string; }) => {
                        const position = new kakao.maps.LatLng(el.y, el.x);
                        const marker = new kakao.maps.Marker({
                            title: el.place_name,
                            map,
                            position,
                            image: (location.state?.data && location.state?.data.place_id===el.place_id) ? 
                            new kakao.maps.MarkerImage(mainMarkerpng, 
                                new kakao.maps.Size(35, 49), { offset: new kakao.maps.Point(17.5, 49) }) : markerImg,
                        });
                        if (el.friend_list && el.friend_list.length > 0) {
                            const content = `<div style="background-color: #92DCE5; color: white; border-radius: 50%; width: 12px; height: 12px; font-size: 8px; display: flex; justify-content: center; align-items: center;">${el.friend_list.length}</div>`;
                            
                            const friendsOverlay = new kakao.maps.CustomOverlay({
                                content: content,
                                map: map,
                                position: new kakao.maps.LatLng(el.y + 0.0001, el.x + 0.00005),
                                xAnchor: -0.1,
                                yAnchor: 1.7
                            });
                            overlayArr.push(friendsOverlay)
                        }
                        window.kakao.maps.event.addListener(marker, 'click', () => {
                                        navigate('/places/' + el.place_id, { state: { id: 0, data: el, 
                                            place_id: el.place_id, isactive: isactive, activeNumber:activeNumber, level: map.getLevel(),
                                            bounds: bounds
                                        }});
                                    });
                        return marker;
                    }));
                    setMarkers(newMarkers);
                    setOverlaysF(overlayArr)
                })
                .catch(err => {
                    console.error(err);
                });
        }
    }

    useEffect(() => {
        if (!map) return;

        window.kakao.maps.event.addListener(map, 'zoom_changed', () => {
            setCurrentLevel(map.getLevel());
        });
        const watchId = navigator.geolocation.watchPosition(
            (pos) => {
                const currentPos = new kakao.maps.LatLng(pos.coords.latitude, pos.coords.longitude);
                dispatch(setCur({ y: pos.coords.latitude, x: pos.coords.longitude }));
                
                if (myMarkerRef.current) {
                    // 마커가 이미 존재하는 경우 위치만 업데이트
                    myMarkerRef.current.setPosition(currentPos);
                } else {
                    // 마커가 존재하지 않는 경우 새로 생성
                    const newMarker = new kakao.maps.Marker({
                        position: currentPos,
                        map: map,
                        image: new kakao.maps.MarkerImage(
                            myMarkerpng,
                            new kakao.maps.Size(25, 25), 
                            { offset: new kakao.maps.Point(12.5, 25) }
                        )
                    });
                    myMarkerRef.current = newMarker;
                    // map.panTo(currentPos)
                    // setMyMarker(newMarker);
                }
            },
            () => {alert("위치 정보를 가져오는데 실패했습니다.");console.log("위치 정보를 가져오는데 실패했습니다.")},
            { enableHighAccuracy: true, maximumAge: 0, timeout: 100000 }
        );
    
        return () => {
            if (watchId !== null) {
                navigator.geolocation.clearWatch(watchId);
            }
        };
    }, [map]);

    useEffect(() => {
        if(map && location.search.split("=")[1]){
            if(JSON.parse(base64.decode(location.search.split("=")[1])).place_id){
                const position = new kakao.maps.LatLng(JSON.parse(base64.decode(location.search.split("=")[1])).y,
                JSON.parse(base64.decode(location.search.split("=")[1])).x)
                map.panTo(position)
                const marker = new kakao.maps.Marker({
                    map,
                    position,
                    image: new kakao.maps.MarkerImage(mainMarkerpng, 
                    new kakao.maps.Size(35, 49), { offset: new kakao.maps.Point(17.5, 49) })
                });
            } else {
                console.log('실행')
                const data = JSON.parse(base64.decode(location.search.split("=")[1]))
                map.setLevel(data.Level)
                const pushData = {
                    place_search: data,
                    paging: {
                        page: 0,
                        size: 1000
                    }
                }
                // console.log(data)
                axios.post(`${hostname}/api/good-place/search/link/maximum`, pushData, {headers: {Authorization: `${token}`}}).then(res =>{
                    const places_list = res.data.data.good_place_list
                    markers.push(...places_list.map((el: { y: number; x: number; place_name: any; place_id: string; }) => {
                        const position = new kakao.maps.LatLng(el.y, el.x);
                        const markerImg = new kakao.maps.MarkerImage(markerpng, 
                            new kakao.maps.Size(20, 20), { offset: new kakao.maps.Point(10, 20) });
                        const marker = new kakao.maps.Marker({
                            map,
                            position,
                            title: el.place_name,
                            image: el.place_id !== location.state?.place_id? markerImg: new kakao.maps.MarkerImage(mainMarkerpng, 
                                new kakao.maps.Size(35, 49), { offset: new kakao.maps.Point(17.5, 49) })
                        });
                        window.kakao.maps.event.addListener(marker, 'click', () => {
                            navigate('/places/' + el.place_id+"?param="+location.search.split("=")[1], { state: { id: 0, data: el, 
                            place_id: el.place_id, isactive: isactive, level: map.getLevel() } });
                        });
                        return marker;
                    }));
                })
            }
        }
        else {
        
        if (!map || !token) return;

        createMarker(map);
        }

        if (location.state?.dbX) map.panTo(new kakao.maps.LatLng(location.state.dbY, location.state.dbX))

        return () => markers.forEach(marker => marker.setMap(null));
        
    }, [isactive, map, activeNumber, location.state?.place_id]);
    
    useEffect(() => {
         if(map) {
            if (location.state?.isList) {
                map.setLevel(10)
                map.panTo(new kakao.maps.LatLng(37.5642135, 127.0016985))
         }
    }
}, [map])

    useEffect(() => {
        if (!map) return;
        // 모든 오버레이 제거  
        overlays.forEach(overlay => overlay.setMap(null));
        setOverlays([]);

        // 줌 레벨에 따라 오버레이 추가
        if (currentLevel <= 4) {
            const newOverlays: kakao.maps.CustomOverlay[] = [];
            markers.forEach(marker => {
                const content = `<div style="background: rgba(255,255,255,0.5);backdrop-filter: blur(5px); padding: 1px 3px; border-radius: 3px;font-size:14px; font-weight:600;">${marker.getTitle()}</div>`;
                const customOverlay = new kakao.maps.CustomOverlay({
                    map: map,
                    position: marker.getPosition(),
                    content: content,
                    xAnchor: 0.5,
                    yAnchor: 0.05
                });
                newOverlays.push(customOverlay);
            });
            setOverlays(newOverlays);
        }
    }, [currentLevel, markers, map, isactive, location.state]);

    const getCurrentPosBtn = () => {
        const currentPos = new kakao.maps.LatLng(curY, curX);
        map?.panTo(currentPos);
        if (myMarker) {
            myMarker.setPosition(currentPos);
        }
    };


    const registerPlace = () => {
        if (anny) {
            toggleLogin()
        } else {
            navigate('/register', { state: { register: true } });
        }
    };
    
    useEffect(() => {
            if(token&&map){
            const payload = token.substring(token.indexOf('.') + 1, token.lastIndexOf('.'));
            const json = JSON.parse(base64.decode(payload));
    
            const data = {
                "user_id": json.userId,
                "max_longitude": Math.round(map.getBounds().oa * 10000) / 10000,
                "min_longitude": Math.round(map.getBounds().ha * 10000) / 10000,
                "max_latitude": Math.round(map.getBounds().pa * 10000) / 10000,
                "min_latitude": Math.round(map.getBounds().qa * 10000) / 10000,
                "center": map.getCenter(),
                "Level": currentLevel
            };
            const shareLink = "https://app.mitchinmat.com/?param=" + base64.encode(JSON.stringify(data));
            // const shareLink = "https://localhost:3000/?param=" + base64.encode(JSON.stringify(data));
            setShareUrl(shareLink);
        }
    }, [token, map, currentLevel, currentCenter]);
    // }

    const reSearch = useCallback(() => {
        if (!map) return;
    
        const currentBounds = map.getBounds();
        const boundsData = {
            max_longitude: currentBounds.oa,
            min_longitude: currentBounds.ha,
            max_latitude: currentBounds.pa,
            min_latitude: currentBounds.qa
        };
        markers.forEach(marker => marker.setMap(null));
    
        axios.post(`${hostname}/api/good-place/search/friend-of-friend/maximum`, {
            place_search: {
                ...boundsData,
                query: ""
            },
            paging: {
                page: 0,
                size: 30
            }  
        }, { headers: { Authorization: `Bearer ${token}`} })
            .then(res => {
                overlaysF.forEach(overlay => overlay.setMap(null))
                const result = res.data.data.good_place_list;
                const total_pages = res.data.data.total_pages;
                let overlayArr: React.SetStateAction<kakao.maps.CustomOverlay[]> = []
                
                setTotalPages(total_pages);
                setBounds(currentBounds);
                setActiveNumber(0)
    
                const markerImg = new kakao.maps.MarkerImage(markerpng, 
                    new kakao.maps.Size(20, 20), { offset: new kakao.maps.Point(10, 20) });
    
                const newMarkers = result.map((el: {
                    friend_list(friend_list: any): unknown; y: number; x: number; place_name: any; place_id: string; }) => {
                    const position = new kakao.maps.LatLng(el.y, el.x);
                    const marker = new kakao.maps.Marker({
                        title: el.place_name,
                        map,
                        position,
                        image: (location.state?.data && location.state?.data.place_id === el.place_id) ? 
                            new kakao.maps.MarkerImage(mainMarkerpng, 
                                new kakao.maps.Size(35, 49), { offset: new kakao.maps.Point(17.5, 49) }) : markerImg,
                    });
    
                    kakao.maps.event.addListener(marker, 'click', () => {
                        navigate('/places/' + el.place_id, { 
                            state: { 
                                id: 0, 
                                data: el, 
                                place_id: el.place_id, 
                                isactive: isactive, 
                                level: map.getLevel(), 
                                bounds: currentBounds
                            } 
                        });
                    });
                    
                    if (el.friend_list && el.friend_list.length > 0) {
                        const content = `<div style="background-color: #92DCE5; color: white; border-radius: 50%; width: 12px; height: 12px; font-size: 8px; display: flex; justify-content: center; align-items: center;">${el.friend_list.length}</div>`;
                        
                        const friendsOverlay = new kakao.maps.CustomOverlay({
                            content: content,
                            map: map,
                            position: new kakao.maps.LatLng(el.y + 0.0001, el.x + 0.00005),
                            xAnchor: -0.1,
                            yAnchor: 1.7
                        });
                        overlayArr.push(friendsOverlay)
                    }

                    return marker;
                });
                setOverlaysF(overlayArr)
                setMarkers(newMarkers);
            })
            .catch(err => {
                console.error(err);
            });
    }, [map, markers, token, location.state, isactive, navigate]);

    return (
        <div style={{overflow: 'hidden', height: '100%'}}>
            <div id="map" style={{ height: `100%`, position: "relative", touchAction: 'manipulation', WebkitOverflowScrolling: 'touch'}}>
                {id === "-1"&&!anny? <><img
                    src={Target}
                    alt="target"
                    onClick={getCurrentPosBtn}
                    style={{
                        width: "57px",
                        height: "57px",
                        position: "absolute",
                        right: "10px",
                        top: "calc(7vh + 60px)",
                        zIndex: 800,
                        cursor: "Pointer"
                    }}
                />
                <div>
                {isactive ? null : <ReSearch reSearch={reSearch}/>}
                    <div className="mapLeftBottom">
                        <PagiNationComponent num={totalPages} activeNumber={activeNumber} setActiveNumber={setActiveNumber}/>
                    </div>
                    <img
                        src={Plus}
                        alt="plus"
                        onClick={registerPlace}
                        style={{
                            width: "62px",
                            height: "62px",
                            position: "absolute",
                            right: "10px",
                            bottom: "calc(7vh)",
                            zIndex: 800,
                            cursor: "Pointer"
                        }}
                    />
                    {location.state?.isMy ? <ShareComponent page="map" text="" url={shareUrl} anny={anny} /> : <></>}
                    
                </div></> : <div></div>}
            </div>
        </div>
    );
};

export default KakaoMap;
