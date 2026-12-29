# Street Sports

Find local sports tournaments, register for them, or organise your own.

![Home page](docs/home.jpg)

## What it does

**For players**

- Browse tournaments in eight sports, by list, by day or on a map
- Register in three steps: team name and shirt, squad with the fee split, then confirm
- Get an entry pass with a QR code, and add the event to your calendar
- See your next match, calendar and badges on your dashboard
- Search everything with Ctrl or ⌘ K, in dark or light colours

**For organisers**

- Publish a tournament, with a live preview while you fill in the form
- Track payments and check-ins at the entry desk, and post updates
- Make the draw and record scores. Winners move to the next round by themselves

**For fans**

- Live scores and a knockout draw
- A 3D match replay you can turn, with a timeline, stats and a heat map
- Rankings, and a board for finding players or a team

The replay, rankings and player board use sample data, so they only show in the demo.

## Built with

React and React Router on the front end. Node.js, Express and MongoDB on the back end, with JWT sign-in. The map uses Leaflet with OpenStreetMap, and the 3D pitch is drawn in SVG with a small camera written for this project.

## Run it

The front end runs on its own with sample tournaments. Anything you add stays in your browser.

```bash
cd frontend
npm install
npm start
```

To use the API instead, start the back end with its environment variables set, including `SECRET_JWT_KEY`, then start the front end with `REACT_APP_USE_SERVER=true`.

```bash
cd backend
npm install
npm start
```

Run the front-end tests with `npm test`.

Photos are from Unsplash. The photographers are credited on the About page.

## Screenshots

![Match replay](docs/replay.jpg)

![Map](docs/map.jpg)

![Registering a team](docs/register.jpg)

![Dashboard](docs/dashboard.jpg)

![Knockout draw](docs/draw.jpg)
