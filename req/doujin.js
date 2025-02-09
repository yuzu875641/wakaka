const axios = require('axios');

const mm = "https://momon-ga.com";

async function doujin(id) {
  try {
    const url = `${mm}/fanzine/mo${id}`;
    const response = await axios.get(url);
    
    if (response.data) {
      const html = response.data;

      const regex = /<img src="([^"]+)"[^>]*alt="([^"]+)"/g;
      let results = [];
      let match;

      while ((match = regex.exec(html)) !== null) {
        results.push({ image: match[1], title: match[2] });
      }

      return results;
    } else {
      return 'error';
    }
  } catch (error) {
    console.log('エラーが発生しました:', error);
    return 'error';
  }
}

async function search(q) {
  try {
    const url = `${mm}/?s=${q}`;
    const response = await axios.get(url);
    
    if (response.data) {
      const html = response.data;

      const regex = /<img src="([^"]+)"[^>]*alt="([^"]+)"/g;
      let results = [];
      let match;

      while ((match = regex.exec(html)) !== null) {
        results.push({ image: match[1], title: match[2] });
      }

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