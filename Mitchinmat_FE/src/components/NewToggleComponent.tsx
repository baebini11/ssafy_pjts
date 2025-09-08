import React from 'react';
import "../css/NewToggleComponent.css"

interface Props {
    isactive: boolean;
    setActive: (isactive: boolean) => void;
  }

const NewToggleComponent: React.FC<Props> = ({isactive,setActive}) => {
    return (
        <div className='activeToggle' onClick={()=>setActive(!isactive)}>
            <div>
                {isactive? "My": "We"}
            </div>
        </div>
    );
};

export default NewToggleComponent;