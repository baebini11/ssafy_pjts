import Navbar from "../../components/NavComponent";
import Search from "../searchPages/Search";
import Mapkakao from "./Mapkakao";
import { useAppDispatch, useAppSelector } from "@/store/hook";
import { useLocation } from "react-router-dom";
import '../../css/Alert.css'
import { useEffect, useState } from "react";
import { refreshMylist } from "@/store/store";
import axios from "axios";
import { hostname } from "@/Template";

export default function Map() {
  const location = useLocation()
  const token = useAppSelector((state) => state.auth.token)
  const isLoading = useAppSelector((state) => state.auth.isLoading)
  const isSuccess = useAppSelector((state) => state.auth.isSuccess)
  const anny = useAppSelector((state) => state.auth.anny)
  const dispatch = useAppDispatch()
  const id = '-1'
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
    if (token) {
      dispatch(refreshMylist())
    }
  }, [token])

  const userAgent = window.navigator.userAgent


  return (
    <>
        {isSuccess && <div style={{position: 'relative', height: mapHeight}}>
        <Search id={id}/>
        <Mapkakao id={id} />
      </div>}
    </>
  );
}