import React, { useState } from 'react';
import Mapkakao from './Mapkakao';
import Bottomsheet from './Bottomsheet';
import Search from '../searchPages/Search';
import { useLocation } from 'react-router-dom';
import { useAppSelector } from '@/store/hook';

const Mapsubmitted = () => {
    const location = useLocation();
    const id = location.state?.id ?? '-1';
    return (
        <div style={{overflow: 'hidden', position: 'relative', height: '100vh'}}>
            <Search id={id}/>
            <Mapkakao id={id} />
            {location.state?.isList ? <div>{location.state.isList}</div> : <Bottomsheet />}
        </div>
    );
};

export default Mapsubmitted;