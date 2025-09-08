import React, { useState, useCallback, useEffect } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import '../../css/Search.css';
import Left from "../../assets/icons/left.svg"
import Searchoverlay from './Searchoverlay';
import search from '../../assets/search.png'
import LoginComponent from '@/components/LoginComponent'
import { useAppSelector } from '@/store/hook';
import { click } from '@testing-library/user-event/dist/click';
import { Z_ASCII } from 'zlib';

interface Props {
  id: string;
}

const Search: React.FC<Props> = ({ id }) => {
  const [isFocused, setIsFocused] = useState(false);
  // const [isSubmitted, setIsSubmitted] = useState(false);
  const [input, setInput] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const token = useAppSelector((state) => state.auth.token);
  const [loginpage, setLoginpage] = useState(false);
  const anny = useAppSelector((state) => state.auth.anny)
  const [isKakao,SetKakao] = useState(true);
  const nowX = useAppSelector(state => state.auth.curX)
  const nowY = useAppSelector(state => state.auth.curY)

  const toggleLogin = () => {
    setLoginpage(!loginpage)
  };

  const toggleFocus = () => {
    setIsFocused(false)
  }

  useEffect(() => {
    if (location.state?.data) {
      // console.log(location.state.data)
      if (location.state?.isList){
        setInput(location.state.username)
      } else {
        setInput(location.state.data.place_name?? '')
      }
    } 
    else if (location.state){
      if(location.state.inputValue) {
        setInput(location.state.inputValue)
      }else {
        setInput(location.state.placeName?? '')
      }
    }
    else {
      setInput('')
    }
  }, [location.state])

  const handleBack = useCallback(() => {
    setIsFocused(false);
    // console.log('뒤로가기')
    if (id==='-2'||!location.state) {
        navigate('/')
    } else if (id==='-3'||location.state?.id==='-4'||location.state?.register) {
      navigate(-1)
    }
    else if (location.state?.id===0) {
      if(location.search){
        navigate('/'+location.search, {state: {x: location.state.data.x, y: location.state.data.y, 
          isactive: location.state.isactive, level: location.state.level}})

      } else if(location.state?.list||location.state?.isList) {
        if(location.state?.isMy){
          navigate('/my')
        } else {
          navigate(`/friends/${location.state?.user_id}`)     
        }

      }
      else{
        navigate('/', {state: {x: location.state.data.x, y: location.state.data.y, 
          isactive: location.state.isactive, level: location.state.level, bounds: location.state?.bounds,
        activeNumber: location.state?.activeNumber
        }})
      } 
    }  else if (location.state?.data){
          navigate('/')
    }
  }, [navigate]);


  const handleFocus = useCallback(() => {
    if(anny) {
      toggleLogin()
    } else {
      setIsFocused(true);
    }
  }, []);


  const handleBtn = useCallback((e: React.MouseEvent) => {
    setIsFocused(true);
    if (anny) {
      toggleLogin()
    } else if (input) {
      submitHandle(input)(e)
    }
  }, [input]);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setInput(e.target.value);
    setIsFocused(true);
  }, [input]);

  const handleEnter = (input:string) => (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      submitHandle(input)(e);
    }
  };

  const submitHandle = (input:string) => (e: React.FormEvent | React.MouseEvent) => {
    e.preventDefault();
    if (!token || anny) {
      toggleLogin();
    } else {
      if (input==='') {
          navigate('/nodata', {state: {id: id, register: location.state?.register?? false}})
        } else {
          navigate('/search-result/'+input, {state: {inputValue: input, register: location.state?.register?? false, x: nowX, y: nowY }})
      }
    }
  };

  return (
    <div>
      {(!token||anny) && loginpage && <LoginComponent />}
      {(isFocused&&!location.state?.register) && (
        <div className='focused-on'>
          <Searchoverlay value={input} setIsFocused={toggleFocus} />
        </div>
      )}
      {/* {isSubmitted && (
        <div className='submitted-on'>
        <Searchresult inputValue={input} />
        </div>
      )} */}
      <form 
        id="form-tag"
        className={((id==='-1')&&!isFocused) ? 'search-bar' : 'search-bar-focusOn'}
      > 
        {/* {(id==='-1'&&!isFocused) && <NavLink to="/filter" style={{width: '15%', textDecoration: 'none' }}>필터</NavLink>} */}
        {(!isFocused && location.pathname==='/') && !location.state?.isMy ? null : <img src={Left} alt="뒤로가기버튼" onClick={handleBack} style={{cursor:"pointer"}} />}
        {location.state?.isactive ? 
        <input
          className="search-txt"
          type="text"
          onChange={handleChange}
          placeholder={(id==='-1'&&!isFocused) ? '나의 맛집 지도입니다.' : '친구 맛집 검색'}
          onClick={handleFocus}
          onKeyDown={handleEnter(input)}
          value={input}
          maxLength={39}
        />
        :
        <input
          className="search-txt"
          type="text"
          onChange={handleChange}
          placeholder={(id==='-1'&&!isFocused) ? '친구의 맛집을 검색하세요' : '장소 검색'}
          onFocus={handleFocus}
          onKeyDown={handleEnter(input)}
          value={input}
          maxLength={39}
        />
        }
        <img src={search} alt='검색버튼' style={{width: '24px', height: '24px', cursor:"pointer"}} onClick={handleBtn} >
        </img>
      </form>
    </div>
  );
};

export default Search;