import styled from '@emotion/styled';
import '../../css/Searchresult.css';
import { useLocation, useNavigate } from 'react-router-dom';
import { Key, useEffect, useState } from 'react';
import axios from 'axios';
import { hostname } from '@/Template';
import { useAppSelector } from '@/store/hook';
import PlaceSearchedComponentDB from '@/components/PlaceSearchedComponentDB';

const Searchresult = (value:any) => {
    const location = useLocation()
    const token = useAppSelector(state => state.auth.token);
    const curX = useAppSelector(state => state.auth.curX);
    const curY = useAppSelector(state => state.auth.curY);
    const navigate = useNavigate();

    const [data,setData] = useState()
    const registerMove = () => {    
        navigate('/register', { state: { register: true, inputValue: value.value } });
    }

    useEffect(() => {
        if(location.pathname !== "/register"){  
            axios.get(`${hostname}/api/elastic-search/query/`+value.value+`/`+curY+`/`+curX,
                { headers: { Authorization: `Bearer ${token}` } }
            ).then((res)=> {
                setData(res.data.data)
            })
        }
    },[value.value]);
    
    return (
        <>  
            {data ? <div className='search-results' style={{ height: '100vh', overflow: 'auto'}}>
                <div className='search-list' style={{marginTop:"50px"}}>
                    {data.length ? <div style={{textAlign: "center", padding: "20px", marginTop: "60px", marginBottom: "30px", background: "#F5F7FA", borderRadius: "10px",width: "90%"}}><div>원하시는 맛집이 없으신가요?<br/>직접 맛집을 등록해보세요!</div><div style={{cursor: "pointer", color: "#49bdcc", fontWeight: "600"}} onClick={registerMove}>맛집 등록하러 가기</div></div> : <></>}
                    {data.length > 0 ? 
                            data.map((item, index: Key | null | undefined) => {
                                return <PlaceSearchedComponentDB key={index} data={item} setIsFocused={value.setIsFocused} />
                    })
                    :
                
                <div style={{textAlign: "center", padding: "20px", marginTop:"60px", marginBottom: "30px", background: "#F5F7FA", borderRadius: "10px",width: "90%", height: "fit-content"}}><div>원하시는 맛집이 없으신가요?<br/>직접 맛집을 등록해보세요!</div><div style={{cursor: "pointer", color: "#49bdcc", fontWeight: "600"}} onClick={registerMove}>맛집 등록하러 가기</div></div>
                    }
                    
                </div>
                </div>
                : 
                <div className="search-results" style={{display: "flex", justifyContent: "center"}}>
            
                {!location.state?.register && 
                <div style={{textAlign: "center", padding: "20px", marginTop:"110px", marginBottom: "30px", background: "#F5F7FA", borderRadius: "10px",width: "90%", height: "fit-content"}}><div>원하시는 맛집이 없으신가요?<br/>직접 맛집을 등록해보세요!</div><div style={{cursor: "pointer", color: "#49bdcc", fontWeight: "600"}} onClick={registerMove}>맛집 등록하러 가기</div></div>
                }
            </div>
            }
        </>
    );
};

export default Searchresult;
