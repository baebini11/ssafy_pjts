import React, { useEffect, useState } from "react";
import axios from "axios";
import "../../css/FriendDetail.css";
import PlaceComponent from "../../components/PlaceComponent";
import Left from "../../assets/icons/left.svg?react";
import MapIcon from "@/assets/icons/map-white.svg?react"; 
import SendIcon from "@/assets/icons/send_white.svg?react"
import { useAppDispatch, useAppSelector } from "@/store/hook";
import { useLocation, useNavigate, useParams, Link } from "react-router-dom";
import { hostname } from "@/Template";
import styled from "styled-components";


const FriendDetail: React.FC = () => {
  const location = useLocation()
  const { user_id } = useParams()
  const [username, setName] = useState('')
  const anny = useAppSelector(state => state.auth.anny)
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const [isView,setView] = useState(true)
  const [chatRoomId, setChatRoomId] = useState("")

  const goMap = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    e.stopPropagation()
    if (isView) {
      navigate(`/places/${placeList[0].place_id}`, { state: { id: 0, data: placeList[0], place_id: placeList[0].place_id, 
        isactive: true, list: placeList, 
        user_id: location.state?.user_id ? location.state?.user_id : user_id, 
        username: location.state?.username ? location.state.username : username,
        isList: true, 
        view_status: isView,isFirst:true
      }});
    } else {
      alert('맛집을 숨기셨습니다!')
    }
  }

  const goDM = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    e.stopPropagation()
    navigate('/dm', {
        state: { room_id: chatRoomId, friend_name: username, friend_id: user_id }
    });
};

  const handleBackClick = () => {
    if(location.state?.path) {
      navigate(-1);
    }else {
      navigate("/friends");
    }
  };
  
  const token = useAppSelector((state) => state.auth.token);
  const [placeList, setPlaceList] = useState([]);

  const handleView = () => {
    setView(!isView)

    axios.patch(`${hostname}/api/friend/${user_id}/view`, null,{
      headers: {  
        Authorization: `Bearer ${token}`
      }
    }).then(res => {
    });
  }

  useEffect(() => {
    axios.get(`${hostname}/api/good-place/friend/${user_id}`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
    .then(res => {
      setName(res.data.data.friend_name)
      const sortedPlaces = res.data.data.good_places.sort((a: { created_date: string | number | Date; }, b: { created_date: string | number | Date; }) => {
        return new Date(b.created_date).getTime() - new Date(a.created_date).getTime();
      })
      setView(res.data.data.is_view)
      // 앞의 날짜가 클수록(최신일수록), 배열의 앞으로 정렬됨
      setPlaceList(sortedPlaces)
    })
    .catch(err => {
      // refreshToken(err, dispatch)
      console.log(err);
    });

    axios.get(`${hostname}/api/chat/${user_id}`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
    .then(res => {
      setChatRoomId(res.data.data.chat_room_id);
    })
    .catch(err => {
      console.log(err);
    });

  }, []);


  return (
    <div style={{padding: '20px', overflow: 'auto', width: '100%', height: '100vh', background: '#F5F7FA'}}>
      <div className="friendDetailheader">
        <div style={{position: "absolute",left: "20px", top: "50px", cursor: "pointer"}}>
          <Left onClick={handleBackClick} />
        </div>
        <div className="friendName">
          <span><strong>{username}</strong></span>
        </div>
        <div className="friendDetailRight">
          <MapIcontag onClick={goMap}>
            <MapIcon />
          </MapIcontag>
          <MapIcontag onClick={goDM}>
            <SendIcon />
          </MapIcontag>
        </div>
      </div>
      <div className="friendButton">
        {isView? <div className="friendGoodplaceToggle activity" onClick={handleView}>맛집 보기</div> : <div className="friendGoodplaceToggle inactivity" onClick={handleView}>맛집 숨기기</div>}
        {/* <div className="friendDM"><Link to="/dm" state={{ room_id: chatRoomId, friend_name: username, friend_id: user_id }}>메시지</Link></div> */}
        {/* <div className="friendDM" style={{padding: "0px"}}><Link to="/dm" state={{ room_id: chatRoomId, friend_name: username, friend_id: user_id }}>메시지</Link></div> */}
      </div>
      {isView && placeList.length > 0 ?
        placeList.map((info, index) => (
          info.public_status ? <PlaceComponent key={index} info={info} isactive={false} list={placeList} isMy={false}/> : 
          null
        ))
        :
        <div>
            <div style={{marginTop: "100px",color: "#888"}}> 등록한 맛집이 없거나 숨기셨습니다.</div>
        </div>
      }
      <br /><br /><br /><br />
    </div>
  );
};

export default FriendDetail;

const MapIcontag = styled.div`
box-sizing: border-box;
appearance: none;
background: #92DCE5;
border-radius: 0.2em;
width: 40px;
height: 40px;
cursor: pointer;
align-self: center;
padding: 0.3em;
text-decoration: none;
text-align: center;
text-transform: uppercase;
// transition: background-color 300ms ease-in-out, color 300ms ease-in-out;
&:hover,
&:focus {
  color: #fff;
  background-color: #92DCE5; /* 원하는 색상으로 변경 */
  outline: 0;
}
align-items: center;
`;