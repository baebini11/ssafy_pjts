import React, { useState } from "react";
import styled from "@emotion/styled";
import FriendIcon from "../assets/icons/friend.svg?react"; 
import MapIcon from "../assets/icons/map.svg?react"; 
import UserIcon from "../assets/icons/user.svg?react"; 
import { NavLink, useNavigate } from "react-router-dom";
import LoginComponent from "@/components/LoginComponent";
import { useAppSelector } from "@/store/hook";

const Nav = styled.nav`
  ${({ theme }) => `
    display: flex;
    flex-direction: row;
    justify-content: start;
    color: ${theme.colors.black};
    font-size: ${theme.fontSizes.xs};
    max-width: 800px;
    z-index: 900;
    width: 100%;
    position: absolute;
    bottom: 0;
    a {
      text-decoration: none; 
      color: black; 
      }
    paddingBottom: env(safe-area-inset-bottom)
  `}
`;

const Navbar: React.FC = () => {
  const token = useAppSelector((state) => state.auth.token);
  const anny = useAppSelector((state) => state.auth.anny)
  const navigate = useNavigate();
  const [loginpage, setLoginpage] = useState(false);

  const toggleLogin = () => {
    setLoginpage(!loginpage)
  };

  const checkTokenAndNavigate = (e: any, path: string) => {
    if (!token||anny) {
      e.preventDefault()
      toggleLogin();
    } else {
      e.preventDefault()
      navigate(path);
    }
  };


  return (
    <>
        <Nav style={{ maxWidth: "800px", height: "10%" }}>
          <NavLink
            className={({ isActive }) =>
              isActive ? "nav-button nav-icon-active" : "nav-button icon"
            }
            to="/friends"
            onClick={(e) => checkTokenAndNavigate(e, "/friends")}
            style={({ isActive }) => ({
              color: isActive ? "#92DCE5" : "",
              borderTop: isActive ? "solid 3px #92DCE5" : "",
            })}
          >
            <FriendIcon />
            <span>친구</span>
          </NavLink>
          <NavLink
            className={({ isActive }) =>
              isActive ? "nav-button nav-icon-active" : "nav-button icon"
            }
            to="/"
            onClick={(e) => checkTokenAndNavigate(e, "/")}
            style={({ isActive }) => ({
              color: isActive ? "#92DCE5" : "",
              borderTop: isActive ? "solid 3px #92DCE5" : "",
            })}
          >
            <MapIcon />
            <span>지도</span>
          </NavLink>
          <NavLink
            className={({ isActive }) =>
              isActive ? "nav-button nav-icon-active" : "nav-button icon"
            }
            to="/my"
            onClick={(e) => checkTokenAndNavigate(e, "/my")}
            style={({ isActive }) => ({
              color: isActive ? "#92DCE5" : "",
              borderTop: isActive ? "solid 3px #92DCE5" : "",
            })}
          >
            <UserIcon />
            <span>마이페이지</span>
          </NavLink>
        </Nav>
      {loginpage&&<LoginComponent />}
    </>
  );
};

export default Navbar;