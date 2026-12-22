Исходники живой сцены «Монеты». Собранный файл лежит рядом: `site/five/t4scene.js`.

Пересобрать после правок (нужны пакеты `three@0.188` и `esbuild`):

    npx esbuild site/five/scene/scene.js --bundle --minify --format=iife --outfile=site/five/t4scene.js

`world.js` хранит материалы, свет и модели предметов; готовые картинки предметов лежат в `site/five/img/o-*.webp`.
