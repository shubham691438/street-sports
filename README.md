<div align="center">

# Street Sports

**Find a local tournament, enter your team in a minute, and relive every goal in 3D.**

### [Try the live demo](https://street-sports.netlify.app)

No account needed. Everything you add stays in your browser.

<a href="https://street-sports.netlify.app/replay"><img src="docs/replay.gif" alt="A 3D match replay: the pitch turns while Riverside build up and score" width="800"></a>

</div>

## Contents

[Match replay](#relive-the-match-in-3d) &nbsp; [Finding a tournament](#find-your-next-game) &nbsp; [Registering](#enter-your-team-in-three-steps) &nbsp; [Dashboard](#your-match-day-in-one-place) &nbsp; [Organising](#run-your-own-tournament) &nbsp; [Community](#rankings-and-teammates) &nbsp; [Phone](#made-for-your-phone-too) &nbsp; [How it works](#under-the-hood) &nbsp; [Run it](#run-it-yourself)

## Relive the match in 3D

Drag the pitch to turn it. Jump straight to a goal, slow it down to half speed, or switch to the view from above. The score, stats and key moments all follow the clock.

- 14 players, a live ball trail and a floodlit stand
- A timeline showing which side was on top, with goals and cards marked
- Possession, shots, saves, passes and tackles, counted from the play itself
- A heat map of where the ball has been

![Heat map of the match, seen from above](docs/heatmap.jpg)

## Find your next game

Browse eight sports by list, by day or on a map. Filter by date, fee and open spots, and save the ones you like. Live scores run along the top.

![The home page, with live scores, search and the match replay](docs/home.jpg)

| Browse by day and sport | See prices on the map |
| --- | --- |
| ![Tournament list with dates and filters](docs/tournaments.jpg) | ![Map of tournaments with prices](docs/map.jpg) |

**In a hurry?** Press <kbd>Ctrl</kbd> <kbd>K</kbd> or <kbd>⌘</kbd> <kbd>K</kbd> to search from any page.

![Quick search](docs/search.jpg)

## Enter your team in three steps

Name your team and pick a shirt colour. Add your squad. See what each player owes, then confirm. You get an entry pass with a QR code that opens the event page.

<div align="center"><img src="docs/register.gif" alt="Registering a team: name and shirt, squad, fee split, entry pass" width="800"></div>

## Your match day in one place

A countdown to your next match, your pass, your calendar and badges to earn. Add an event to your own calendar or get directions to the venue from its page.

![Player dashboard with countdown, entry pass, calendar and badges](docs/dashboard.jpg)

## Run your own tournament

1. **Publish it.** The preview updates as you type.
2. **Fill it.** Players register themselves, and you can add teams that sign up by phone.
3. **Run the desk.** Mark who has paid and who has arrived. Post updates to the event page.
4. **Make the draw.** One press, and any number of entries from two upwards works.
5. **Enter the scores.** Winners move to the next round by themselves, all the way to the champion.

| Publish with a live preview | Track payments and check-ins |
| --- | --- |
| ![Organise form with a live preview](docs/organise.jpg) | ![Entry desk with totals, payments and check-ins](docs/entry-desk.jpg) |

![Knockout draw with a match being played](docs/draw.jpg)

## Rankings and teammates

Follow the table for every sport, with recent form and the shape of each season. Short of a player, or looking for a team? Write a post on the player board.

| Rankings | Find players |
| --- | --- |
| ![Football rankings with podium and table](docs/rankings.jpg) | ![Player board](docs/players.jpg) |

## Made for your phone, too

The menu moves to your thumb, and the register button stays in reach.

![Home, replay, tournament and map on a phone](docs/phone.png)

Prefer it bright? There is a light theme as well.

![Light theme](docs/light.jpg)

## Under the hood

| Part | Built with |
| --- | --- |
| Front end | React 18, React Router, plain CSS |
| Map | Leaflet with OpenStreetMap |
| Back end | Node.js, Express, MongoDB, JWT sign-in |
| Tests | Jest and React Testing Library |

A few parts worth reading:

- **The 3D pitch uses no 3D library.** A small perspective camera projects the pitch, players and ball into SVG. See [`Pitch3D.js`](frontend/src/components/Pitch3D.js).
- **The match is generated, not recorded.** A fixed seed builds every pass, so the replay is identical each time and the stats always agree with the play. See [`replay.js`](frontend/src/lib/replay.js).
- **The draw handles any number of entries.** Teams without an opponent go straight to round two, and correcting a score clears the later results that relied on it. See [`draw.js`](frontend/src/lib/draw.js).
- **The server checks ownership.** Only the organiser can edit an event, and payment records are never sent to anyone else. See [`tournamentController.js`](backend/controllers/tournamentController.js).

## Run it yourself

The front end runs on its own with sample tournaments:

```bash
cd frontend
npm install
npm start
```

Run the tests with `npm test`.

<details>
<summary><b>Use the real API and database</b></summary>

<br>

Create `backend/.env`:

```bash
MONGO_URI=your MongoDB address
SECRET_JWT_KEY=a long random string
```

Start the server, which listens on port 3030:

```bash
cd backend
npm install
npm start
```

In `frontend/package.json`, set `proxy` to `http://localhost:3030`. Then start the front end with the API switched on:

```bash
cd frontend
REACT_APP_USE_SERVER=true npm start
```

The replay, rankings and player board use sample data, so they only appear in the demo.

</details>

## Good to know

Events, teams, scores and rankings in the demo are made up. Entry fees are paid to the organiser at the venue, so the site never takes money. Photos are from Unsplash, with photographers credited on the About page.
