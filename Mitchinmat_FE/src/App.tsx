// css
import "./css/App.css";
import "./css/Navbar.css";

// route
import Friends from "./pages/friendPages/Friends";
import My from "./pages/myPages/My";
import Map from "./pages/mapPages/Map";
import Searchresult from "./pages/searchPages/Searchresult";

import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { Route, Routes } from "react-router-dom";
import Mapsubmitted from "./pages/mapPages/Mapsearched";
import FriendDetail from "./pages/friendPages/FriendDetail";
import Filter from "./pages/mapPages/Filter";
import PlaceDetail from "./pages/placePages/PlaceDetail";
import RegisterSearch from "./pages/searchPages/RegisterSearch";
import Nodata from "./pages/searchPages/Nodata";
import Redirect from "./pages/redirectPages/Redirect";
import DM from "@/pages/DMPages/DM"
import { useEffect, useState } from "react";
import { hostname, refreshToken } from "./Template";
import { useAppDispatch, useAppSelector } from "./store/hook";
import { clearToken, setToken, setFriend, setAnny, refreshMylist, setUser, setId } from "./store/store";
import axios from "axios";
import NotFound from "./components/NotFound";
import { c } from "vite/dist/node/types.d-aGj9QkWt";
import Navbar from "./components/NavComponent";
import LayoutWithNavbar from "./components/LayoutwithNavbar";
import base64 from "base-64";


function App() {
  const location = useLocation();
  const inputValue = location.state?.inputValue ?? '';
  const dispatch = useAppDispatch();
  const token = useAppSelector(state => state.auth.token);
  const anny = useAppSelector(state => state.auth.anny);
  const navigate = useNavigate()
  const [load, setLoad] = useState(false)
  const [appHeight, setAppHeight] = useState('100%');

  useEffect(() => {
    // if(location.search && JSON.parse(base64.decode(location.search.split("=")[1]))) {console.log('정상')}
    //   else navigate('/NOTFOUND')
    const setHeight = () => {
      const doc = document.documentElement;
      doc.style.setProperty('--app-height', `${window.innerHeight}px`);
      setAppHeight(`${window.innerHeight}px`);
    };
    
    setHeight();
    window.addEventListener('resize', setHeight);
    window.addEventListener('orientationchange', setHeight);
    
    return () => {
      window.removeEventListener('resize', setHeight);
      window.removeEventListener('orientationchange', setHeight);
    };
  }, [])

  useEffect(() => {
    setLoad(false)
    if(!anny){
      axios.get(`${hostname}/api/user/info`, {
        headers: { Authorization: `Bearer ${token}` },
      })
     .then(res => {
        // console.log(res)
        dispatch(setUser(res.data.data.username))
        dispatch(setId(res.data.data.user_id))
        setLoad(true)
    })
     .catch(err => {
        console.log(err)
        dispatch(setAnny(true))
        navigate('/redirect')
     })
    }
  }, [token])


  // 익명토큰
  useEffect(() => {
    // 토큰이 아예 없을 때.
    if (!token) {
      fetch(`${hostname}/api/token/anonymous`, {
        method: 'POST',
        credentials: 'include',
      })
      .then(res => {
        return res.json()
        // dispatch(setToken(res.headers.get('accessToken')))
      })
        .then(data => {
          dispatch(setToken(data.data.accessToken))
          dispatch(setAnny(true))
        })
    }
    if (token && !anny && load){
          axios
            .get(`${hostname}/api/user/friend-list-scope`, {
              headers: {
                Authorization: `Bearer ${token}`
              }
            })
            .then(res => {
              if(!res.data.data){
                alert('권한을 재설정해야합니다. 설정 로그인 페이지로 이동합니다.')
                window.location.replace(`https://app.mitchinmat.com/oauth2/authorization/kakao?redirect_url=${import.meta.env.VITE_REDIRECT_URL}&scope=friends`)
              } else{
                    axios
                      .get(`${hostname}/api/friend/sync`, {
                        headers: {
                          Authorization: `Bearer ${token}`,
                        },
                      })
                      .then((res) => {
                        // console.log("동기화 완료")
                        axios.get(`${hostname}/api/friend/sync-friend-of-friend`, {
                          headers: {  
                            Authorization: `Bearer ${token}`
                          }
                        })
                        .catch(err => {
                          console.log(err)
                          // refreshToken(err, dispatch)
                        })
                      })
                      .catch((err) => {
                        console.log(err)
                        
                      })
                    axios
                      .get(`${hostname}/api/friend/list`, {
                        headers: {
                          Authorization: `Bearer ${token}`,
                        }
                      })
                      .then(res => {
                        // console.log(res)
                        dispatch(setFriend(res.data.data.friend_list.map((data: { friend_id: any; }) => {
                          return data.friend_id
                        }))
                      )
                      })
                      .catch(err => {
                        console.log(err)
                        // refreshToken(err, dispatch)
                      })
                }
              })
            .catch(err => {
              console.log(err)
              if(err.response.status===401) {
                // alert('세션 만료. 재로그인 합니다.'+err.data)
                alert('로그인이 만료되었습니다. 재로그인 해주세요.')
                dispatch(setAnny(true))
                dispatch(clearToken())
              }
              navigate('/')
              setLoad(false)
            })
      }}, [load])

  return (
    <div className="App" style={{height: appHeight}}>
      <Routes>
        <Route path="/NOTFOUND" element={<NotFound />} />
        <Route path="/redirect" element={<Redirect />} />
        
        {/* Navbar가 포함된 레이아웃 */}
        <Route element={<LayoutWithNavbar />}>
          <Route path="/" element={<Map />} />
          <Route path="/friends" element={<Friends />} />
          <Route path="/my" element={<My />} />
        </Route>
        
        {/* Navbar가 없는 다른 라우트들 */}
        <Route path="/search-result/:input" element={<Searchresult inputValue={inputValue}/>} />
        <Route path="/nodata" element={<Nodata />} />
        <Route path="/places/:id" element={<Mapsubmitted />} />
        <Route path="/friends/:user_id" element={<FriendDetail />} />
        <Route path="/places/:id/detail" element={<PlaceDetail />} />
        <Route path="/register" element={<RegisterSearch />} />
        <Route path="/dm" element={<DM />} />
        
        {/* 위의 라우트와 일치하지 않는 모든 경로를 NOTFOUND로 리다이렉트 */}
        <Route path="*" element={<Navigate to="/NOTFOUND" replace />} />
      </Routes>
    </div>
  );
}

export default App;
