import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const NotFound = () => {
    const navigate = useNavigate()
    useEffect(() => {
        setTimeout(((e: any) => navigate('/')), 1000)
    }, [])
    return (
        <div>
            <h1>404 NOT FOUND</h1>
            <h2>잘못된 접근입니다. 메인으로 돌아갑니다.</h2>
        </div>
    );
};

export default NotFound;