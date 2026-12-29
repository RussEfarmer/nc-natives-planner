# NC Native Plant Planner

A garden planner for North Carolina native plants. You paint the conditions of your ground, click a spot, and see which native plants grow there.

The planner is for one person on one computer. It has no login.

## Status

Step 1 has four parts. Part 1 is complete.

| Part | Contents | Status |
|---|---|---|
| 1 | The two projects, the NC State terms, and an empty ground with pan and zoom | Complete |
| 2 | Paint the three condition layers, erase, undo and redo | Not started |
| 3 | The plant catalog, and the list of plants that match a spot | Not started |
| 4 | Place plants, and save and open plans | Not started |

## What you need

- Java 25
- Maven
- Node.js with npm

## Start the planner

1. Open a terminal in the `server` folder.
2. Run `mvn spring-boot:run`.
3. Open a second terminal in the `web` folder.
4. Run `npm install`. This step is necessary only the first time.
5. Run `npm run dev`.
6. Open http://localhost:5173 in a browser.

The top bar shows "Server connected" when the page gets the NC State terms from the server.

If the server does not answer, the top bar shows "Server not reachable" and the reason. You can still move around the ground.

## Move around the ground

- Zoom: turn the mouse wheel, or press `+` and `-`.
- Pan: drag with the middle mouse button, or press the arrow keys.
- Show the whole ground: press `0`.

The line below the ground shows the position of the pointer in feet and the scale in pixels per foot.

## Run the tests

In the `server` folder:

- `mvn test`

In the `web` folder:

- `npm test`
- `npm run build`
- `npm run lint`

## Addresses and ports

- The server listens on `127.0.0.1`, port 8650. Only this computer can reach it. Do not change the address unless you add a login, because any machine on the network could then change your plans.
- The page comes from Vite on port 5173 during development. Vite passes each `/api` call to the server.

## Folders

- `server`: the Spring Boot project. The NC State terms are in the `vocabulary` package.
- `web`: the React project. `src/model` holds the arithmetic for pan and zoom. `src/canvas` holds the drawing code.

## Sources

The terms for light, soil drainage, soil pH and NC region are the exact wording of the [NC State Extension Plant Toolbox](https://plants.ces.ncsu.edu/). The terms were copied on 2026-12-22.
