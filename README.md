# Street Sports

Find local sports tournaments, register for them, or organise your own.

![Home page](docs/home.jpg)

## What it does

- Browse tournaments in eight sports, and search by city, venue or name
- Register for a tournament, see how many spots are left, or cancel
- Publish a tournament, with a live preview while you fill in the form
- See the tournaments you are playing in and organising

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

## Screenshots

![Tournament page](docs/tournament.jpg)

![Organise a tournament](docs/organise.jpg)
