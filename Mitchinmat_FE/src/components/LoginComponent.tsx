import { useState } from "react";
import Modal from "react-bootstrap/Modal";
import Logo from "../assets/logo.png";
import KakaoLogo from "../assets/kakao.png";
import "../css/LoginModal.css";
import { hostname } from "@/Template";


function Example() {
  const [show, setShow] = useState(true);
  const handleClose = () => setShow(false);

  return (
    <>
      <Modal show={show} style={{margin:"50px 0px 0px 0px"}}>
        <Modal.Header closeButton onClick={handleClose}>
          <Modal.Title></Modal.Title>
        </Modal.Header>
        <Modal.Body style={{display:"flex", flexDirection:"column", justifyContent:"center", alignItems:"center",height:"250px"}}>
          <div><img src={Logo} width={120}/></div>
          <div id="modal-body">
            <div>간편하게 로그인하고<br/>다양한 서비스를 이용해보세요.</div>
          </div>  
          <div>
            <a id="modal-login" href={`${hostname}/oauth2/authorization/kakao?redirect_url=${import.meta.env.VITE_REDIRECT_URL}/redirect/&scope=friends`}>
            <img src={KakaoLogo} width={24}/>
                카카오로 시작하기
            </a>
          </div>
        </Modal.Body>
      </Modal>
    </>
  );
}

export default Example;
