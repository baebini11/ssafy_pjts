import { useState, useEffect } from "react";
import axios from "axios";
import { hostname } from "@/Template";
import { useAppSelector } from "@/store/hook";
import User from "../assets/icons/user.svg?react"

// import User from "../assets/default_profile.jpg";
import "../css/ProfileImagesComponent.css";
import { Link, Navigate } from "react-router-dom";

interface Props {
  placeId: number;
}

interface Friend {
  [x: string]: any;
  profile_image: string;
  user_id: number;
  username: string;
}

const ProfileImagesComponent: React.FC<Props> = ({ placeId }) => {
  const [placeFriendList, setPlaceFriendList] = useState<Friend[]>([]);
  const [isLoad, setLoad] = useState(false);
  const [profileImages, setProfileImages] = useState<string[]>([]);
  const token = useAppSelector(state => state.auth.token);
  const anny = useAppSelector(state => state.auth.anny)
  // const defaultImage = User;

  useEffect(() => {
    if(!anny){
      axios.get(`${hostname}/api/place/${placeId}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      .then(res => {
        if(res.data.data){
          fetchData();
        }})
      .catch(err =>[
        console.log(err)
      ])

    const fetchData = async () => {
      try {
        const res = await axios.get(`${hostname}/api/good-place/${placeId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        // console.log(res.data.data)
        setPlaceFriendList(res.data.data.friend_list.map((item: { profile_image: string; user_id: number, username: string}) => item));
        setLoad(true);
      } catch (err) {
        console.log(err);
      }
    };
  
    }
  }, [placeId, token]);

  useEffect(() => {
    if (isLoad) {
      setProfileImages([]);
      const friendNumber = placeFriendList.length;
      // const newProfileImages = [defaultImage, defaultImage, defaultImage];
      // console.log(placeFriendList)
      // const newProfileImages = placeFriendList;
      // if (friendNumber > 0) {
      //   newProfileImages[0] = placeFriendList[friendNumber - 1].profile_image;
      // }
      // if (friendNumber > 1) {
      //   newProfileImages[1] = placeFriendList[friendNumber - 2].profile_image;
      // }
      // if (friendNumber > 2) {
      //   newProfileImages[2] = placeFriendList[friendNumber - 3].profile_image;
      // }
      // setProfileImages(newProfileImages);
    }
  }, [isLoad, placeFriendList]);
  // console.log(placeFriendList);

  return (
    <>
      {isLoad && (
        <div className="profileImages">
          {placeFriendList.length > 0 ? (
            <div style={{padding: "10px 0px 10px 20px", display: "flex", gap:"10px"}}>{
            placeFriendList.map((el, index) => (
              <Link key={index} to={`/friends/${el.user_id}`} state={{ user_id:el.user_id, username:el.username, path:"placeDetail" }} style={{position: "relative"}}>
                <div style={{position: "absolute", fontSize: "10px", padding: "3px", left: "1px",bottom: "-20px",color: "#464646", fontWeight:"500"}}>{el.username}</div><img key={el.user_id} src={el.profile_image} alt="Friend" className="user"/>
                </Link> 
          ))}</div>
        ) : (<div></div>)
        }
        
        </div> 
      )}
    </>
  );
};

export default ProfileImagesComponent;
