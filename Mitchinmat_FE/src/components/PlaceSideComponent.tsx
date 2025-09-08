import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import ProfileImages from "./ProfileImagesComponent";
import DefaultImg from "../assets/icons/default-img.svg";
import Naver from "../assets/icons/naver-icon.svg";
import Kakao from "../assets/icons/kakao-icon.svg";
import submit from "@/assets/icons/submit.svg";
import submitsuccess from "@/assets/icons/added-button.svg"
import Call from "../assets/icons/custom_call.svg?react";
import Save from "../assets/icons/custom_save.svg?react";
import SaveWhite from "../assets/icons/save-white.svg?react";
// import Share from "../assets/icons/share.svg?react";
import ShareComponent from "@/components/ShareComponent"
import ToastModal from "@/components/Toast";
import "../css/PlaceSideComponent.css";
import axios from "axios";
import { useAppDispatch, useAppSelector } from "@/store/hook";
import { refreshMylist } from "@/store/store";
import { hostname, refreshToken } from "@/Template";
import LoginComponent from "@/components/LoginComponent";
import { color } from "framer-motion";
import base64 from "base-64";
import Col from 'react-bootstrap/Col';
import Toast from 'react-bootstrap/Toast';


const Place = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const token = useAppSelector(state => state.auth.token);
  const mylist = useAppSelector(state => state.auth.mylist);
  const [dbRegistered, setDb] = useState(false);
  const [dbGoodplace, setDbgoodplace] = useState(false);
  const anny = useAppSelector(state => state.auth.anny)
  const [isLoading, setLoading] = useState(true);
  const [placeRes,setPlaceRes] = useState(null);
  const [shareData, setData] = useState([]);
  const dispatch = useAppDispatch();
  const [loginpage, setLoginpage] = useState(false);
  const { id } = useParams();
  const placeId = id
  const [show, setShow] = useState(false);
  const [shareUrl, setShareUrl] = useState("");
  const toggleLogin = () => {
    setLoginpage(!loginpage)
  };

  useEffect(() => {
    if (token) {
      axios.get(`${hostname}/api/place/${placeId}`, {
        headers: {Authorization: `Bearer ${token}`}
      })
        .then(res => {
          if(res.data.data){
            setData([res.data.data.place_name, 
              res.data.data.road_address_name, 
              res.data.data.place_url_response.image_url,
              res.data.data.phone, 
            ])
            setDb(true);
            setPlaceRes(res.data.data);
          } else {
            setDb(false);
            setPlaceRes('no');
            if (!location.state?.register) {
              navigate('/NOTFOUND')
            }
          }
          fetchUserData()
        })
        .catch(err => {
          console.log(err)
          navigate('/NOTFOUND')
        })
    }
    const fetchUserData = async () => {
        // 내가 등록한 맛집인지 확인 (등록완료 표시를 위해)

      mylist?.some((data) => {
        if (data.place_id === Number(placeId)) {
          setDbgoodplace(true)
          return true
        } else {
          setDbgoodplace(false)
          return false
        }
      })
  
    }
  }, [token, placeId]);

  const submitPlace = async () => {
    if (anny) {
      toggleLogin()
    } else {
        try {
          let placeId = location.state.place_id;
          // console.log(token)
    
          if (!dbRegistered) {
            const placeRes = await axios.post(`${hostname}/api/place`, location.state.data, 
              { headers : {Authorization : `Bearer ${token}`}});
          }
    
          await axios.post(`${hostname}/api/good-place`, {
            place_id: placeId,
            memo: "",
            custom_tag: ""
          }, {
            headers: { Authorization: `Bearer ${token}` }
          })
          if (token) {
            await dispatch(refreshMylist())
          }
          setDbgoodplace(true)
          if(location.state.register){
            alert('등록 완료!');
            toDetail()
          }
        } catch (error) {
          alert('세션 만료. 재로그인 합니다.'+error.data)
          navigate('/redirect')
          console.log(error);
        }
    }
  };

  const deletePlace = () => {
    if (anny) {
      toggleLogin()
    } else {
      axios.delete(`${hostname}/api/good-place/${placeId}`, 
        {headers: {Authorization: `Bearer ${token}`}}
      )
      .then(res => {
        console.log('삭제완료!')
        dispatch(refreshMylist())
        setDbgoodplace(false)
      })
      .catch(err => {
        alert('세션 만료. 재로그인 합니다.'+err.data)
        navigate('/redirect')
        console.log(err)
      })
    }
  }

  const toDetail = () => {
    navigate('/places/'+placeId+'/detail', {state: {place_id: placeId}})
  }


  // const urlCopy = () => {
  // };
  
  useEffect(()=>{
    if (anny){
      // toggleLogin()
    } else if (placeRes){
      const data = {
        "register": false,
        "place_id": placeId,
        "x": location.state?.data.x? location.state.data.x : placeRes.x,
        "y": location.state?.data.y? location.state.data.y : placeRes.y 
      }
      const shareLink = `https://app.mitchinmat.com/places/${placeId}?param=`+ base64.encode(JSON.stringify(data))
      // const shareLink = `https://localhost:3000/places/${placeId}?param=`+ base64.encode(JSON.stringify(data))
      setShareUrl(shareLink);
    }
  }, [token, placeRes]);
  return (
    <div style={{height: '100%'}}>
    {loginpage&&<LoginComponent />}
    {(!location.state?.register || location.search ) ?
    <div style={{height: '100%'}}>
      <div className="위"></div>
      <div className="sideBar">
        <div className="sideController">
          <div></div>
        </div>
        <div className="sideHeader">
          <div className="sideHeader-left">
            <div className="siderHeader-content">
          <p className="placeName" onClick={toDetail} style={{cursor  :"pointer", color: "#49bdcc"}}>
            {location.state?.data.place_name ? location.state.data.place_name : shareData[0]}
          </p>
          <p className="placeAddress">
            {location.state?.data.road_address_name? location.state.data.road_address_name : shareData[1]}
          </p>
          </div>
          <div className="profile-wrapper" style={{overflowX: "hidden", width:"100%"}}>
            <ProfileImages placeId={placeId} />
          </div>
          </div>
          <div className="placeImage">
            <div className="image-wrapper">
              {
                shareData[2]==="NA" || shareData[2]===""? <img src={DefaultImg} alt="gray" style={{background: "#f9f9f9"}} /> : <img src={shareData[2]}/>
              }
              
            </div>
            
            {/* <img src={DefaultImg} alt="gray" />
            <img src={DefaultImg} alt="gray" /> */}
          </div>
        </div>
        <div className="sideBody">
          {/* 임시 placeImage height 설정 */}
          
        </div>
        {/* onClick={deleteGoodplace} */}
        <div className="sideFooter">
          <div className="functionsDiv">
            <div className="buttonLeft">
              <div className="buttonCell" style={{height: "40px"}}>
              <a href={`tel:${location.state?.data.phone_number||location.search}`}>
                  <Call width={40} />
                </a>
              </div>
              <div className="buttonCell" style={{height: "40px", cursor:"pointer"}}>
                  {!dbGoodplace ? (
                    <Save onClick={submitPlace} width={40} />
                  ) : (
                    <Save
                      style={{ fill: "#6FCAD5" , cursor:"ponter"}}
                      onClick={deletePlace}
                      width={40}
                    />
                  )}
              </div>
              <div className="buttonCell" style={{height: "40px", cursor:"pointer"}}>
                  {/* <Share width={20} onClick={urlCopy}/> */}
                  <ShareComponent page="side" text={location.state?.data.place_name ? location.state.data.place_name : shareData[0]} url={shareUrl} anny={anny}/>
              </div>
            </div>
            <div className="buttonRight">
              <div className="buttonCell" style={{height: "40px"}}>
                <a href={"http://place.map.kakao.com/"+placeId}>
                  <img src={Kakao} alt="카카오지도정보버튼" width={30} />
                </a>
              </div>
              <div className="buttonCell" style={{height: "40px"}}>
                <a
                  href={  
                    "https://map.naver.com/p/search/" +
                    location.state?.data.place_name||location.search +
                    "?c=15.00,0,0,0,dh"
                  }
                >
                  <img src={Naver} alt="네이버지도정보버튼" width={30} />
                </a>
              </div>
            </div>
        </div>
          {/* <div className="icons1" >
            <a href={`tel:${location.state.data.phone_number}`}>      
              <Call />
            </a>
            {!dbGoodplace ? <Save onClick={submitPlace} style={{cursor: "pointer"}}/> : 
            <Save style={{fill: "black", cursor: "pointer"}} onClick={deletePlace} />}
            <Share onClick={urlCopy}/>
          </div>
          <div className="icons2">
            <a href={"http://place.map.kakao.com/"+location.state.data.place_id}>
              <img src={Kakao} alt="카카오" />
            </a>
            <a href={"https://map.naver.com/p/search/"+location.state.data.place_name+"?c=15.00,0,0,0,dh"}>
              <img src={Naver} alt="네이버" />
            </a>
          </div> */}
        </div>
      </div>
    </div>
    :
    <div>
      <div className="위"></div>

      <div className="sideBar">
        <div className="sideController">
          <hr />
        </div>
        <div className="sideHeader">
          <div className="sideHeader-left">
            <div className="siderHeader-content">
              <p className="placeName" onClick={toDetail} style={{cursor:"pointer", color: "#49bdcc"}}>{location.state.data.place_name}</p>
              <p className="placeAddress">{location.state.data.road_address_name}</p>
            </div>
            <div className="placeSaveBtn" style={{display:"flex", justifyContent:"flex-start",paddingLeft: "20px"}}>
            {
              !dbGoodplace ?
              <div style={{backgroundColor:"#92DCE5", borderRadius:"10px", width:"160px", height:"50px", color:"white", fontWeight:"600", display:"flex", alignItems:"center", justifyContent:"center", boxShadow: "0px 0px 5px rgba(0, 0, 0, 0.2)", cursor:"pointer"}} onClick={submitPlace}>&nbsp;&nbsp;저장하기&nbsp;<SaveWhite></SaveWhite></div>
              // <img src={submit} alt="음식점저장하기" onClick={submitPlace}/>
              :
              <div style={{backgroundColor:"#92DCE5", borderRadius:"10px", width:"160px", height:"50px", color:"white", fontWeight:"600", display:"flex", alignItems:"center", justifyContent:"center", boxShadow: "0px 0px 5px rgba(0, 0, 0, 0.2)", cursor:"pointer"}} onClick={deletePlace}>&nbsp;&nbsp;저장완료&nbsp;<SaveWhite style={{fill:"white"}}></SaveWhite></div>
              // <img src={submitsuccess} alt="저장완료" />
            }
            
            <Col xs={12} style={{position:"absolute", left:"25%", width:"50%"}}>
              <Toast onClose={() => setShow(false)} show={show} delay={3000} autohide >
                <Toast.Body onClick={()=> setShow(false)} style={{ borderRadius:"5px"}}>저장이 완료되었습니다!</Toast.Body>
              </Toast>
            </Col>

            {/* <ToastModal isShow={isShow}/> */}
          </div>
          <div className="profile-wrapper" style={{overflowX: "auto"}}>
            {/* <ProfileImages placeId={placeId}/> */}
          </div>
          </div>
          <div className="placeImage">
            <div className="image-wrapper">
              {
                shareData[2]&&shareData[2]!=="NA"? <img src={shareData[2]}/> : <img src={DefaultImg} alt="gray" style={{background: "#f9f9f9"}} />
              }
              
            </div>
            
            {/* <img src={DefaultImg} alt="gray" />
            <img src={DefaultImg} alt="gray" /> */}
          </div>
        </div>
      </div>
          <br />
          {/* <div className="profileImages" style={{height:'50px'}}>
            <ProfileImages />
          </div> */}
      </div>
      }
    </div>
  );
};

export default Place;