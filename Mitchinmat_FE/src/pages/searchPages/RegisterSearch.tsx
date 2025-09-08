import React from 'react';
import Search from './Search';
import { useLocation } from 'react-router-dom';

const RegisterSearch = () => {

    const location = useLocation();

    return (
        <div>
            <Search id={'-3'}/>
            <div style={{display: "flex",padding:"20px"}}>
                <div style={{marginTop: "15vh",background: "#E0F4F6", padding: "20px", width: "100%", height: "fit-content", borderRadius: "10px"}}>
                    <div style={{fontSize: "18px", fontWeight: "600", marginBottom: "10px"}}>📢음식점을 검색하여 맛집으로<br/>등록하기 위한 페이지 입니다.📢</div>
                    <div>
                        음식점을 검색 후, 맛집을 <b>등록</b>해주세요.
                    </div>
                </div>
            </div>
        </div>
        
    );
};

export default RegisterSearch;