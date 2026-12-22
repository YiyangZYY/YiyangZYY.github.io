# Academic homepage

Vite + React + TypeScript, deployed to GitHub Pages on every push to `main`.

To update the site, edit the files in `src/data`. That is usually all.

```
src/
  main.tsx, App.tsx     start, top bar, and which component shows which page
  data/                 the words that change: profile, news, papers, posts, and the list of pages
  pages/                one file per page; the About text is in Home.tsx
  components/           what the pages share, and the canvas of the animation
  modules/              the animation on the home page (three.js); each index.ts explains its module
    dancer/             start here: the clock, and what happens for every picture
    person/             the person, a cloud of points with smart glasses and a watch
    stream/             person -> robot: the threads that carry the movement
    robot/              the robot: joints, parts, taking apart
    feedback/           robot -> person: the kicked ball, and the touch that comes back
    stage/              light, floor, camera and pointer
  setting/              timing, sizes and colours to tune
  utils/                maths and geometry
public/dancer/          the models and the recorded dance, sources below
index.html              template of every page
vite.config.ts          makes one .html file per page from it
```

`@/` stands for `src/`. Modules import each other only through their `index.ts`.

To add a page: write it in `src/pages`, add it to `src/data/pages.ts`, and give it a component in `src/App.tsx`.

```bash
npm install
npm run dev
npm run lint
npm run format
```

## Sources of the animation

The Credits page (`credits.html`) shows these to visitors; the licences ask for it.

- `robot.glb`: Unitree G1 from [MuJoCo Menagerie](https://github.com/google-deepmind/mujoco_menagerie), BSD-3-Clause, simplified and without its logo. Keep `LICENSE.txt` next to it
- `motion.json`: clip 05_08 of the [CMU motion capture database](http://mocap.cs.cmu.edu), solved for the robot's joints and smoothed
- `person.bin`: points on the [MakeHuman](https://github.com/makehumancommunity/makehuman) base body, CC0, moved by the same clip
- `gear.glb`: glasses by [iPoly3D](https://poly.pizza/m/1TJPsi4VIT), CC0, and the Khronos [Chronograph Watch](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/ChronographWatch), CC BY 4.0, simplified, recoloured, logos removed

The idea of the teardown is from [elvarofficial/teardown](https://github.com/elvarofficial/teardown), and of fading the other parts from [wheresryan22/anatomy](https://github.com/wheresryan22/anatomy).
