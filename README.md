# Haojie Dai — Academic Homepage

[Haojie Dai (戴豪杰)](https://tju-dhj.github.io/Acdamic-CV/) is a Ph.D. student in Control Science and Engineering at Tongji University. His work focuses on vision-and-language navigation and robot perception.

The site is adapted from [senli1073/academic-homepage-template](https://github.com/senli1073/academic-homepage-template). It loads its sections from `contents/config.yml` and the corresponding Markdown files.

- [Academic CV](static/assets/Haojie_Dai_Academic_CV.pdf)
- [Award certificates](https://tju-dhj.github.io/Acdamic-CV/#certificates) are listed in `contents/certificates.md`. The `sideways` class rotates a scan for display without changing the original file.
- [Media coverage](https://tju-dhj.github.io/Acdamic-CV/#media) is listed by date in `contents/media.md`.
- [Gallery](https://tju-dhj.github.io/Acdamic-CV/#gallery) captions are stored in `contents/gallery.md`. Each photo has a smaller preview in `static/assets/gallery/thumbs`.

## Local preview

Run a static server from this directory.

```bash
python -m http.server 8000
```

Then open <http://localhost:8000>. Run `node tests/template-quality.test.js` to check the template. The GitHub Pages workflow deploys changes pushed to `main`.

## Contact

`tju_dhj@tongji.edu.cn`
