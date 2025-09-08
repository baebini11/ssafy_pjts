import { clearToken, setAnny, setToken, setRefresh } from "./store/store";



export const hostname = 'https://app.mitchinmat.com';


export const refreshToken = async (err: any, dispatch: any) => {
    try {
        if ((err.response && err.response.data.data.error.message.includes('토큰')) ||
            !err.message ||
            err.message.includes('TOKEN') ||
            (err.response && err.response.data.data.error.message.includes('authorized'))) {
            
            console.log(err);

            if (err.response && err.response.data.data.error.message.includes('만료')) {
                console.log('로그인이 만료되어 재로그인을 진행합니다.');
            } else if (err.response && err.response.data.data.error.message.includes('재로그인')){
                window.location.replace(`https://app.mitchinmat.com/oauth2/authorization/kakao?redirect_url=${import.meta.env.VITE_REDIRECT_URL}/redirect/&scope=friends`)
            }

            // 토큰을 클리어하고 refresh token을 요청
            // dispatch(clearToken());
            try{
                const res = await fetch(`${hostname}/api/token/refresh`, {
                    method: 'POST',
                    credentials: 'include', // 쿠키를 포함하도록 설정
                });
                if (res.ok) {
                    const authHeader = res.headers.get('Authorization');
                    await dispatch(setToken(authHeader.substring(7)));
                    dispatch(setAnny(false));
                    setTimeout(((e: any) => window.location.replace(`${import.meta.env.VITE_REDIRECT_URL}`)), 300)
                } else {
                    alert('요청에 실패했습니다. 재로그인 하세요.')
                    dispatch(clearToken());
                    dispatch(setAnny(true));
                    setTimeout(((e: any) => window.location.replace(`${import.meta.env.VITE_REDIRECT_URL}`)), 500)

                }
            }
            catch (err) {
            
                console.log('리프래시api오류'+err)
            }
        }
        else if (err.response && err.response.status === 401){
            console.log('세션이 만료되었습니다. 재접속을 시도합니다. error code : 401')
            window.location.replace(`https://app.mitchinmat.com/oauth2/authorization/kakao?redirect_url=${import.meta.env.VITE_REDIRECT_URL}/redirect/&scope=friends`)

        } else if (err.response) {
            alert('알 수 없는 오류가 발생하였습니다. 관계자 문의 부탁드립니다.')
            console.log(err.response)
            window.location.replace(`${import.meta.env.VITE_REDIRECT_URL}/NOTFOUND`)
        }
    } catch (refreshError) {
        // alert('로그인 실패! 재로그인을 시도합니다.')
        console.log(refreshError)
        // 리디렉션 수행
        dispatch(setAnny(true))
        // window.location.replace(`${hostname}/oauth2/authorization/kakao?redirect_url=https://localhost:3000/redirect/`)

        // window.location.replace('https://app.mitchinmat.com/')
        window.location.replace(`https://app.mitchinmat.com/oauth2/authorization/kakao?redirect_url=${import.meta.env.VITE_REDIRECT_URL}/redirect/`)
        // window.location.replace(`https://localhost:3000/`)
    }
};