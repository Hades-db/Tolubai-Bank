Исходники 3D-сцен: `scene.js` («Монета») и `city.js` («Город»). Собранные файлы лежат рядом: `site/five/t4scene.js` и `site/five/t11scene.js`.

Пересобрать после правок (нужны пакеты `three@0.188` и `esbuild`):

    npx esbuild site/five/scene/scene.js --bundle --minify --format=iife --outfile=site/five/t4scene.js
    npx esbuild site/five/scene/city.js --bundle --minify --format=iife --outfile=site/five/t11scene.js

`world.js` хранит материалы, свет и модели предметов, `letters.js` контуры букв вывески. Картинки предметов: `site/five/img/o-*.webp`, виды города: `c-*.webp` и `h-c-*.webp`.
