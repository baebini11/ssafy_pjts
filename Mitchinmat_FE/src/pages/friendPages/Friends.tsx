import React, { useEffect, useState } from "react";
import axios from "axios";
import Navbar from "../../components/NavComponent";
import { Route, Routes, Link, redirect, useNavigate } from "react-router-dom";
import ProfileComponent from "../../components/ProfileComponent";
import "../../css/Friends.css";
import Sync from "@/assets/icons/autorenew.svg?react";
import { useAppDispatch, useAppSelector } from "@/store/hook";
import { hostname, refreshToken } from "@/Template";
import styled from "styled-components";

export default function Friends() {
  const id = "-1";
  const token = useAppSelector((state) => state.auth.token);
  const anny = useAppSelector((state) => state.auth.anny)
  const [friendList, setFriendList] = useState([]);
  const [isLoading, setLoading] = useState(true)
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const [mapHeight, setMapHeight] = useState('100%');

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

  useEffect(() => {
    if(!anny){
      axios.get(`${hostname}/api/friend/list`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })
      .then(res => {
        const friends = res.data.data.friend_list.map((friendDetail: { friend_id: any; username: any; profile_image: any; good_place_count: any; }) => ({
          friend_id: friendDetail.friend_id,
          username: friendDetail.username,
          profile_image: friendDetail.profile_image,
          good_place_count: friendDetail.good_place_count,
          view_status: friendDetail.view_status
        }));
        setFriendList(friends);
        setLoading(false)
      })
      .catch(err => {
        console.log(err)
      });
    } else {
      navigate('/NOTFOUND')
    }
  }, [token, anny]);

  const syncFriends = async () => {
    axios
      .get(`${hostname}/api/user/friend-list-scope`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })
      .then(res => {
        if(!res.data.data){
          alert('권한을 재설정해야합니다. 설정 로그인 페이지로 이동합니다.')
          window.location.replace('https://app.mitchinmat.com/oauth2/authorization/kakao?redirect_url=https://app.mitchinmat.com/redirect/&scope=friends')
        } else {
          axios
            .get(`${hostname}/api/friend/sync`, {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            })
            .then((res) => {
              console.log("동기화 완료")
              alert("동기화가 완료되었습니다.")
              axios.get(`${hostname}/api/friend/sync-friend-of-friend`, {
                headers: {
                  Authorization: `Bearer ${token}`
                }
              })
              .then(res => {
                console.log('친구의 친구 동기화')
              })
              .catch(err => {
                console.log(err)
              })
                .then(() => {location.reload()})
            })
        };

        })
        .catch(err => {
          console.log(err)
          alert('세션 만료. 재로그인 합니다.'+err.data)
          navigate('/redirect')
        })
      }

  return (
    <div style={{ justifyContent: "center", height: mapHeight, overflow: "auto" }}>
      {!isLoading && <div style={{ width: "100wh", height: "90%" }}>
        <div className="FriendHeader">
          <span>친구</span>
          {!anny ?
              <SyncFriends onClick={syncFriends} style={{display:"flex", alignItems:"center", cursor:"pointer"}}>
              <div style={{ display: "flex", alignItems: "center", }}>
                <Sync className="syncHover"></Sync>
              </div>
            </SyncFriends>
            :
            <div>

            </div>
          }
          
        </div>
        <div className="h-line-big"></div>
        <div className="FriendList">
          {friendList.map((profile, index) => (
            <ProfileComponent key={index} profile={profile} />
          ))}
        </div>
      </div>}
      <br />
      <br />
      <br />
    </div>
  );
}

const SyncFriends = styled.div`
box-sizing: border-box;
appearance: none;
background: #92DCE5;
// background-color: transparent;
// border: 2px solid #92DCE5;
border-radius: 0.2em;
cursor: pointer;
display: flex;
align-self: center;
line-height: 1;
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
display: flex;
align-items: center;
`;