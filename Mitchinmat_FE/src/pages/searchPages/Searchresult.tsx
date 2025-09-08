import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import '../../css/Searchresult.css';
import PlaceComponent from '../../components/PlaceSearchedComponent';
import PlaceSearchedComponentDB from '@/components/PlaceSearchedComponentDB';
import Search from './Search';
import axios from 'axios';
import { useAppDispatch, useAppSelector } from '@/store/hook';
import { hostname, refreshToken } from '@/Template';
import { setInput } from '@/store/store';

interface Props {
    inputValue: string;
}

const Searchresult: React.FC<Props> = ({ inputValue }) => {
    const id = '-2';
    const [data, setData] = useState([]);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const token = useAppSelector(state => state.auth.token);
    const mylist = useAppSelector(state => state.auth.mylist) ?? [];
    const navigate = useNavigate();
    const location = useLocation();
    const [prevPagedata, setPagedata] = useState([])
    const [firstload, setLoad] = useState(false)

    const anny = useAppSelector(state => state.auth.anny)
    const curX = useAppSelector(state => state.auth.curX);
    const curY = useAppSelector(state => state.auth.curY);
    const dispatch = useAppDispatch();
    const observer = useRef<IntersectionObserver | null>(null);

    const route = (data: string | any[]) => {
        if (data?.length === 0) {
            navigate('/nodata', { state: { id: '-2', register: location.state.register, inputValue } });
        }
    };

    const lastPlaceElementRef = useCallback((node: Element) => {
        if (observer.current) observer.current.disconnect();
        observer.current = new IntersectionObserver(entries => {
            if (entries[0].isIntersecting && hasMore) {
                setPage(prevPage => prevPage + 1);
            }
        });
        if (node) observer.current.observe(node);
    }, [hasMore]);

    useEffect(() => {
        if(anny) navigate('/NOTFOUND')
    }, [])

    useEffect(() => {
        setLoad(false)
        setPage(1)
        setData([])
        setHasMore(true)
        setLoad(true)
    }, [inputValue])

    useEffect(() => {
        if (firstload) {
            dispatch(setInput(inputValue));
            if (location.state.register) {
                axios.post(`${hostname}/api/place/kakao-search`,
                    {
                        query: inputValue,
                        page: page,
                        size: 5,
                        x: curX ? curX : 180,
                        y: curY ? curY : 90
                    },
                    { headers: { Authorization: `Bearer ${token}` } }
                )
                .then((res) => {
                    if (prevPagedata.length && (prevPagedata[0].id !== res.data.data[0].id)){
                        setData(prevData => [...prevData, ...res.data.data]);
                    } else if (!prevPagedata.length) {
                        setData(prevData => [...prevData, ...res.data.data])
                    } else if (prevPagedata[0].id === res.data.data[0].id){
                        setHasMore(false)
                        setLoad(false)
                    }
                    setPagedata(res.data.data)
                    return res.data.data;
                })
                .catch((err) => {
                    navigate('/nodata', {state: {id:id, register:location.state.register, inputValue}})
                    console.log(err);
                });
            } else {
                axios.get(`${hostname}/api/elastic-search/query/`+inputValue+`/`+location.state.y+`/`+location.state.x,
                    { headers: { Authorization: `Bearer ${token}` } }
                )
                .then(res => {
                    return res.data.data;
                })
                .catch(err => {
                    console.log(err);
                })
                .then((sum) => {
                    setData(sum);
                    route(sum);
                });
            }
        }
    }, [inputValue, page, firstload]);

    return (
        <div>
            <div>
                <Search id={id} />
            </div>
            <div className='search-result' style={{ overflow: 'auto', marginTop: '75px', height: '100vh' }}>
                <br />
                <br />
                {location.state?.register && <div className='search-list' style={{ overflow: 'auto'}}>
                    {data.map((item, index) => {
                        if (data.length === index + 1) {
                            return <PlaceComponent ref={lastPlaceElementRef} key={index} data={item} />;
                        } else {
                            return <PlaceComponent key={index} data={item} />;
                        }
                    })}
                </div>}
                {!location.state?.register && <div className='search-list'>
                    {data.map((item, index) => {
                        if (data.length === index + 1) {
                            return <PlaceSearchedComponentDB key={index} data={item} setIsFocused={undefined} />;
                        } else {
                            return <PlaceSearchedComponentDB key={index} data={item} setIsFocused={undefined} />;
                        }
                    })}
                </div>}
                <br />
                <br />
                <br /><br /><br /><br /><br />
            </div>
        </div>
    );
};

export default Searchresult;