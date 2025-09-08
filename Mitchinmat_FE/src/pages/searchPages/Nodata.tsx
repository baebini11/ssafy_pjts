import { useLocation, useNavigate } from 'react-router-dom';
import Search from './Search';


const Nodata = () => {
    const id = '-2';
    const navigate = useNavigate();
    const location = useLocation();

    const registerMove = () => {    
        navigate('/register', { state: { register: true, inputValue: location.state.inputValue } });
    }

    return (
        <div >
            <Search id={id}/>
            <div style={{display: "flex",justifyContent: "center"}}>
            <div style={{textAlign: "center", padding: "20px", marginTop:"100px", marginBottom: "30px", background: "#F5F7FA", borderRadius: "10px",width: "90%", height: "fit-content"}}><div>원하시는 맛집이 없으신가요?<br/>직접 맛집을 등록해보세요!</div><div style={{cursor: "pointer", color: "#49bdcc", fontWeight: "600"}} onClick={registerMove}>맛집 등록하러 가기</div></div>
            </div>
        </div>
    );
};

export default Nodata;