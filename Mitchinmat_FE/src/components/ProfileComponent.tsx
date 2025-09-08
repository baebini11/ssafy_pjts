import React from 'react';
import { Link, useLocation } from "react-router-dom";
import styled from 'styled-components';
import Right from '@/assets/icons/right.svg?react'

interface Props {
    profile: any;
}

const ProfileComponent: React.FC<Props> = ({ profile }) => {
    const location = useLocation();
    const isMyPage = location.pathname === "/my";
    return (
        <>
        {isMyPage? <MyPageProfileWrapper>
            <ProfileImage>
                <img src={profile.profile_image} alt="Profile" />
            </ProfileImage>
            <ProfileInfo>
                <Username>{profile.username}</Username>
                <GoodPlaceCount> 등록한 맛집개수 {profile.good_place_count}</GoodPlaceCount>
            </ProfileInfo>
            {/* 빈 칸( 화살표를 끝으로 가게) , 나중에 DM자리*/}
            <ProfileBlank></ProfileBlank> 
            {/* {!isMyPage && <FriendDetailLink to={`/friend/${profile.friend_id}`} state={{ user_id: profile.friend_id, username: profile.username }}><Right /></FriendDetailLink>} */}
        </MyPageProfileWrapper> : <ProfileWrapper to={`/friends/${profile.friend_id}`} 
        state={{ user_id: profile.friend_id, username: profile.username, view_status: profile.view_status}} >
            <ProfileImage>
                <img src={profile.profile_image} alt="Profile" />
            </ProfileImage>
            <ProfileInfo>
                <Username>{profile.username}</Username>
                <GoodPlaceCount> 등록한 맛집개수 {profile.good_place_count}</GoodPlaceCount>
            </ProfileInfo>
            {/* 빈 칸( 화살표를 끝으로 가게) , 나중에 DM자리*/}
            <ProfileBlank></ProfileBlank> 
            {/* {!isMyPage && <FriendDetailLink to={`/friend/${profile.friend_id}`} state={{ user_id: profile.friend_id, username: profile.username }}><Right /></FriendDetailLink>} */}
        </ProfileWrapper>}
        
        </>
    );
};

export default ProfileComponent;
const MyPageProfileWrapper = styled.div`
    width : 100%;
    display: flex;
    align-items: center;
    padding: 20px;
    border-bottom: 1px solid #e0e0e0;
    background-color: #fff;
    text-decoration: none;
`;
const ProfileWrapper = styled(Link)`
    width : 100%;
    display: flex;
    align-items: center;
    padding: 10px 20px 10px 20px;
    // border-bottom: 1px solid #e0e0e0;
    background-color: #fff;
    text-decoration: none;
`;

const ProfileImage = styled.div`
    margin-right: 20px;
    img {
        width: 42px;
        height: 42px;
        border-radius: 50%;
        object-fit: cover;
    }
`;

const ProfileInfo = styled.div`
    width: 60%;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
`;

const ProfileBlank = styled.div`
    width: 30%
`;

const Username = styled.h3`
    margin: 0;
    font-size: 0.85rem;
    font-weight: bold;
    color: #333;
`;

const GoodPlaceCount = styled.h5`
    margin: 5px 0 0 0px;
    font-size: 0.75rem;
    color: #777;
`;

const FriendDetailLink = styled(Link)`
    text-decoration: none;
    color: #3498db;
    font-size: 1.5rem;
    margin-left: 10px;

    &:hover {
        color: #2980b9;
    }
`;
