'use strict';

// Run after editing data.json; --check verifies that generated HTML is current.
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const data = JSON.parse(fs.readFileSync(path.join(root, 'data.json'), 'utf8'));
const checkOnly = process.argv.includes('--check');
const categoryLabels = {
  bilim: 'Bilim',
  tarih: 'Tarih',
  sinema: 'Sinema',
  muzik: 'Müzik',
  felsefe: 'Felsefe',
  belgesel: 'Belgesel',
  doga: 'Doğa',
  teknoloji: 'Teknoloji'
};

function escapeHtml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function localHref(value, context) {
  if (typeof value !== 'string' || !value.startsWith('/') || value.startsWith('//')) {
    throw new Error(context + ' must use a root-relative URL.');
  }
  return escapeHtml(value);
}

function imageTag(url, alt, dimensions) {
  const image = typeof url === 'string' ? url : '';
  const isExternal = /^https?:\/\//i.test(image);
  const source = isExternal ? 'img/external-media-placeholder.svg' : image;
  const size = dimensions && dimensions.width > 0 && dimensions.height > 0
    ? ' width="' + escapeHtml(dimensions.width) + '" height="' + escapeHtml(dimensions.height) + '"'
    : '';
  const externalSource = isExternal
    ? ' data-external-src="' + escapeHtml(image) + '"'
    : '';
  return '<img src="' + escapeHtml(source) + '"' + externalSource +
    ' alt="' + escapeHtml(alt) + '" loading="lazy" decoding="async"' + size + '>';
}

function backgroundAttributes(url, style) {
  const image = typeof url === 'string' ? url : '';
  const css = style || '';
  if (/^https?:\/\//i.test(image)) {
    return ' data-external-bg="' + escapeHtml(image) + '" style="' + escapeHtml(css) +
      "background-image:url('img/external-media-placeholder.svg');\"";
  }
  return ' style="' + escapeHtml(css) + "background-image:url('" +
    escapeHtml(image) + "');\"";
}

function renderHero(hero) {
  if (!hero) throw new Error('data.json is missing hero_content.');
  const title = hero.titleEm
    ? escapeHtml(hero.titleLine1 || '') + ' <em>' + escapeHtml(hero.titleEm) + '</em>'
    : escapeHtml(hero.titleLine1 || '');
  const meta = [hero.author, hero.date, hero.readTime].filter(Boolean);
  const metaHtml = meta.length
    ? '<div class="hero-meta">' +
      meta.map(escapeHtml).join('<span class="dot">·</span>') +
      '</div>'
    : '';

  return '<div class="hero-content" id="hero-content">' +
    (hero.badge ? '<span class="hero-badge">' + escapeHtml(hero.badge) + '</span>' : '') +
    '<h2 class="hero-title">' + title + '</h2>' +
    '<div class="hero-divider"></div>' +
    '<p class="hero-desc">' + escapeHtml(hero.desc || '') + '</p>' +
    metaHtml +
    (hero.href && hero.href !== '#'
      ? '<a class="hero-read-btn" href="' + localHref(hero.href, 'hero_content.href') + '">Oku</a>'
      : '') +
    '</div>' +
    '<div class="hero-bg"' + backgroundAttributes(hero.img) + '></div>' +
    '<div class="hero-overlay"></div>';
}

function renderPath(pathItem) {
  return '<a href="' + localHref(pathItem.href, 'learningPaths.href') + '" class="path-card">' +
    '<div class="path-card-img"' + backgroundAttributes(
      pathItem.img,
      'background-position:' + (pathItem.imgPosition || 'center') + ';'
    ) + '></div>' +
    '<div class="path-card-overlay"></div>' +
    '<div class="path-card-body">' +
    '<span class="path-card-eyebrow">' + escapeHtml(pathItem.eyebrow) + '</span>' +
    '<h3 class="path-card-title">' + escapeHtml(pathItem.title) + '</h3>' +
    '<p class="path-card-desc">' + escapeHtml(pathItem.desc) + '</p>' +
    '</div></a>';
}

function renderRecent(item) {
  return '<a href="' + localHref(item.href, 'recentArticles.href') + '" class="recent-card">' +
    '<div class="recent-card-img"' + backgroundAttributes(item.img) + '></div>' +
    '<div class="recent-card-body">' +
    '<span class="recent-card-cat">' + escapeHtml(item.category) + '</span>' +
    '<h3 class="recent-card-title">' + escapeHtml(item.title) + '</h3>' +
    (item.meta ? '<span class="recent-card-meta">' + escapeHtml(item.meta) + '</span>' : '') +
    '</div></a>';
}

function renderCategoryArticle(article, category) {
  const label = categoryLabels[category];
  if (!label) throw new Error('Unknown category: ' + category);
  const searchableText = [
    article.title || '',
    article.excerpt || '',
    article.badge || '',
    label
  ].join(' ').toLocaleLowerCase('tr');

  return '<article class="documentary-card" data-search-text="' +
    escapeHtml(searchableText) + '">' +
    '<a class="documentary-card-link" href="' +
    localHref(article.href, 'articles.href') + '">' +
    imageTag(article.img, article.title || '', article) +
    '<div class="documentary-card-body">' +
    '<span class="documentary-card-category">' +
    escapeHtml(article.badge || label) + '</span>' +
    '<h2>' + escapeHtml(article.title || 'Başlıksız yazı') + '</h2>' +
    (article.excerpt ? '<p>' + escapeHtml(article.excerpt) + '</p>' : '') +
    '</div></a></article>';
}

