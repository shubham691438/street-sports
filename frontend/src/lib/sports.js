// `color` is the playing surface, shown behind the court lines while a photo loads.
// Photos are from Unsplash and free to use under its licence.
export const SPORTS = {
  Badminton: { color: '#17694f', photo: '1793312523879-604b672a31bb', by: 'azimronnie' },
  Basketball: { color: '#b4532a', photo: '1543633550-f431af584afd', by: 'ashwinv11', teams: true },
  Chess: { color: '#3a3d4d', photo: '1543756070-dd3109556b0e', by: 'mitchazj' },
  Cricket: { color: '#3b7a3f', photo: '1623521602452-1a7cd695feca', by: 'johnoswald', teams: true },
  Football: { color: '#24733c', photo: '1631478855207-dfbb98b2249a', by: 'omarvellous14', teams: true },
  Kabaddi: { color: '#a23b36', photo: '1736660605444-3cbd15f8bcde', by: 'rrajputphotography', teams: true },
  'Table Tennis': { color: '#1c4c86', photo: '1659303388053-6078a001ea21', by: 'nathanael240606' },
  Volleyball: { color: '#2a63a8', photo: '1567880325673-ccc01edca61c', by: 'garilens', teams: true },
};

export const HERO_PHOTO = { id: '1610682624816-696de7194da8', by: 'learnyourstyle' };

export const SECOND_BADMINTON_PHOTO = { id: '1786092512109-4b80b726a8d9', by: 'irish83' };

export const SPORT_NAMES = Object.keys(SPORTS);

export const surfaceFor = (sport) => SPORTS[sport]?.color || '#2c4a52';

export const isTeamSport = (sport) => Boolean(SPORTS[sport]?.teams);

export const photoUrl = (id, width) => `https://images.unsplash.com/photo-${id}?w=${width}&q=70&auto=format&fit=crop`;
