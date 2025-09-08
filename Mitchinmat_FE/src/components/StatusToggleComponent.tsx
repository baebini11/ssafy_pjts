import React, { useState } from "react";
import styles from "../css/StatusToggleComponent.module.css";
import { useNavigate, useParams } from 'react-router-dom';
import { useAppSelector } from "@/store/hook";
import LoginComponent from "@/components/LoginComponent";

interface Props {
  id: string;
  isactive: boolean;
  onToggle: (id: string, newState: boolean) => void;
}

const ToggleSwitch: React.FC<Props> = ({ id, isactive, onToggle }) => {
  // console.log(isactive)
  const propIsactive = isactive
  const [isToggled, setIsToggled] = useState(propIsactive);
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
      const newState = !isToggled;
      setIsToggled(newState);
      onToggle(id, newState);
    }
  };

  return (
    <div >
      <label className={styles.switch}>
        <input className={styles.viewStatusToggle} type="checkbox" checked={isToggled} onChange={handleToggle} />
        <span className={styles.slider}>
          <span className={styles.text}>
            {isToggled ? "공개" : "비공개"}
          </span>
        </span>
      </label>
      {(!token || anny) && loginpage && <LoginComponent />}
    </div>
  );
};

export default ToggleSwitch;
