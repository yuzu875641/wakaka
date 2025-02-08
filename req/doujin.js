const axios = require('axios');

const mm = "https://momon-ga.com";


async function search(q) {
  try {
    const url = `${mm}/?s=${q}`;
    const response = await axios.get(url);
    
    if (response.data) {
      const html = response.data;

      const regex = /<a href="[^"]*"><div class="post-list-image"><img loading="lazy" alt="[^"]*" src="([^"]*)"/g;
      let results = [];
      let match;

      while ((match = regex.exec(html)) !== null) {
        results.push({ image: match[1] });
      }

      const titleRegex = /<span>([^<]*)<\/span>/g;
      let titleMatch;

      while ((titleMatch = titleRegex.exec(html)) !== null) {
        if (results.length > 0) {
          results[results.length - 1].title = titleMatch[1];
        }
      }
      
      console.log(results);
      return results;
    } else {
      return 'error';
    }
  } catch (error) {
    console.log('エラーが発生しました:', error);
    return 'error';
  }
}

module.exports = {
    search
};