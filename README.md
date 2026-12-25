# RIFFSHIFT for kids

A version of [RIFFSHIFT](https://github.com/alexz006/riffshift) by alexz006 that small children can play with a steering wheel. The game helps with the steering, the gas and the weapons. You choose how much.

This is a fork by a parent. It is not the official game, and alexz006 did not make or check these changes. An AI (Claude) wrote most of them. The original game is at https://riffshift.wasd.fly.

## What is different

- **Pictures in place of menus.** First you choose how many play, 1 to 4. Then a child chooses a driver, a planet, a car and a colour. It is not necessary to read. The drivers are a panda, a bunny, a lion, a fairy, a princess and a robot.
- **Steering help from 0 to 10.** The child steers and learns it. The game steers only very close to the edge of the road, and lets go when the car is off the edge. A child who already steers back is left alone. The game also straightens a car that goes to a jump at an angle, and brings back a car that is stuck. With a higher number it starts further from the edge: at 5 less than a metre, at 9 almost four metres. At 0 it never helps. At 10 the car steers by itself.
- **Auto gas** and **Auto boost, fire.** The child only has to steer. The brake still stops the car. Only just before a jump the game ignores it, because a slow car falls.
- **Friendly weapons.** The other cars do not shoot, and no car breaks.
- **Back on the road.** A car that falls or stays stuck is put back on the road.
- **Two to four children on one screen.** Each child has a view, a control and a steering help of their own: refer to *Two to four children*.
- **A party for each child at the finish.** The game does not show who was last.
- **Made for the Logitech G29.** You can set up other wheels in the game.
- **Easter eggs on the road.** Drive through one and something happens: a chick hatches and rides on the roof, the car turns rainbow, or balloons, butterflies and confetti fly past.
- **You can help.** While the child has the wheel or a gamepad, hold an arrow key to drive for them.

## Start it on Windows

You need Windows, Google Chrome or Microsoft Edge, and a graphics card that can show WebGPU. Most computers from the last few years can.

1. Install [Node.js](https://nodejs.org), version 22.24 or newer.
2. On the GitHub page of this fork, click **Code**, then **Download ZIP**. Right-click the file and click **Extract All**.
3. Open the new folder, then the `source` folder in it. Click the address bar of the window, type `cmd` and press Enter.
4. Type these commands. Press Enter after each one:

   ```
   npm install
   npm run build
   ```

5. Go back to the main folder and double-click `play.bat`. If Windows asks whether to run the file, click **Run**. The game opens full screen.
6. The first time, the game asks for the graphics quality. Click one with the mouse. You can change it later in the settings.

You do steps 1 to 4 only once. After that the game does not need the internet. To close the game, press Alt+F4.

Your settings stay in the `settings` folder beside `play.bat`. If you delete that folder, the game starts with new settings.

## The wheel

Connect the wheel before or during the game. Then press one of its buttons, because the browser shows a wheel only after that. If the wheel is unplugged during a race, the game pauses.

| On the G29 | In a race | In the pictures |
| --- | --- | --- |
| Wheel | Steer | Turn to go to the next picture |
| Right paddle or gas pedal | Gas | Right paddle: choose |
| Left paddle or brake pedal | Brake. With **Auto gas** off, a car that stands drives backward | Left paddle: one step back |
| Cross | Fire | Choose |
| Square | Boost | |
| Circle | Mine | One step back |
| Triangle | The sound of the driver | The sound of the driver |
| Options | Pause | Choose |

If the pedals are wrong, or you have a different wheel, press **G** and click **Set up**. The game asks you to press each pedal and to turn the wheel.

The car steers fully when the wheel is turned 45 degrees to the left or right. At speed, a full turn steers less, so the car follows the bend and does not spin. This is the same for the wheel, a gamepad and the keys.

**The motor of a G29** holds the wheel in the middle and stops it at full steering, so a child feels where the end is. Click the yellow button **Turn the wheel's motor on** in the picture menu. The browser asks which wheel it can use. If it does not work, the button says so, and the screen for grown-ups says why. You must do this again after every start of the browser. The motor works only during a race. Other wheels do not have it.

## Two to four children

Each child needs a control: a wheel, a gamepad, the arrow keys, or the W, A, S and D keys. You can mix them.

1. On the first picture, *How many play?*, choose 2, 3 or 4.
2. Each child presses a button on their own control, for the keyboard the up arrow or W. Player 1 presses first. When all have pressed, the screen divides, and each child gets a view with a colour around it.
3. Each child chooses a driver. Then player 1 chooses the planet for all. Then each child chooses a car and a colour.
4. The race starts when all are ready.

The keys for two children on one keyboard:

| Keyboard | Steer | Gas and brake | Fire | Boost | Mine | In the pictures |
| --- | --- | --- | --- | --- | --- | --- |
| Arrow keys | Left, Right | Up, Down | Space | Right Shift | | Up: choose. Down: one step back |
| W A S D | A, D | W, S | F | Left Shift | E | W: choose. S: one step back |

- To play with more or fewer children, press **Esc** while the children choose their pictures, or click **Players**. The game asks again how many play. After a race, the players stay the same.
- Each child has their own steering help. All players start at 5. Press **G** to change it. Each row shows the driver of the child.
- You can drive for one child at a time with the arrow keys. During the race, press **1**, **2**, **3** or **4** to choose the child. You cannot do this while a child plays with the arrow keys.
- If a control is unplugged, the game pauses and shows whose it is. Connect it again, or press a button on a wheel or gamepad that no child uses. Then press the green arrow. To continue without it, press Enter or click the green arrow.
- A child who finishes gets the party immediately, in their own view. The others continue to race.
- If the game is slow with more views, press **G** and choose a lower quality in **Graphics**.

## Settings for grown-ups

Press **G** on the keyboard, in the pictures or in a race. This screen shows all the help and its values. You can change it at any time.

- The child hits the edge of the road often: move **Steering help** up.
- The child wants to do more: move **Steering help** down, then turn **Auto gas** off.
- The game is too fast: move **Game speed** down.
- The child turns the wheel too far or not far enough: change **Full steering at**. It starts at 45 degrees.
- The car slides, or does not get round the bends, with any control: change **Sharp turns at speed**. Lower slides less, higher turns more.
- The car swerves at small movements: raise **Calm middle**.
- The motor is too strong or too weak: change **Motor strength**. **Start values** puts the three values of the wheel back.
- You want play to end after some minutes: set **Break after**. The child can finish the race. Then the driver sleeps until you press **G**.

To play the original game with the campaign and multiplayer, click **Off: the original game**. The wheel works there too.

## What was not tested

- The automatic tests drive with a simulated G29. The positions that it sends were read from a real one.
- The degrees are right when the operating range in Logitech G HUB is 900, its standard value.
- The order of the pedals comes from descriptions of the G29. **Set up** corrects it.
- No automatic test uses the motor of a real wheel. If the wheel does something strange, set **Motor strength** to Off or unplug the wheel. The programs of Logitech can change how it feels.
- Split screen was tested with simulated wheels, gamepads and keys. Nobody played it with real gamepads yet.

The tests drive 90 races with one simulated child who does not steer, steers at random, holds the wheel to one side or brakes at the wrong time. With the settings of a new player, all of them finish. In 18 more races four children drive together: one does not steer, one steers at random, one holds the wheel left and one holds it right. All of them finish too.

## License

GNU General Public License, version 3 or later, the same as the original. Each copy must also name alexz006 and the original game in its Credits. Refer to [NOTICE.md](NOTICE.md) and [CREDITS.md](CREDITS.md).

---

The text below is the README of the original game.

# RIFFSHIFT

RIFFSHIFT is a combat racing game. It operates in a browser with WebGPU.

**Play: https://riffshift.wasd.fly**

**Video: https://youtu.be/VcMUbjYrtwM**

![RIFFSHIFT](og.webp)

The game has these functions:

- Campaign: six planets, a car shop, upgrades and bosses.
- Single race.
- Online multiplayer: Quick Race and private rooms.
- Phones and tablets: touch controls.
- Gamepad: you can change the function of each button in Options.

The code makes the tracks, the cars, the effects and the engine sounds. Only the landscapes, the portraits, the loading screen, the voices, the music and the fonts are files.

## Screenshots

<p><img src="screenshots/01-khemvii-duel.webp" alt="Two cars side by side on KhemVII" width="49%"> <img src="screenshots/02-drakonix-bend.webp" alt="A bend on Drakonix" width="49%"></p>
<p><img src="screenshots/03-fogmire-moonrise.webp" alt="The start line on Fogmire" width="32.5%"> <img src="screenshots/04-neomojara-crossfire.webp" alt="Laser fire on NeoMojara" width="32.5%"> <img src="screenshots/08-nhx-grid.webp" alt="Four cars on NHX" width="32.5%"></p>
<p><img src="screenshots/05-nhx-leap.webp" alt="A jump on NHX" width="32.5%"> <img src="screenshots/06-infernox-boost.webp" alt="A group of cars on Infernox" width="32.5%"> <img src="screenshots/07-khemvii-stallion.webp" alt="The Stallion on KhemVII" width="32.5%"></p>

## Build

Node.js 22.24 or a newer version is necessary.

1. Do these commands:

   ```
   cd source
   npm install
   npm run build
   ```

2. Open `index.html` in a browser that has WebGPU.

A server is not necessary for the campaign and the single race.

## Size

These are the sizes of the files after the build.

| Part | Files | Size |
| --- | --- | --- |
| The game: `index.html` | 1 | 0.56 MB (0.22 MB with gzip) |
| Voices: `voice.js` | 1 | 1.2 MB |
| `smaa.js`, `upscale.js`, `sw.js`, `manifest.json` | 4 | 0.03 MB |
| Images, fonts and icons | 10 | 0.9 MB |
| Scenery: `sky/` | 53 | 43.8 MB |
| `lines/` and `names/` | 43 | 0.9 MB |
| All | 112 | 47.4 MB |

The browser gets the scenery of one planet when a race on that planet starts. Thus a player does not download all of `sky/` at the start.

Music is not in this table. Your files in `mp3/` add their own size.

## Multiplayer on your computer

1. Do the build.
2. Do these commands:

   ```
   cd server
   npm install
   npm run stand
   ```

3. Open http://127.0.0.1:18990/index.html.

For the server data, refer to [server/README.md](server/README.md).

## Put the game on a site

The site must use HTTPS.

1. Set your address in the `og:` tags of `source/template.html`.
2. Do the build.
3. Upload these files and folders from the root of the repository. Do not change the folder structure.

   ```
   index.html
   voice.js  smaa.js  upscale.js
   sw.js  manifest.json
   faces.webp  loading.webp  og.webp
   rubik.woff2  teko.woff2
   favicon.svg  icon-180.png  icon-192.png  icon-512.png  icon-mask-512.png
   sky/  lines/  names/
   mp3/            (if you added music)
   ```

Do not upload `source/`, `server/` and `node_modules/`. Other files are not necessary.

These files are sufficient for the campaign and the single race. For multiplayer, the race server is also necessary.

1. Do these commands:

   ```
   cd server
   docker build -t riffshift-server .
   docker run -d --restart unless-stopped -p 127.0.0.1:8790:8790 -v riffshift:/data -e ORIGINS=https://your.site riffshift-server
   ```

2. Set the site to send `/ws` (WebSocket) and `/me` to port 8790.
3. Set the site to send the address of the player in `X-Real-IP`.

These commands start the server without WebRTC. All race data then goes through WebSocket. To set WebRTC, which is better when packets are lost, refer to [server/README.md](server/README.md#service-and-container).

Build the page and the server at the same time. Update them at the same time. They must come from the same build.

If you publish a changed version, the GPL tells you to give the source code to its players.

## Music

The repository does not contain music.

1. Put your `.mp3`, `.ogg` or `.m4a` files into `mp3/`.
2. Do the build again.

## Contributing

You can send ideas, corrections, landscapes, music and voices. Refer to [CONTRIBUTING.md](CONTRIBUTING.md).

## License

The code has the [GPL-3.0-or-later](LICENSE) license. A part of the code comes from [rrr3d](https://github.com/q4a/rrr3d). [NOTICE.md](NOTICE.md) gives a list of the changes.

Copies and changed versions must keep the author line in the Credits of the game. Refer to [NOTICE.md](NOTICE.md#attribution).

For the other files, refer to [CREDITS.md](CREDITS.md).
