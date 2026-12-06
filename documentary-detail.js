(function () {
  var content = document.querySelector('.article-content');
  var filename = decodeURIComponent(window.location.pathname.split('/').pop() || '')
    .replace(/\.html$/i, '');
  var pageKey = filename + '.html';
  if (!content || !filename || document.body.getAttribute('data-page-category') !== 'belgesel') return;

  var metadata = {
    '2073.html': { director: 'Asif Kapadia', producer: 'George Chignell', country: 'Birleşik Krallık', platforms: 'Belirtilmiyor' },
    'alpinist.html': { director: 'Peter Mortimer, Nick Rosen', producer: 'Clark Fyans, Ben Bryan, Mike Negri', country: 'ABD, Kanada', platforms: 'Netflix' },
    'big-chicken.html': { director: 'Liana Stewart', producer: 'Ellie Sabine-Singh', country: 'Belirtilmiyor', platforms: 'Belirtilmiyor' },
    'blue-planet-ii.html': { director: 'James Honeyborne', producer: 'Belirtilmiyor', country: 'Birleşik Krallık', platforms: 'BBC iPlayer' },
    'brandy-hellville-belgeseli.html': { director: 'Eva Orner', producer: 'Jonathan Chinn, Simon Chinn, Eva Orner', country: 'ABD', platforms: 'HBO Max' },
    'cosmos-spacetime-odyssey.html': { director: 'Brannon Braga, Ann Druyan, Bill Pope, Kevin Dart', producer: 'Belirtilmiyor', country: 'ABD', platforms: 'Disney+, Hulu, National Geographic' },
    'food-inc.html': { director: 'Robert Kenner', producer: 'Robert Kenner, Elise Pearlstein', country: 'ABD', platforms: 'Amazon Prime Video, Apple TV' },
    'free-solo.html': { director: 'Jimmy Chin, Elizabeth Chai Vasarhelyi', producer: 'Evan Hayes, Shannon Dill, Jimmy Chin, Elizabeth Chai Vasarhelyi', country: 'ABD', platforms: 'Disney+, Hulu, National Geographic' },
    'insan-gezegeni.html': { director: 'Mark Flowers, Nicolas Brown, Tom Hugh-Jones, Tuppence Stone', producer: 'Belirtilmiyor', country: 'Birleşik Krallık', platforms: 'BBC iPlayer' },
    'inside-job.html': { director: 'Charles Ferguson', producer: 'Charles Ferguson, Audrey Marrs', country: 'ABD', platforms: 'Netflix, Amazon Prime Video' },
    'iyi-geceler-oppy.html': { director: 'Ryan White', producer: 'Brandon Carroll, Justin Falvey, Darryl Frank, Matt Goldberg', country: 'ABD', platforms: 'Amazon Prime Video' },
    'life-david-attenborough.html': { director: 'Martha Holmes, Mick Connaire', producer: 'Belirtilmiyor', country: 'Birleşik Krallık', platforms: 'BBC iPlayer' },
    'ocean-belgeseli.html': { director: 'Colin Butfield, Toby Nowlan, Keith Scholey', producer: 'Toby Nowlan', country: 'Birleşik Krallık', platforms: 'National Geographic, Disney+' },
    'our-planet.html': { director: 'Adam Chapman, Hugh Pearson, Ed Charles, Toby Nowlan, Huw Cordey, Sophie Lanfear, Mandi Stark, Jeff Wilson', producer: 'Belirtilmiyor', country: 'Birleşik Krallık', platforms: 'Netflix' },
    'planet-earth-ii.html': { director: 'Justin Anderson, Ed Charles, Fredi Devas, Chadden Hunter, Emma Napper, Elizabeth White', producer: 'Belirtilmiyor', country: 'Birleşik Krallık', platforms: 'BBC iPlayer' },
    'power-belgeseli.html': { director: 'Yance Ford', producer: 'Yance Ford, Andy Flack', country: 'ABD', platforms: 'Netflix' },
    'prescription-thugs.html': { director: 'Chris Bell, Josh Alexander, G.B. Young', producer: 'Chris Bell, G.B. Young, Daniel J. Chalfen', country: 'ABD', platforms: 'Amazon Prime Video' },
    'racing-extinction.html': { director: 'Louie Psihoyos', producer: 'Fisher Stevens, Olivia Ahnemann', country: 'ABD', platforms: 'Disney+, Hulu' },
    'sabi-sand-aslanlari.html': { director: 'Dereck Joubert', producer: 'Beverly Joubert, Dereck Joubert, Lisa Truitt, Chris Miller', country: 'Güney Afrika', platforms: 'Belirtilmiyor' },
    'savage-kingdom.html': { director: 'Brad Bestelink', producer: 'Belirtilmiyor', country: 'Güney Afrika, Birleşik Krallık', platforms: 'National Geographic, Disney+' },
    'sedef-dugme.html': { director: 'Patricio Guzmán', producer: 'Renate Sachse', country: 'Şili, Fransa, İspanya', platforms: 'MUBI, Apple TV' },
    'the-culture-high.html': { director: 'Brett Harvey', producer: 'Don Metz, Adam Scorgie, Stephen Green, Michael Bobroff', country: 'Kanada', platforms: 'Amazon Prime Video, Apple TV' },
    'the-last-lions.html': { director: 'Dereck Joubert', producer: 'Beverly Joubert, Dereck Joubert, Lisa Truitt, Chris Miller', country: 'ABD, Botswana', platforms: 'Disney+, Hulu' },
    'the-vietnam-war.html': { director: 'Ken Burns, Lynn Novick', producer: 'Belirtilmiyor', country: 'ABD', platforms: 'PBS' },
    'winter-on-fire.html': { director: 'Evgeny Afineevsky', producer: 'Evgeny Afineevsky, Den Tolmor', country: 'Birleşik Krallık, ABD, Ukrayna', platforms: 'Netflix' },
    'zeitgeist.html': { director: 'Peter Joseph', producer: 'Peter Joseph', country: 'ABD', platforms: 'YouTube, Amazon Prime Video' }
  };

  fetch('data.json')
    .then(function (response) {
      if (!response.ok) throw new Error('data.json yüklenemedi (' + response.status + ')');
      return response.json();
    })
    .then(function (data) {
      var article = (data.articles || []).find(function (item) {
        if (!item || item.category !== 'belgesel' || typeof item.href !== 'string') return false;
        var path = item.href.split(/[?#]/)[0].replace(/\/+$/, '');
        var articleFilename = decodeURIComponent(path.split('/').pop() || '')
          .replace(/\.html$/i, '');
        return articleFilename === filename;
      });
      if (!article) throw new Error('Belgesel kaydı bulunamadı: ' + filename);

      var section = document.createElement('section');
      section.className = 'documentary-detail';

      var rating = document.createElement('p');
      rating.className = 'documentary-rating';
      rating.textContent = article.imdbRating
        ? 'IMDb izleyici puanı: ' + article.imdbRating.replace('.', ',') + '/10'
        : 'IMDb izleyici puanı henüz listelenmiyor';

      var ratingNote = document.createElement('p');
      ratingNote.className = 'documentary-rating-note';
      ratingNote.textContent = 'IMDb puanı izleyici oylarının ortalamasıdır; zamanla değişebilir ve tek başına bir kalite ölçütü değildir.';

      var info = metadata[pageKey] || {};
      var infoHeading = document.createElement('h2');
      infoHeading.textContent = 'Yapım Bilgileri';

      var infoList = document.createElement('dl');
      infoList.className = 'documentary-info';

      var infoItems = [
        ['Yönetmen', info.director || 'Belirtilmiyor'],
        ['Yapımcı', info.producer || 'Belirtilmiyor'],
        ['Yapım yılı', article.year || 'Belirtilmiyor'],
        ['Ülke', info.country || 'Belirtilmiyor'],
        ['IMDb', article.imdbRating
          ? article.imdbRating.replace('.', ',') + '/10'
          : 'Puan henüz listelenmiyor'],
        ['Platform', info.platforms || 'Belirtilmiyor']
      ];

      infoItems.forEach(function (item) {
        var term = document.createElement('dt');
        term.textContent = item[0];

        var description = document.createElement('dd');
        description.textContent = item[1];

        infoList.appendChild(term);
        infoList.appendChild(description);
      });

      var platformNote = document.createElement('p');
      platformNote.className = 'documentary-platform-note';
      platformNote.textContent = 'Platform bilgileri ülkeye ve yayın tarihine göre değişebilir.';

      var meaningHeading = document.createElement('h2');
      meaningHeading.textContent = 'İzleyiciye ne düşündürüyor?';
      var meaning = document.createElement('p');
      meaning.textContent = article.meaning;

      section.appendChild(rating);
      section.appendChild(ratingNote);
      section.appendChild(infoHeading);
      section.appendChild(infoList);
      section.appendChild(platformNote);
      section.appendChild(meaningHeading);
      section.appendChild(meaning);
      if (Array.isArray(article.editorialReview) && article.editorialReview.length) {
        var reviewHeading = document.createElement('h2');
        reviewHeading.textContent = 'Editoryal değerlendirme';
        section.appendChild(reviewHeading);
        article.editorialReview.forEach(function (reviewText) {
          var paragraph = document.createElement('p');
          paragraph.textContent = reviewText;
          section.appendChild(paragraph);
        });
      }
      content.appendChild(section);
    })
    .catch(function (error) {
      console.error('[Valexirion] Belgesel ayrıntıları yüklenemedi:', error);
    });
})();
