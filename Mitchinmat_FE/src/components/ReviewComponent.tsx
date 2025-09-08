import React, { useEffect, useState } from 'react';
import "../css/ReviewComponent.css"
import { Link } from 'react-router-dom';
import { useAppSelector } from '@/store/hook';
import default_user_image from '@/assets/default_profile.jpg'

interface Props {
    image: string;
    name:string;
    userId:string;
    content:string;
    modifiedDate:string;
  }

const ReviewComponent: React.FC<Props> = ({image,name,userId,content,modifiedDate}) => {

    const [timeAgo, setTimeAgo] = useState('');
    const [url,setUrl] = useState(`/friends/${userId}`)
    const myId = useAppSelector((state) => state.auth.userid)
  useEffect(() => {
      const timeElapsed = Math.floor((new Date() - new Date(modifiedDate)) / 1000);

      if (timeElapsed < 60) {
        setTimeAgo(`방금 전`);
      } else if (timeElapsed < (60 * 60)) {
        const minutes = Math.floor(timeElapsed / 60);
        setTimeAgo(`${minutes}분 전`);
      } else if (timeElapsed < (60 * 60 * 24)) {
        const hours = Math.floor(timeElapsed / (60 * 60));
        setTimeAgo(`${hours}시간 전`);
      } else if (timeElapsed < (60 * 60 * 24 * 7)) {
        const days = Math.floor(timeElapsed / (60 * 60 * 24));
        setTimeAgo(`${days}일 전`);
      } else {
        const date = new Date(modifiedDate).toISOString().slice(0, 10);
        setTimeAgo(date);
      }
  }, []); // modifiedDate가 변경될 때마다 재실행

    useEffect(()=> {
        if(myId === userId){
            setUrl("/my")
        }
    },[])

    return (
        <div className='reviewComponent'>
            {userId ? <Link to={url} state={{ user_id:userId, username:name, path:"placeDetail" }} style={{position: "relative"}}>
                {image ? <img src={image} alt="Friend" className="user"/> :
                <img src={default_user_image} alt="Friend" className="user"/>}
            </Link> : 
            <div style={{position: "relative"}}>
                {image ? <img src={image} alt="Friend" className="user"/> :
                <img src={default_user_image} alt="Friend" className="user"/>}
            </div>
            }
            <div className='reviewContent'>
                <div style={{display: "flex", gap: "5px", alignItems: "flex-end"}}>
                    <div style={{fontSize: "13px", fontWeight:"800"}}>{name}</div>
                    <div style={{fontSize: "12px", color:"#999"}}>{timeAgo}</div>
                </div>
                <div style={{textAlign:"left", width:"270px", maxWidth:"270px",fontWeight: "500", fontSize: "12px",wordBreak:"break-all"}}>{content}</div>
            </div>
        </div>
    );
};

export default ReviewComponent;