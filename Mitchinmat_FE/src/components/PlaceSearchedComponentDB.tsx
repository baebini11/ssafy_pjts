import React from 'react';
import '../css/Place.css'
import styled from '@emotion/styled';
import { useNavigate, useLocation } from 'react-router-dom';

interface Data{
    x: string;
    y: string;
    place_id: any;
    place: any;
    id: string
    place_name: string
    category_list: []
    road_address_name: string
    location: {
        lat: string,
        lon: string
    }
}

interface Props {
    data: Data
    setIsFocused: any
}

const Place = styled.div`${({theme}) => `color: ${theme.colors.black};`}`;

const PlaceComponent:React.FC<Props> = ({data, setIsFocused}) => {
    // console.log(data.category_list.length)
    const navigate = useNavigate()
    const location = useLocation()
    const placeName = data.place_name
    const addressName = data.road_address_name
    const categoryList = data.place_category
    const clickHandle = (placeName:string) => (e:React.MouseEvent) => {
        data.x = data.location.lon;
        data.y = data.location.lat;
        if (setIsFocused) setIsFocused()
        navigate('/places/'+data.place_id, {state: {id: data.place_id, 
            place_id: data.place_id, place_name: placeName, 
            register:false, data:data, list:[data], dbX: data.x, dbY: data.y}})
    }
    return (
        <Place className="place-container" onClick={clickHandle(placeName)}>
            <div className='place-left'>
                <div className='place-name'>{placeName}</div>
                <div className='place-address'>{addressName}</div>
            </div>
            <div className='place-right'>
                <div className='place-tag'>{categoryList[categoryList.length - 1].name}</div>
                <div></div>
            </div>
        </Place>
    );
};

export default PlaceComponent;