const axios = require('axios');
const cheerio = require('cheerio');

const user_agent = process.env.USER_AGENT || "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/86.0.4240.198 Safari/537.36";

const mm = "https://momon-ga.com";
const nya = "https://nyahentai.re";

async function doujin(id) {
  try {
    let url = `${mm}/fanzine/${id}`;
    const response = await axios.get(url, {
      timeout: 5000,
      headers: {"User-Agent": user_agent}
    });


    if (response.data) {
      const html = response.data;
      const $ = cheerio.load(html);

      const title = $('h1').text().trim() || 'タイトル不明';

      const pages = $('#post-number').text().trim() || 'ページ数不明';

      let authors = '';
      $('#post-tag .post-tag-table').each((i, elem) => {
        const title = $(elem).find('.post-tag-title').text().trim();
        if (title === '作者') {
          authors = $(elem)
            .find('.post-tags a[rel="tag"]')
            .map((j, authorElem) => $(authorElem).text().trim())
            .get()
            .join(', ');
        }
      });

      let circle = '';
      $('#post-tag .post-tag-table').each((i, elem) => {
        const title = $(elem).find('.post-tag-title').text().trim();
        if (title === 'サークル') {
          circle = $(elem)
            .find('.post-tags a[rel="tag"]')
            .map((j, circleElem) => $(circleElem).text().trim())
            .get()
            .join(', ');
        }
      });

      const imageUrls = [];
      $('#post-hentai img').each((i, img) => {
        imageUrls.push($(img).attr('src'));
      });

      return {
        title,
        pages,
        authors,
        circle,
        imageUrls
      };
    } else {
      return 'error';
    }
  } catch (error) {
    console.log('エラーが発生しました:', error);
    return 'error';
  }
}

async function nyadoujin(id) {
  try {
    console.log(id)
    let url = `${nya}/fanzine/${id}`;
    const response = await axios.get(url, {
      timeout: 5000,
      headers: {"User-Agent": user_agent}
    });

    if (response.data) {
      const html = response.data;
      const $ = cheerio.load(html);

      const title = $('h1').text().trim() || 'タイトル不明';

      const pages = $('#post-number').text().trim() || 'ページ数不明';

      let authors = '';
      $('#post-tag .post-tag-table').each((i, elem) => {
        const title = $(elem).find('.post-tag-title').text().trim();
        if (title === '作者') {
          authors = $(elem)
            .find('.post-tags a[rel="tag"]')
            .map((j, authorElem) => $(authorElem).text().trim())
            .get()
            .join(', ');
        }
      });

      let circle = '';
      $('#post-tag .post-tag-table').each((i, elem) => {
        const title = $(elem).find('.post-tag-title').text().trim();
        if (title === 'サークル') {
          circle = $(elem)
            .find('.post-tags a[rel="tag"]')
            .map((j, circleElem) => $(circleElem).text().trim())
            .get()
            .join(', ');
        }
      });

      const imageUrls = [];
      $('#post-comic img').each((i, img) => {
        imageUrls.push($(img).attr('src'));
      });

      return {
        title,
        pages,
        authors,
        circle,
        imageUrls
      };
    } else {
      return 'error';
    }
  } catch (error) {
    console.log('エラーが発生しました:', error);
    return 'error';
  }
}

async function search(q) {
  try{
   if(!q){
     let result = await getpagenya(q);
     return result;
   }
  const [momoResults, nyaResults] = await Promise.all([
      getpagemomo(q),
      getpagenya(q)
  ]);

  let results = [];
    results.push(...momoResults);
    results.push(...nyaResults);

  if (results.length === 0) {
    throw new Error("見つからなかった");
    return;
  }
   return results;
  } catch(error){
    console.log(error);
    return;
  }
}

//ももんが
async function getpagemomo(q) {
  try {
    const p = await totallage(`${mm}/?s=${encodeURIComponent(q)}`);
    const page = await Math.floor(Math.random() * p) + 1;
    let url = `${mm}/page/${page}/?s=${encodeURIComponent(q)}`;
    if(!q){
      const ppurl = ["https://momon-ga.com","https://momon-ga.com/trend"];
      const randomIndex = Math.floor(Math.random() * ppurl.length);
      url = ppurl[randomIndex];
    }
    const response = await axios.get(url, {
      timeout: 5000,
      headers: {"User-Agent": user_agent}
    });
    if (response.data) {
      const html = response.data;
      const regex = /<img src="([^"]+)"[^>]*alt="([^"]+)"/g;
      let results = [];
      let match;
      while ((match = regex.exec(html)) !== null) {
        results.push({ image: match[1], title: match[2], rule: "mo" });
      }
      return results;
    } else {
      return [];
    }
  } catch (error) {
    console.log('エラーが発生しました:', error);
    return [];
  }
}
//にゃー
async function getpagenya(q) {
  try {
    const p = await totallage(`${nya}/?s=${encodeURIComponent(q)}`);
    const page = await Math.floor(Math.random() * p) + 1;
    let url = `${nya}/page/${page}/?s=${encodeURIComponent(q)}`;
    if (!q) {
      const ppurl = ["https://nyahentai.re", "https://nyahentai.re/rising"];
      const randomIndex = Math.floor(Math.random() * ppurl.length);
      url = ppurl[randomIndex];
    }
    const response = await axios.get(url, {
      timeout: 5000,
      headers: {"User-Agent": user_agent}
    });
    if (response.data) {
      const html = response.data;
      const $ = cheerio.load(html);

      let results = [];

      $('a').each((index, element) => {
        const imageElement = $(element).find('.post-list-image img');
        const imageSrc = imageElement.attr('src');
        const titleElement = $(element).find('span');
        const title = titleElement.text().trim();

        if (imageSrc && title) {
          results.push({ image: imageSrc, title: title, rule: "re" });
        }
      });

      return results;
    } else {
      return [];
    }
  } catch (error) {
    console.log('エラーが発生しました:', error);
    return [];
  }
}

async function totallage(url) {
  try {
    const response = await axios.get(url, {
      timeout: 5000,
      headers: {"User-Agent": user_agent}
    });

    if (response.data) {
      const html = response.data;
      const $ = cheerio.load(html);

      const pagesText = $('.wp-pagenavi .pages').text().trim();
      const totalPagesMatch = pagesText.match(/(\d+) \/ (\d+)/);

      const totalPages = totalPagesMatch ? totalPagesMatch[2] : '1';

      return totalPages;
    } else {
      return 1;
    }
  } catch (error) {
    console.log('エラーが発生しました:', error);
    return 1;
  }
}

module.exports = {
    search,
    doujin,
    nyadoujin
};