import { useState } from 'react';
import '../css/pagiNationComponent.css'

interface Props {
    num: number;
    activeNumber: number;
    setActiveNumber: (index: number) => void;
}



const PagiNationComponent: React.FC<Props> = ({ num, activeNumber, setActiveNumber  }) => {
    return (
        <div className='pagiNation'>
            <div className="pagiNationBody">
                {[...Array(num)].map((_, index) => {
                    return (
                    <div key={index} className={`pagiNationNumber ${ activeNumber === index? 'active':''}`} onClick={() => setActiveNumber(index)}>{index+1}</div>)
                })
                }
            </div>
        </div>
    );
};

export default PagiNationComponent;