import React, { useEffect, useState } from "react";
import axios from "axios";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import styled from 'styled-components';
import IMG from '../assets/placeId1.jpg';
import Right from '@/assets/icons/right.svg?react'
import { hostname } from "@/Template";
import { useAppDispatch, useAppSelector } from "@/store/hook";
import { refreshMylist } from "@/store/store";
import StatusToggleComponent from "@/components/StatusToggleComponent";

interface Props {
  info: any;
  isactive: boolean;
  list: Array<any>;
  isMy: boolean;
}

const PlaceComponent: React.FC<Props> = ({ info, isactive, list, isMy }) => {

  const token = useAppSelector((state) => state.auth.token);
  const navigate = useNavigate();
  const location = useLocation()
  const [publicState, setPublicState] = useState<boolean>(info.public_status);
  const isMyPage = location.pathname === "/my";
  const { user_id } = useParams()
  
  const switchHidden = async () => {
    try {
      await axios.patch(
        `${hostname}/api/good-place/${info.place_id}/status`,
        null,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setPublicState(!publicState);
      // console.log("숨김상태 변경");
    } catch (err) {
      console.log(err);
    }
  };

  const handleLinkClick = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    e.stopPropagation();
    navigate(`/places/${info.place_id}`, { state: { id: 0, data: info, place_id: info.place_id, 
      isactive: isactive, list: list, 
      user_id: user_id, 
      username: location.state?.username ? location.state.username : null,
      isMy: isMy
    } });
  };


  return (
    <StyledPlaceComponent onClick={handleLinkClick}>
      <StyledPlaceInfo>
        <StyledInfoHeader>
          <div className="place-name">{info.place_name}</div>
          <div>
            <StyledHidden onClick={(e) => {e.stopPropagation();switchHidden();}}>
              {isMyPage && (
                <div
                  style={{ cursor: "pointer", fontSize: "10px" }}
                >
                  {/* {publicState ? "나에게만 보이기" : "친구에게 보이기"} */}
                  <StatusToggleComponent id={info.place_id} isactive={publicState} onToggle={switchHidden} />
                </div>
              )}
            </StyledHidden>
          </div>
        </StyledInfoHeader>
        <StyledInfoBody>
          <div className="place-address">{info.address_name}</div>
        </StyledInfoBody>
        <StyledInfoFooter>
          <div className="tags">
            {info.category_list.slice(1, 3).map((category: any, index: number) => (
              <StyledTag key={index}>#{category.name}</StyledTag>
            ))}
          </div>
          <p>{info.created_date.split("T")[0] + " 등록"}</p>
        </StyledInfoFooter>
      </StyledPlaceInfo>
    </StyledPlaceComponent>
  );
};

export default PlaceComponent;

const StyledPlaceComponent = styled.div`
  display: flex;
  flex-direction: column;
  text-align: start;
  // border: 1px solid #e0e0e0;
  box-shadow: 0px 0px 5px #e9e9e9;
  border-radius: 10px;
  background-color: #fff;
  text-decoration: none;
  margin-bottom: 10px;
  cursor: pointer;
`;

const StyledPlaceInfo = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 15px;
`;

const StyledInfoHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  > div {
    margin: 0;
    color: #000;
    font-size: 1.15rem;
  }
`;

const StyledInfoBody = styled.div`
  color: #999;
  font-size: 0.75rem;
  margin-top: 3px;
`;

const StyledInfoFooter = styled.div`
  margin-top: 5px;
  display: flex;
  gap: 10px;
  justify-content: space-between;
  align-items: center;
  > .tags{
   display: flex;
   gap: 4px; 
  }
  > p {
    margin: 0px;
    color: #adb5bd;
    font-size: 13px;
  }
`;

const StyledTag = styled.div`
  color: #49bdcc;
  font-size: 0.7rem;
`;

const StyledHidden = styled.div`
  text-decoration: none;
  padding: 5px;

`;