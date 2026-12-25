# ICU RN POC Decision (website page)

WordPress markup for `/poc-decision/icu-rn-poc-decision/` (child of the POC Decision page, id 181)
and one child page per nursing tool, English and Farsi.

- `tools.json`: tool order, titles and text in both languages. Set `ready: true` when a tool is finished; its file and titles come from `standalone/icu-nursing-tools.json`.
- `node build.mjs [tool folder]`: writes `dist/hub.html` and `dist/<slug>.html`. Paste or POST each as a page's content.
- Language: `?lang=fa` on any page. Tool pages pass it into the tool as `<html data-start-lang="fa">` and
  follow `postMessage({type:"rn-lang", lang})` from the tool.
- `publish.js`: moves `dist/` from GitHub into WordPress; steps are at the top of the file.
