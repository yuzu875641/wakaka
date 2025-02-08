const axios = require('axios');




async function search(q) {
  try {
    const url = `https://momonga/?s=${q}`;
    const response = await axios.get(url);
    if (response.data.response) {
      const imageUrl = response.data.response;
      return imageUrl;
    } else {
      return 'error';
    }
  } catch (error) {
    console.log('エラーが発生しました:', error);
    return 'error';
  }
}