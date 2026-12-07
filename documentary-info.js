(function () {
  var body = document.body;
  var content = document.querySelector('.article-content');
  if (!body || body.getAttribute('data-page-category') !== 'belgesel') return;
  if (!content) {
    console.error('[Valexirion] Belgesel yapım bilgileri için içerik alanı bulunamadı.');
    return;
  }

  var year = body.getAttribute('data-documentary-year');
  var country = body.getAttribute('data-documentary-country');
  var director = body.getAttribute('data-documentary-director');
  var imdbId = body.getAttribute('data-imdb-id');
  var imdbRating = body.getAttribute('data-imdb-rating');

  if (!year || !country || !director || !imdbId) {
    console.error('[Valexirion] Belgesel yapım bilgileri eksik:', window.location.pathname);
    return;
  }

  var section = document.createElement('section');
  section.className = 'documentary-detail';

  var heading = document.createElement('h2');
  heading.textContent = 'Yapım Bilgileri';

  var info = document.createElement('dl');
  info.className = 'documentary-info';

  [
    ['Yapım yılı', year],
    ['Ülke', country],
    ['Yönetmen', director]
  ].forEach(function (item) {
    var term = document.createElement('dt');
    term.textContent = item[0];

    var description = document.createElement('dd');
    description.textContent = item[1];

    info.appendChild(term);
    info.appendChild(description);
  });

  var imdbTerm = document.createElement('dt');
  imdbTerm.textContent = 'IMDb';

  var imdbDescription = document.createElement('dd');
  var imdbLink = document.createElement('a');
  imdbLink.href = 'https://www.imdb.com/title/' + encodeURIComponent(imdbId) + '/';
  imdbLink.target = '_blank';
  imdbLink.rel = 'noopener noreferrer';
  imdbLink.textContent = imdbRating
    ? 'IMDb ' + imdbRating.replace('.', ',') + '/10'
    : 'IMDb sayfası';
  imdbDescription.appendChild(imdbLink);

  info.appendChild(imdbTerm);
  info.appendChild(imdbDescription);
  section.appendChild(heading);
  section.appendChild(info);
  content.appendChild(section);
})();
