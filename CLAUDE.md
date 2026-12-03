# Working rules (Remotion motion-graphics project)
- Work only inside this folder. Node 22 and npm are installed; use `npm install` for packages (remotion, @remotion/cli, react, react-dom, and anything small you need). No accounts, no paid services.
- The footage is `public/footage.mp4` (20 s, 960x540, a real NASA interview clip, see CREDITS.md). Do not modify it.
- Render with the system Chrome: add `--browser-executable=/usr/bin/google-chrome` to every `npx remotion` command (and the same option when rendering or bundling through the API).
- All renders go to `renders/`. Keep logs short. Say plainly what you ran and what passed; do not claim anything you did not run.
