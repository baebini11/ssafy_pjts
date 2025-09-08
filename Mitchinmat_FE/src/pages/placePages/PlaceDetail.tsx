import React, { useEffect, useState } from "react";
import "../../css/PlaceDetail.css";
import ProfileImages from "../../components/ProfileImagesComponent";
import Naver from "../../assets/icons/naver-icon.svg";
import Kakao from "../../assets/icons/kakao-icon.svg";
import Img2 from "../../assets//icons/default-img2.svg";
import ShareComponent from "@/components/ShareComponent";
import Call from "../../assets/icons/call.svg?react";
import CustomCall from "../../assets/icons/custom_call.svg?react";
import Save from "../../assets/icons/custom_save.svg?react";
import Position from "../../assets/icons/position.svg";
import Left from "../../assets/icons/left-large.svg";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { useAppDispatch, useAppSelector } from "@/store/hook";
import { refreshMylist } from "@/store/store";
import LoginComponent from "@/components/LoginComponent";
import { hostname, refreshToken } from "@/Template";
import ReviewComponent from "@/components/ReviewComponent";

const PlaceDetail = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const token = useAppSelector((state) => state.auth.token);
  const mylist = useAppSelector((state) => state.auth.mylist);
  const anny = useAppSelector((state) => state.auth.anny)
  // const [userId, setUserId] = useState(0);
  const [isClicked, setIsClicked] = useState(false);
  const [placeInfo, setPlaceinfo] = useState(false);
  const [loadInfo, setLoad] = useState(false);
  const [memoContent, setMemoContent] = useState("");
  const [inputCnt, setInputCnt] = useState(0);
  const [dbGoodplace, setDbgoodplace] = useState(false);
  // const [isLoading, setLoading] = useState(true);
  const dispatch = useAppDispatch();
  const [loginpage, setLoginpage] = useState(false);
  const[isHoveredSaveButton, setIsHoveredSaveButton] = useState(false);
  const [isMemoSelected, setIsMemoSelected] = useState(false);
  const [comments, setComments] = useState([]);
  const { id } = useParams();
  const [isWrite, setWrite] = useState(false);
  const [review,setReview] = useState("");

  useEffect(() => {
    if (!anny) {
      mylist?.some((data) => {
        if (data.place_id === Number(id)) {
          setDbgoodplace(true);
          return true;
        } else {
          setDbgoodplace(false);
        }
      });
    }
  }, [])


  const toggleLogin = () => {
    setLoginpage(!loginpage)
  };

  const setMemo = (data: React.SetStateAction<string>) => {
    setMemoContent(data)
    setInputCnt(data.length)
  }
  const modalChange = () => {
    setWrite(!isWrite)
  }

  const reviewWtire = () => {
    axios.post(`${hostname}/api/comments/place/${placeInfo.place_id}`,{
      content: review
    },{
      headers: { Authorization: `Bearer ${token}` },
    }).then((res)=>{
      alert("리뷰 작성이 완료되었습니다.")
      modalChange()
      setReview("")
    })
  }

  const handleClick = () => {
    navigate(-1);
    // return null;
  };
  
  // BackHandler.addEventListener('hardwareBackPress', handleClick
  // );
  
  // 음식점 정보받기( url 포함)
  useEffect(() => {
    if (isNaN(id)) navigate('/NOTFOUND')
    else {
      axios
        .get(`${hostname}/api/place/${id}`,  {
          headers: { Authorization: `Bearer ${token}` }
        })
        .then((res) => {
          if (res.data.data) {
            setPlaceinfo(res.data.data);
            if(!anny) {
              axios.get(
                `${hostname}/api/good-place/${id}`,
                {
                  headers: { Authorization: `Bearer ${token}` },
                }
              )
                .then(res => {
                  setMemoContent(res.data.data.memo);
                  setInputCnt(res.data.data.memo.length)
                  const sortedByCommentAsc = res.data.data.comments.sort((a, b) => b.modified_date - a.modified_date);
                  // console.log(sortedByCommentAsc)
                  setComments(sortedByCommentAsc)
                })
                .catch(err => {
                  console.log(err)
                })
            }
          } else {
            navigate('/NOTFOUND')
          }
          setLoad(true)
        })
        .catch((err) => {
          console.log(err);
        });
    }
  }, [id,isWrite]);

  const handleToggle = () => {
    setIsClicked(!isClicked);
  };

  //전화번호 복사
  const handleCopy = () => {
    navigator.clipboard.writeText(placeInfo.phone).then(
      () => {
        // alert("전화번호가 복사되었습니다.");
      },
      () => {
        // alert("복사에 실패했습니다.");
      }
    );
  };

  // 음식점 등록
  const submitPlace = async () => {
    if (anny) {
      toggleLogin()
    } else {
      try {
        let placeId = id;
        await axios.post(
          `${hostname}/api/good-place`,
          {
            place_id: placeId,
            memo: "",
            custom_tag: "",
            public_status: true
          },
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
  
        if (token) {
          dispatch(refreshMylist());
        }
        setDbgoodplace(true);
      } catch (error) {
        console.log(error);
        refreshToken(error, dispatch)
      }
    }
  };

  // 음식점 삭제
  const deletePlace = () => {
    if (anny) {
      toggleLogin()
    } else {
      axios
        .delete(`${hostname}/api/good-place/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        .then((res) => {
          console.log("삭제완료!");
          dispatch(refreshMylist());
          setMemoContent('')
          setDbgoodplace(false);
          setMemoContent("");
        })
        .catch((err) => {
          console.log(err); 
          refreshToken(err, dispatch)
        });
    }
  };
  // console.log(placeInfo.categories)

  const modifyMemo = () => {
    axios
      .patch(
        `${hostname}/api/good-place/${id}`,
        { memo: memoContent, custom_tag: "string" },
        { headers: { Authorization: `Bearer ${token}` } }
      )
      .then((res) => {
        console.log("메모 수정");
        alert('메모수정이 완료되었습니다.')
      })
      .catch((err) => {
        console.log(err);
      });
  };
  return (
    <div className="placeDetail" style={{ overflow: "auto", height: "100vh" }}>
      {/* style={{overflow:"auto", height:"100vh"}} */}
      {loginpage&&<LoginComponent />}
      {placeInfo && (
        <div>
          <img
            src={Left}
            alt="left"
            onClick={handleClick}
            className="detailBack"
          />
              <div className="mainImage">
                {placeInfo.place_url_response.image_url&&placeInfo.place_url_response.image_url!=="NA" ? (
                  <img src={placeInfo.place_url_response.image_url} alt="img" />
                ) : (
                  <img src={Img2} alt="img" style={{background: "#f9f9f9"}} />
                )}
                  </div>
            <div className="headerInfo">
              <div className="placeInfo">
                <div className="place-content-wrapper">
                  <span className="placeTitle">{placeInfo.place_name}</span>
                  {/* <span>200m</span> */}
                </div>
                <div className="tags-wrapper">
                  {placeInfo.categories.slice(1).map((item: any) => (
                    <div key={item.level}>#{item.name}</div>
                  ))}
                </div>
              </div>
          </div>
          <div className="placeDetailBody">
            <div className="functionsDiv">
              <div className="buttonLeft">
                <div className="buttonCell">
                  <a href={`tel:${placeInfo.phone}`}>
                    <div className="functionButton">
                      <CustomCall width={40} />
                    </div>
                  </a>
                </div>
                <div className="buttonCell">
                  <div className="functionButton">
                    {!dbGoodplace ? (
                      <Save onClick={submitPlace} width={40} />
                    ) : (
                      <Save
                        style={{ fill: "#6FCAD5" }}
                        onClick={deletePlace}
                        width={40}
                      />
                    )}
                  </div>
                </div>
                {/* <div className="buttonCell">
                  <div className="functionButton" onClick={urlCopy}>
                    <Share width={40} />
                  </div>
                </div> */}
                <ShareComponent page="detail" text={placeInfo.place_name} url={window.document.location.href} anny={anny}/>
              </div>
              <div className="buttonRight">
                <div className="buttonCell">
                  <a href={placeInfo.place_url_response.place_url}>
                    <img src={Kakao} alt="카카오지도정보버튼" width={30} />
                  </a>
                </div>
                <div className="buttonCell">
                  <a
                    href={
                      "https://map.naver.com/p/search/" +
                      placeInfo.place_name +
                      "?c=15.00,0,0,0,dh"
                    }
                  >
                    <img src={Naver} alt="네이버지도정보버튼" width={30} />
                  </a>
                </div>
              </div>
            </div>
            <div className="h-line-big"></div>
            <div className="friendsHeader">맛집을 등록한 친구 목록</div>
            <div style={{overflowX: "hidden"}}>
                <ProfileImages placeId={placeInfo.place_id} />
            </div>
            <div className="h-line-big"></div>
            <div className="bodyInfo">
              <div style={{ display: "flex" }}>
                <img src={Position} alt="call" width={"17px"} />
                <span>&nbsp;&nbsp;{placeInfo.address_name}</span>
              </div>
              {/* 운영시간 */}
              {/* {!isClicked ? (
                <div className="unclicked">
                  <p>17:00에 영업 시작</p>
                  <img
                    src={Down}
                    alt="down"
                    onClick={handleToggle}
                    style={{ cursor: "pointer" }}
                  />
                </div>
              ) : (
                <div className="clicked">
                  <div>
                    <p>월 ~ 토 12:00 ~ 02:00</p>
                    <p>일 휴무일</p>
                    <p>휴게시간 17:00 ~ 19:00</p>
                    <p>라스트오더 01:00</p>
                  </div>
                  <img
                    src={Up}
                    alt="up"
                    onClick={handleToggle}
                    style={{ cursor: "pointer" }}
                  />
                </div>
              )} */}
              
                <div style={{ display: "flex" }}>
                <Call width={17} />
                {placeInfo.phone? (
                  <>
                  <span>&nbsp;&nbsp;{placeInfo.phone}</span>
                  <span
                    onClick={handleCopy}
                    style={{ cursor: "pointer", color: "#49bdcc" }}
                  >
                    &nbsp;&nbsp;복사
                  </span>
                  </>): (<span style={{color: "#c0c0c0"}}>&nbsp;&nbsp;등록된 번호가 없습니다.</span>)
              }
              </div>
            </div>
            <div>
              <div className="memoHeader">
                <span>메모장</span>
                {/* {dbGoodplace ? <img src={Write} alt="" onClick={modifyMemo} style={{cursor:"pointer"}}/>:<img src={Write} alt=""/>} */}
                {(dbGoodplace && (isMemoSelected || isHoveredSaveButton)) ? 
                <div className="activeSave" onClick={modifyMemo} 
                onMouseEnter={() => setIsHoveredSaveButton(true)}
                onMouseLeave={() => setIsHoveredSaveButton(false)}
                >저장</div>
                :
                <div className="inactiveSave"
                onMouseEnter={() => setIsHoveredSaveButton(true)}
                onMouseLeave={() => setIsHoveredSaveButton(false)}
                >저장</div>}
                
              </div>
              {dbGoodplace ? 
                <textarea
                name="memo"
                id="memo"
                className={isMemoSelected ? "memoBold" : ""}
                value={memoContent}
                placeholder={"나만의 메모를 남겨보세요"}
                onChange={(e) => setMemo(e.target.value)}
                onFocus={() => setIsMemoSelected(true)}
                onBlur={() => setIsMemoSelected(false)}
                maxLength={254}
              />
               : 
                <textarea
                  name="memo"
                  id="memo"
                  value={''}
                  className="inactiveSave"
                  placeholder={"맛집을 저장하고 메모를 작성해보세요"}
                  readOnly
                  disabled
                  maxLength={254}
                />
              }
            </div>
            <div style={{display: "flex", justifyContent: "flex-end",marginBottom: "20px", marginRight: "20px", fontSize: "12px", color: "#aaaaaa"}}>
              {inputCnt} / 255자
            </div>
          </div>
          <div className="h-line-big"></div>
          <div className="review">
            <div className="reviewHeader"><div>리뷰</div>{dbGoodplace ? <div className="reviewWrite" onClick={modalChange}>작성하기</div> : null}</div>
            <div className="reviewContents">
              {!dbGoodplace ? <>맛집 등록 후 리뷰 작성이 가능합니다. <br /></> : null}
            {comments.length> 0? comments.map((el, index:any) => (
              <ReviewComponent key={index} image={el.profile_image} name={el.user_name} userId={el.user_id} content={el.content} modifiedDate={el.modified_date}/>
            )): (<>첫 리뷰어가 되어주세요!</>)
          }
          </div>
          </div>
          <br /><br /><br /><br />
          
        </div>

      )}

      {/* <Sharing placeId={1}/> */}
      {isWrite ? <div className="reviewWriteModal" onClick={modalChange}>
        <div onClick={(e)=>e.stopPropagation()}>
          <div>리뷰</div>
          <textarea placeholder="맛집에 대한 생각을 적어주세요."
              value={review}
              onChange={(e) => setReview(e.target.value)}
              maxLength={254}></textarea>
          <div className="reviewWriteBtn"><div onClick={reviewWtire}>입력</div></div>
        </div>
        </div> : <></>}
    </div>
  );
};

export default PlaceDetail;
