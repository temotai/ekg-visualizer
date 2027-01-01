# Learning apps

Site: https://temotai.github.io/ekg-visualizer/

| Path | What it is |
| --- | --- |
| `index.html` | The menu of apps |
| `ecg-conduction-lab/index.html` | ECG conduction lab |
| `ecg-conduction-lab/source/` | Its sources; `build.py` assembles the page (it expects them in `/home/user/ecg`, with `v1-index.html` as `src/index.html`) |

## Add an app

1. Put it in its own folder with an `index.html`.
2. In the root `index.html`, copy one `<li>` block and change the link, picture, name and description.