function renderDocumentary(article) {
  const year = article.year == null ? '' : String(article.year);
  const imdbRating = article.imdbRating
    ? 'IMDb: ' + String(article.imdbRating).replace('.', ',') + '/10 · '
    : 'IMDb puanı henüz listelenmiyor · ';
  const imdbUrl = article.imdbId
    ? 'https://www.imdb.com/title/' + encodeURIComponent(article.imdbId) + '/'
    : 'https://www.imdb.com/find/?q=' + encodeURIComponent(article.title || '');

  return '<article class="documentary-card">' +
    '<a class="documentary-card-link" href="' +
    localHref(article.href, 'documentary article href') + '">' +
    imageTag(article.img, article.title || '', article) +
    '<div class="documentary-card-body">' +
    '<span class="documentary-card-category">' +
    escapeHtml(article.badge || 'Belgesel') + '</span>' +
    '<h2>' + escapeHtml(article.title || '') + '</h2>' +
    '<p>' + escapeHtml(article.excerpt || '') + '</p>' +
    '</div></a>' +
    '<p class="documentary-card-rating">' + escapeHtml(year + ' · ' + imdbRating) +
    '<a class="documentary-card-rating-link" href="' + escapeHtml(imdbUrl) +
    '" target="_blank" rel="noopener noreferrer">IMDb’de gör</a></p>' +
    '</article>';
}

function replaceBlock(html, name, content, file) {
  const start = '<!-- ' + name + '_START -->';
  const end = '<!-- ' + name + '_END -->';
  const newline = html.indexOf('\r\n') !== -1 ? '\r\n' : '\n';
  if (html.split(start).length !== 2 || html.split(end).length !== 2) {
    throw new Error(file + ' must contain exactly one ' + name + ' marker pair.');
  }
  const pattern = new RegExp(
    '^([\\t ]*)' + start.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') +
    '[\\s\\S]*?^[\\t ]*' + end.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
    'm'
  );
  return html.replace(pattern, function (_match, indent) {
    const body = content
      ? content.split('\n').map(function (line) { return indent + '  ' + line; }).join(newline)
      : '';
    return indent + start + newline + body + (body ? newline : '') + indent + end;
  });
}

function replaceCount(html, count, file) {
  const marker = '<!-- STATIC_CATEGORY_COUNT -->';
  const markedCountPattern = new RegExp(
    '(<p id="category-count"[^>]*>)(?:\\d+ yazı)?\\s*' +
    marker.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(</p>)'
  );
  if (markedCountPattern.test(html)) {
    return html.replace(markedCountPattern, '$1' + count + ' yazı' + marker + '$2');
  }
  const countPattern = /(<p id="category-count"[^>]*>)(\d+ yazı)(<\/p>)/;
  if (!countPattern.test(html)) {
    throw new Error(file + ' must contain a category count marker or generated count.');
  }
  return html.replace(countPattern, '$1' + count + ' yazı' + marker + '$3');
}

function updateFile(file, transform) {
  const filePath = path.join(root, file);
  const original = fs.readFileSync(filePath, 'utf8');
  const updated = transform(original);
  if (updated === original) return;
  if (checkOnly) throw new Error(file + ' has stale static content; run this script.');
  fs.writeFileSync(filePath, updated, 'utf8');
  console.log('Updated ' + file);
}

updateFile('index.html', function (html) {
  html = replaceBlock(html, 'STATIC_HERO', renderHero(data.hero_content), 'index.html');
  html = replaceBlock(
    html,
    'STATIC_PATHS',
    (data.learningPaths || []).map(renderPath).join('\n'),
    'index.html'
  );
  return replaceBlock(
    html,
    'STATIC_RECENT',
    (data.recentArticles || []).map(renderRecent).join('\n'),
    'index.html'
  );
});

for (const file of fs.readdirSync(root).filter(function (name) {
  return /^kategori-.+\.html$/.test(name);
})) {
  const html = fs.readFileSync(path.join(root, file), 'utf8');
  const match = html.match(/data-page-category="([^"]+)"/);
  if (!match || !categoryLabels[match[1]]) continue;
  const category = match[1];
  const articles = (data.articles || []).filter(function (article) {
    return article.category === category;
  });
  updateFile(file, function (source) {
    source = replaceCount(source, articles.length, file);
    return replaceBlock(
      source,
      'STATIC_CATEGORY_ARTICLES',
      articles.map(function (article) {
        return renderCategoryArticle(article, category);
      }).join('\n'),
      file
    );
  });
}

for (const file of fs.readdirSync(root).filter(function (name) {
  return /^belgesel-.+\.html$/.test(name);
})) {
  const html = fs.readFileSync(path.join(root, file), 'utf8');
  const match = html.match(/data-documentary-subcategory="([^"]+)"/);
  if (!match) continue;
  const articles = (data.articles || []).filter(function (article) {
    return article.category === 'belgesel' && article.subcategory === match[1];
  });
  updateFile(file, function (source) {
    return replaceBlock(
      source,
      'STATIC_DOCUMENTARY_ARTICLES',
      articles.map(renderDocumentary).join('\n'),
      file
    );
  });
}
