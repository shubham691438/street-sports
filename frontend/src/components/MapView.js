import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import Photo from './Photo';
import { Spots } from './TournamentCard';
import { isLive, money, shortDates } from '../lib/format';
import { pointFor } from '../lib/community';

const MapView = ({ tournaments }) => {
  const box = useRef(null);
  const map = useRef(null);
  const [picked, setPicked] = useState(null);
  const placed = tournaments.filter((t) => pointFor(t.city));
  const chosen = placed.find((t) => t.id === picked) || placed[0];

  useEffect(() => {
    map.current = L.map(box.current, { scrollWheelZoom: false, zoomControl: false, minZoom: 3, zoomSnap: 0.25 }).setView([20.5, 80], 5);
    L.control.zoom({ position: 'bottomright' }).addTo(map.current);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map.current);
    return () => map.current.remove();
  }, []);

  const where = placed.map((t) => t.city).join();
  useEffect(() => {
    const points = where.split(',').map(pointFor).filter(Boolean);
    if (!points.length) return;
    const small = map.current.getSize().x < 600;
    // Leave room for the pins above and the details card below
    map.current.fitBounds(points, { paddingTopLeft: [90, 90], paddingBottomRight: [80, small ? 170 : 60], maxZoom: 9 });
  }, [where]);

  useEffect(() => {
    const used = {};
    const cities = placed.map((t) => pointFor(t.city));
    const pins = placed.map((t) => {
      // Events in one city stack upwards, and a pin hangs left when a city is close on its right
      const n = (used[t.city] = (used[t.city] ?? -1) + 1);
      const [lat, lng] = pointFor(t.city);
      const crowded = cities.some(([y, x]) => x > lng && x - lng < 4 && Math.abs(y - lat) < 1.5);
      const text = document.createElement('span');
      text.textContent = money(t.fee);
      text.style.marginTop = `${n * -38}px`;
      const icon = L.divIcon({ className: `map-pin${isLive(t) ? ' map-pin-live' : ''}${crowded ? ' map-pin-left' : ''}${t.id === chosen?.id ? ' map-pin-on' : ''}`, html: text, iconSize: null });
      return L.marker([lat, lng], { icon, title: t.name, alt: t.name, zIndexOffset: t.id === chosen?.id ? 1000 : 0 })
        .on('click', () => setPicked(t.id))
        .addTo(map.current);
    });
    return () => pins.forEach((pin) => pin.remove());
  });

  return (
    <div className="map-wrap">
      <div ref={box} className="map" role="region" aria-label="Map of tournaments" />
      {chosen ? (
        <div className="map-card">
          <Photo sport={chosen.sport} id={chosen.photo} width={320} />
          <div>
            <p className="accent">{shortDates(chosen.start, chosen.end)}</p>
            <h3><Link to={`/tournaments/${chosen.id}`}>{chosen.name}</Link></h3>
            <p>{chosen.venue}, {chosen.city}</p>
            <p><b>{money(chosen.fee)}</b> <Spots tournament={chosen} /></p>
          </div>
        </div>
      ) : <p className="map-card">No tournaments to show on the map.</p>}
    </div>
  );
};

export default MapView;
