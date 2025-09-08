import { configureStore, createSlice, PayloadAction, createAsyncThunk } from '@reduxjs/toolkit';
import { persistStore, persistReducer } from 'redux-persist';
import storage from 'redux-persist/lib/storage'; // defaults to localStorage for web
import axios from 'axios';
import { hostname } from '@/Template';
import { refreshToken } from '@/Template';
import { useDispatch } from 'react-redux';
import { useEffect } from 'react';

// 로그인 토큰의 초기 상태
interface AuthState {
    token: string | null;
    mylist: any[] | null; // Array 타입을 any[]로 명확히 정의
    inputS: string | null;
    curX: number | null;
    curY: number | null;
    isLoading: boolean;
    isSuccess: boolean;
    isError: boolean;
    markersData: kakao.maps.Marker[] | null;
    anny: boolean | null;
    mapLevel: number | null;
    refresh: boolean | null;
    friendId: any[] | null;
    username: string | null;
    userid: string| null;
    bounds: any[] | null;
}

const initialState: AuthState = {
    token: null,
    mylist: [],
    inputS: null,
    curX: null,
    curY: null,
    isLoading: false,
    isSuccess: false,
    isError: false,
    markersData: [],
    anny: true,
    mapLevel: null,
    refresh: false,
    friendId: [],
    username: null,
    userid: null,
    bounds: null
};

// createAsyncThunk를 사용하여 비동기 액션 생성
export const refreshMylist = createAsyncThunk(
    'auth/refreshMylist',
    async (_, { getState, dispatch, rejectWithValue }) => {
        // const dispatch = useDispatch()
        try {
            const state = getState() as RootState;
            const response = await axios.get(`${hostname}/api/good-place/my-list?page=0&size=1000`, {
                headers: { Authorization: `Bearer ${state.auth.token}` }
            });
            const sortedPlaces = response.data.data.sort((a: { created_date: string | number | Date; }, b: { created_date: string | number | Date; }) => {
                return new Date(b.created_date).getTime() - new Date(a.created_date).getTime();
            });
            return sortedPlaces;
        } catch (error: any) {
            // 에러를 처리하고 rejectWithValue를 사용하여 에러 메시지를 반환합니다.
            if (error.response) {
                console.log(error)
                dispatch(setAnny(true))
                dispatch(clearToken())
                return rejectWithValue(error.response.data);
            }
        }
    }
);

// createSlice를 사용하여 슬라이스 생성
const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        setToken: (state, action: PayloadAction<string>) => {
            state.token = action.payload;
        },
        clearToken: (state) => {
            state.token = null;
        },
        setCur: (state, action: PayloadAction<{ x: number; y: number }>) => {
            state.curX = action.payload.x ?? 0;
            state.curY = action.payload.y ?? 0;
        },
        setInput: (state, action: PayloadAction<string>) => {
            state.inputS = action.payload;
        },
        setMarkersData: (state, action: PayloadAction<kakao.maps.Marker[]>) => {
            state.markersData = action.payload;
        },
        setAnny: (state, action: PayloadAction<boolean>) => {
            state.anny = action.payload;
        },
        setRefresh: (state, action: PayloadAction<boolean>) => {
            state.refresh = action.payload;
        },
        setFriend: (state, action: PayloadAction<any[]>) => {
            state.friendId = action.payload;
        },
        setUser: (state, action: PayloadAction<string>) => {
            state.username = action.payload;
        },
        setId: (state, action: PayloadAction<string>) => {
            state.userid = action.payload;
        },
        setBounds: (state, action: PayloadAction<any>) => {
            state.bounds = action.payload;
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(refreshMylist.pending, (state) => {
                state.isLoading = true;
                state.isSuccess = false;
                state.isError = false;
            })
            .addCase(refreshMylist.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.mylist = action.payload;
            })
            .addCase(refreshMylist.rejected, (state) => {
                state.isLoading = false;
                state.isError = true;
            });
    },
});

// 액션과 리듀서를 추출
export const { setToken, clearToken, setCur, setInput, setMarkersData, setAnny, setRefresh, setFriend, setUser, setId, setBounds } = authSlice.actions;
const authReducer = authSlice.reducer;

// persist 설정
const persistConfig = {
    key: 'root',
    storage,
};

const persistedReducer = persistReducer(persistConfig, authReducer);

// 스토어 설정
const store = configureStore({
    reducer: {
        auth: persistedReducer,
    },
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
            serializableCheck: {
                // Ignore actions with these field paths
                ignoredActionPaths: ['register', 'rehydrate'],
                // Ignore these action types
                ignoredActions: ['persist/PERSIST'],
            },
            thunk: true,
        }),
});

// persistor 생성
export const persistor = persistStore(store);

// RootState와 AppDispatch 타입 추출
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export default store;