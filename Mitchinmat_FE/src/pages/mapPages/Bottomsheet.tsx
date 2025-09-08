import styled from '@emotion/styled';
import { motion } from 'framer-motion';
import PlaceSideComponent from '../../components/PlaceSideComponent';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useState, useEffect, useRef } from 'react';
import base64 from 'base-64';

const Wrapper = styled(motion.div)`${({theme}) => `color: ${theme.colors.black};
font-size: ${theme.fontSizes.sm };
position: absolute;
  top: 110%;
  left: 0;
  width: 100%;
  height: 100lvh;
  background: white;
  box-shadow: 0 0 10px 1px rgba(0, 0, 0, 0.5);
  border-radius: 24px 24px 0 0;
  padding: 12px 0 24px 0;
  will-change: transform;
  overflow: hidden;
  z-index: 800;
`
}`;

const Bottomsheet: React.FC = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [isExpanded, setIsExpanded] = useState(false);
    const hasNavigated = useRef(false); // Ref to track if navigation has occurred
    const { id } = useParams()
    const placeId = id

    useEffect(() => {
        // Reset the navigation flag when the component mounts or location changes
        hasNavigated.current = false;
    }, [location]);
    const handleDragend = (event: any, info: any) => {
        const { offset } = info;
        const h = window.innerHeight;
        
        if (offset.y < -h / 2) {
            setIsExpanded(true);
        } else {
            setIsExpanded(false);
        }

        if (offset.y < -h / 5 && !hasNavigated.current) {
            hasNavigated.current = true; // Set the flag to prevent multiple navigations
            navigate('/places/' + placeId + '/detail', { state: { place_id: placeId } });
        }
    }

    return (
        <div className='bottom-sheet'>
            {(!location.state?.register || location.search.split("=")[1]) ?
                <Wrapper drag="y" dragConstraints={{ top: -380, bottom: -200 }}
                    dragElastic={1.2} onDrag={handleDragend} animate={{ y: isExpanded ? '-40%' : '-50%' }}>
                    <PlaceSideComponent />
                </Wrapper>
                :
                <Wrapper
                    animate={{ y: isExpanded ? '-10%' : '-50%' }}>
                    <PlaceSideComponent />
                </Wrapper>
            }
        </div>
    );
};

export default Bottomsheet;