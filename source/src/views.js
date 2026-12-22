// Split screen: one view per player of the race, drawn one after the other with the same renderer.
const VIEW_GRID = [, [1, 1], [2, 1], [2, 2], [2, 2]]; // columns and rows by the number of views
let viewNow = 0, viewSolo = false; // the view that is drawn, viewSolo: one view whatever the race says
const viewCount = () => !viewSolo && race && race.views || 1;
const viewGrid = () => VIEW_GRID[viewCount()];
// What camFrame remembers from frame to frame, kept for every view.
const views = Array.from({ length: 4 }, () => ({ cam: {}, state: null, snap: true }));
const viewKeep = (v) => { Object.assign(v.cam, cam); v.state = [camYaw, camLx, camLy, camZoom, demoCam, camWas, finT, finShot, finCar]; v.snap = camSnap; };
const viewTake = (v) => { Object.assign(cam, v.cam); if (v.state) [camYaw, camLx, camLy, camZoom, demoCam, camWas, finT, finShot, finCar] = v.state; };
const viewSnap = (k) => { if (viewCount() === 1) camSnap ||= k === me; else if (k < viewCount()) views[k].snap = true; }; // this car jumped to another place
const viewSnaps = (k) => camSnap || (viewCount() > 1 && k < viewCount() && views[k].snap);
function viewsDraw(dt, lamps) {
  const n = viewCount(), all = camSnap; // all: a new race or another camera
  if (n === 1) { camFrame(dt, drawCars, me); combatEar(cam); return sceneDraw(cam, race, drawCars, lamps, simTime); }
  for (viewNow = 0; viewNow < n; viewNow++) {
    const v = views[viewNow]; viewTake(v); camSnap = all || v.snap;
    camFrame(dt, drawCars, viewNow); sceneDraw(cam, race, drawCars, lamps, simTime); viewKeep(v);
  }
  viewNow = 0; viewTake(views[0]); camSnap = false; combatEar(cam);
}
