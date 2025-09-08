import React, { useEffect, useState } from "react";
import styled from "styled-components";
import axios from "axios";
import { useAppDispatch, useAppSelector } from "@/store/hook";
import Navbar from "../../components/NavComponent";
import ProfileComponent from "../../components/ProfileComponent";
import PlaceComponent from "../../components/PlaceComponent";
import { hostname, refreshToken } from "@/Template";
import MapIcon from "@/assets/icons/map-white.svg?react"
import "../../css/My.css";
import Add from "../../assets/icons/add.svg?react"
import { redirect, useNavigate } from "react-router-dom";
import { register } from "module";

const My = () => {
  const id = '-1';
  const token = useAppSelector((state) => state.auth.token);
  const mylist = useAppSelector((state) => state.auth.mylist) ?? [];
  const dispatch = useAppDispatch();
  const [myList, setMyList] = useState([]);
  const [profile, setProfile] = useState({});
  const anny = useAppSelector((state) => state.auth.anny)
  const [isLoading, setLoading] = useState(true)
  const navigate = useNavigate();
  const [mapHeight, setMapHeight] = useState('100%');

  const goMap = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    e.preventDefault()
    navigate(`/`, { state : {id: 0, isactive: true, isMy:true, isList: true}});
  }

  useEffect(() => {
    if(!anny){
      axios.get(`${hostname}/api/user/info`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })
      .then(res => {
        setProfile(res.data.data);
        setLoading(false)
      })
      .catch(err => {
        alert('세션 만료. 재로그인 합니다.'+err.data)
        navigate('/redirect')
        console.log(err);
      });
    } else {
      navigate('/NOTFOUND')
    }
  }, [anny]);

  useEffect(() => {
    axios.get(`${hostname}/api/good-place/my-list`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
    .then(res => {
      const sortedPlaces = res.data.data.sort((a: { created_date: string | number | Date; }, b: { created_date: string | number | Date; }) => {
        return new Date(b.created_date).getTime() - new Date(a.created_date).getTime();
      })
      setMyList(sortedPlaces)
      // console.log(res.data.data);
    })
    .catch(err => {
      console.log(err);
      navigate('/redirect')
    });
  }, [token]);

  useEffect(() => {
    const calculateHeight = () => {
      const viewportHeight = window.innerHeight;
      const navbarHeight = 60; // Navbar의 높이
      const newHeight = viewportHeight - navbarHeight;
      setMapHeight(`${newHeight}px`);
    };

    calculateHeight();
    window.addEventListener('resize', calculateHeight);

    return () => window.removeEventListener('resize', calculateHeight);
  }, []);

  const moveRegister = () => {
    navigate("/register", {state: {register: true}})
  }

  return (
    <div>
      {isLoading && <div style={{height: mapHeight}}>
      </div>}
      {!isLoading && <Container>
          <Content>
            {/* <ProfileComponent profile={profile} /> */}
            <ListHeader>
            <div style={{display: 'flex', flexDirection: 'column', alignItems: 'flex-start'}}>
              <div>나의 맛집 리스트</div>
              <div className="goodplaceCount">등록한 맛집 수: {myList.length}</div>
            </div>
            <MapIcontag onClick={goMap}>
              <MapIcon />
            </MapIcontag>
            </ListHeader>
            { myList.length > 0?
              <PlaceList>
                {myList.map((info, index) => (
                  <PlaceComponent key={index} info={info} isactive={true} list={mylist} isMy={true}/>
                ))}
                <br /><br /><br />
              </PlaceList>:<div className="placeListBody"><div className="defaultPlaceList" onClick={moveRegister}><div><div>맛집을 등록해주세요</div><div><Add></Add></div></div></div></div>
            }
            <StyledLink href="https://emphasized-fact-bfb.notion.site/ded2d6a9453b4e3c96f1bc6cdef33730?pvs=4">개인정보처리방침</StyledLink>
            <br /><br /><br />

          </Content> 
        </Container>}
    </div>
  )
};

export default My;

const Container = styled.div`
  display: flex;
  justify-content: center;
  width: 100%;
  background-color: #f9f9f9;
  height: ${window.innerHeight}px;
`;

const Content = styled.div`
  width: 100%;
  height: 90%;
  display: flex;
  flex-direction: column;
  align-items: center;
  background-color: #F5F7FA;
  padding: 20px;
  padding-top: 40px;
  overflow: auto;
`;

const PlaceList = styled.div`
  width: 100%;
  display: flex;
  flex-direction: column;
`;

const ListHeader = styled.div`
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: flex-start;
  width: 100%;
  margin-top: 10px;
  margin-bottom: 10px;
  padding-bottom: 10px;


  div {
    font-size: 1.2rem;
    font-weight: bold;
    color: #333;
  }
    .goodplaceCount {
      font-size: 0.75rem;
      font-weight: 500;
      color: #999;
    }
`;

const StyledLink = styled.a`
  color: rgb(65, 105, 225);
`;

const MapIcontag = styled.div`
box-sizing: border-box;
appearance: none;
background: #92DCE5;
border-radius: 0.2em;
width: 40px;
height: 40px;
cursor: pointer;
align-self: end;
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
`;