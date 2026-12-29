# Street Sports

Find local sports tournaments, register for them, or organise your own.

![Home page](docs/home.jpg)

## What it does

- Browse tournaments in eight sports, and search by city, venue or name
- Filter by date and entry fee, and save the ones you like
- Enter a team, get an entry pass, and add the event to your calendar
- Follow live scores and results on the knockout draw
- Publish a tournament, with a live preview while you fill in the form
- Add entries, make the draw and record scores. Winners move to the next round by themselves

## Built with

React and React Router on the front end. Node.js, Express and MongoDB on the back end, with JWT sign-in.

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

![Tournament page](docs/tournament.jpg)

![Knockout draw](docs/draw.jpg)

![Organise a tournament](docs/organise.jpg)
