import React, { forwardRef } from 'react';
import '../css/Place.css';
import styled from '@emotion/styled';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAppSelector } from '@/store/hook';
import { hostname } from '@/Template';
import axios from 'axios';

interface Data {
    [x: string]: any;
    x(y: (y: any, x: any, curY: number | null, curX: number | null) => React.ReactNode, x: any, curY: number | null, curX: number | null): React.ReactNode;
    y(y: any, x: any, curY: number | null, curX: number | null): React.ReactNode;
    id: string;
    place_name: string;
    address_name: string;
    category_name: string; // 수정한 부분
}

interface Props {
    data: Data;
}

const Place = styled.div`${({ theme }) => `color: ${theme.colors.black};`}`;

const PlaceComponent = forwardRef<HTMLDivElement, Props>(({ data }, ref) => {
    const navigate = useNavigate();
    const location = useLocation();
    const placeName = data.place_name;
    const addressName = data.address_name;
    const categoryNames = data.category_name.split(">");
    const token = useAppSelector(state => state.auth.token);
    const curX = useAppSelector(state => state.auth.curX);
    const curY = useAppSelector(state => state.auth.curY);

    const getDistanceFromLatLonInKm = (lat1: number, lng1: number, lat2: number | null, lng2: number | null) => {
        const dis_x = lng1 - lng2;
        const dix_y = lat1 - lat2;
        const dist = Math.sqrt(Math.abs(dis_x * dis_x) + Math.abs(dix_y * dix_y));
        return dist;
    };

    const getDistance = (distance: number) => {
        if (distance >= 1000) {
            const dis_km = distance / 1000;
            return (dis_km.toFixed(2) + "km");
        }
        return (distance + "m");
    };

    const distance = Math.round(getDistanceFromLatLonInKm(data.y, data.x, curY, curX) * 100000);

    const clickHandle = (placeName: string, distance: number) => async (e: React.MouseEvent) => {
        try {
            const res = await axios.get(`${hostname}/api/place/${data.id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.data.data) {
                console.log("이미 등록된 맛집");
            } else {
                try {
                    const addplace = await axios.post(`${hostname}/api/place`, data, {
                        headers: { Authorization: `Bearer ${token}` }
                    });
                    console.log('음식점 새로 등록!');
                }
                catch (err) {
                    console.log(err);
                }
            }
        } catch (error) {
            console.log(error);
        }
        navigate('/places/' + data.id, { state: { id: data.id, place_id: data.id, placeName: placeName, register: location.state.register, data: data, distance: distance,list:[data] } });
    };

    return (
        <Place ref={ref} className="place-container" style={{ cursor: "pointer" }} onClick={clickHandle(placeName, Math.round(getDistanceFromLatLonInKm(data.y, data.x, curY, curX) * 100000))}>
            <div className='place-left'>
                <div className='place-name'>{placeName}</div>
                <div className='place-address'>{addressName}</div>
            </div>
            <div className='place-right'>
                <div className='place-tag'>{categoryNames[categoryNames.length - 1]}</div>
                <p className='place-distance'>{getDistance(distance)}</p>
            </div>
        </Place>
    );
});

export default PlaceComponent;