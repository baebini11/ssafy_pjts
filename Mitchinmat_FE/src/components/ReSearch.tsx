import React from 'react';
import "../css/ReSearch.css"

interface Props {
    reSearch: () => void;
  }

const ReSearch: React.FC<Props> = ({reSearch}) => {
    return (
        <div className='ReSearchButton' onClick={reSearch}>
            <div>
                이 지역 맛집 검색
            </div>
        </div>
    );
};

export default ReSearch;