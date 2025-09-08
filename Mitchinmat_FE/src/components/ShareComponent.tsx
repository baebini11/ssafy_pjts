import React, { useState, useEffect } from "react";
import ShareIcon2 from "@/assets/share.png";
import ShareIcon from "@/assets/icons/custom_share.svg?react";
import { useAppDispatch, useAppSelector } from "@/store/hook";
import LoginComponent from "@/components/LoginComponent"

interface Props {
  page: string; // 어디서 오는지 ( detail, side, map )
  text: string; // 컨텐츠 제목( 가게 이름 or @@@의 지도 )
  url: string; // 전송 링크
  anny: any; // 로그인 없으면 true (true 시 복사 안되게 막음)
}

const Share: React.FC<Props> = ({ page, text, url, anny }) => {
  const [shareSupport, setShareSupport] = useState(""); // 공유 상태 로그
  const [shareData, setShareData] = useState({ title: "", text: "", url: "" });
  const [whatDo, setWhatDo] = useState("noActive");
  const [login, setLogin] = useState(false)
  const username = useAppSelector(state => state.auth.username);
  const token = useAppSelector((state) => state.auth.token);
  const dispatch = useAppDispatch();
  
  const toggleLogin = () => {
    setLogin(!login)
  };

  //공유 데이터 설정
  useEffect(() => {
    const fetchUserData = async () => {
      if (page === "map") {
          setShareData({
            title: "믿친맛",
            text: url,
            url: url,
          });

      } else {
        setShareData({
          title: "믿친맛",
          text: url,
          url: url,
        });
      }
    }
    // console.log(shareData)
    if (!anny){
      fetchUserData()
    }
  }, [page, text, url, token, dispatch, anny]);

  // whatDo: 공유 방식 설정
  useEffect(() => {
    if (!anny) {
      if(navigator.platform.includes("iPhone") ||
      navigator.platform.includes("iPad") ||
      navigator.platform.includes("armv") || //모바일 크롬 Linux armv8 (모바일 어플은 Linux aarch64)
      navigator.userAgent.includes("edg") ||
      navigator.userAgent.includes("Edg")){
        setWhatDo("handleShare");
      } else{
        setWhatDo("urlCopy");
      }
      if(navigator.userAgent.includes("mitchinmat")){
        setWhatDo("urlCopy");
      }
    }
  }, [anny]);

  // whatDo에 따른 함수 실행
  const handleClick = () => {
    if (whatDo === "handleShare") {
      handleShare();
    } else if (whatDo === "noActive") {
      noActive();
    } else if (whatDo === "urlCopy") {
      urlCopy();
    }
  };

  // 공유 방식1: WebShare API
  const handleShare = async () => {
    try {
      await navigator.share(shareData);
      setShareSupport("공유 성공");
    } catch (err) {
      setShareSupport(`Error: ${err.message}`);
      console.log(`Error: ${err.message}`);
    }
  };

  // 공유 방식2: url copy
  const urlCopy = () => {
    navigator.clipboard.writeText(url).then(
      () => {
        alert("주소가 복사되었습니다.");
      },
      () => {
        alert("주소 복사에 실패했습니다.");
      }
    );
  };

  // 로그인 안했으면(anny: true)
  const noActive = () => {
    toggleLogin()
    alert("로그인이 필요합니다.");
  };

  useEffect(()=>{
   
  },[login])

  let content;
  switch (page) {
    case "detail":
      content = (
        <div className="buttonCell">
          <div className="functionButton" onClick={handleClick}>
            <ShareIcon width={40} />
          </div>
        </div>
      );
      break;
    case "side":
      content = (
        <div>
          <ShareIcon width={40} onClick={handleClick} />
        </div>
      );
      break;
    case "map":
      content = (
        <div>
          <img
            src={ShareIcon2}
            alt="share"
            onClick={handleClick}
            style={{
              width: "57px",
              height: "57px",
              position: "absolute",
              right: "10px",
              top: "calc(7vh + 120px)",
              zIndex: 800,
              cursor: "pointer",
            }}
          >
          </img>
        </div>
      );
      break;
    default:
      content = null;
  }

  // return (<div>{login ?? <LoginComponent />}{content}</div>);
  return (<div><div>{content}</div>
    {login? <LoginComponent /> : <></>}</div>);
};

export default Share;
