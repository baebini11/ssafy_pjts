import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '@/store/hook';
import { refreshMylist, setAnny, setRefresh, setToken } from '@/store/store';
import { useCookies } from 'react-cookie';
import cookie from 'react-cookie'
import { refreshToken } from '@/Template';
// import { fetchMylist } from '@/store/store';

const Redirect = () => {    
    const navigate = useNavigate()
    const dispatch = useAppDispatch()
    const [isLoad, setLoad] = useState(false)
    const mylist = useAppSelector(state => state.auth.mylist)
    const token = useAppSelector(state => state.auth.token)
    const anny = useAppSelector(state => state.auth.anny)

    useEffect(() => {
        fetch("https://app.mitchinmat.com/oauth2/authorization/kakao?redirect_url=https://app.mitchinmat.com/redirect/", {
            "mode": "no-cors",
            // "credentials": "include"
          })
            .then(function(res){
                return res.json
            })
            .then(data => {
                // console.log(data)
                setLoad(true)
            })
            .catch(err => {
                console.log(err)
                setLoad(true)   
            })   
    }, []
)
    useEffect(() => {
        // 쿠키 설정
        if (isLoad) {
            // console.log('로드')
            // console.log(document.cookie)
            refreshToken({message: ''}, dispatch)
            setLoad(false)
        }
    }, [isLoad]);


    return (
        <div>
            <h1></h1>
        </div>
    );
};

export default Redirect;