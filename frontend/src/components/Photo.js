import { useState } from 'react';
import CourtArt from './CourtArt';
import { SPORTS, photoUrl } from '../lib/sports';

// The court drawing shows first and stays if the photo can't load
const Photo = ({ sport, id = SPORTS[sport]?.photo, width = 640, className = '', eager, children }) => {
  const [failed, setFailed] = useState(false);
  return (
    <CourtArt sport={sport} className={`photo ${className}`}>
      {id && !failed && (
        <img
          src={photoUrl(id, width)}
          srcSet={`${photoUrl(id, width)} 1x, ${photoUrl(id, width * 2)} 2x`}
          alt=""
          loading={eager ? 'eager' : 'lazy'}
          onError={() => setFailed(true)}
        />
      )}
      {children}
    </CourtArt>
  );
};

export default Photo;
