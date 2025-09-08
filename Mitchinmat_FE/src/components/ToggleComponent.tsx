import React, { useState } from "react";
import styles from "../css/ToggleComponent.module.css";
import "../css/Toggle.css";
import { useNavigate, useParams } from 'react-router-dom';
import { useAppSelector } from "@/store/hook";
import LoginComponent from "@/components/LoginComponent";

interface Props {
  isactive: boolean
  setActive: (isactive: boolean) => void;
}

const ToggleSwitch: React.FC<Props> = ({ isactive, setActive }) => {
  // console.log(isactive)
  
  const navigate = useNavigate();
  const params = useParams();
  const isDetailPage = params.id !== undefined;
  const token = useAppSelector(state => state.auth.token);
  const [loginpage, setLoginpage] = useState(false);
  const anny = useAppSelector(state => state.auth.anny)

  const toggleLogin = () => {
    setLoginpage(!loginpage);
  };

  const handleToggle = (e: any) => {
    if (!token||anny) {
      e.preventDefault();
      toggleLogin();
    } else {
      setActive(!isactive)
    }
  };

  return (
    <div>
      {!isDetailPage && (
        <div style={{ textAlign: "center", marginTop: "20vh" }} className="mapToggle">
          <label className={styles.switch}>
            <input type="checkbox" checked={!isactive} onChange={handleToggle} />
            <span className={styles.slider}>
              <span className={styles.text}>
                {!isactive ? "친구 맛집" : "나의 맛집"}
              </span>
            </span>
          </label>
        </div>
      )}
      {(!token||anny) && loginpage && <LoginComponent />}
    </div>
  );
};

export default ToggleSwitch;
