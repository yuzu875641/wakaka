const axios = require('axios');

const kawaiitoken = process.env.kawaiiapi;

async function kawaii(pp) {
  try {
    const url = `https://waifu.it/api/v4/${pp}`;
    const response = await axios.get(url, {
      headers: {
        Authorization: kawaiitoken,
      },
    });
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

module.exports = {
    kawaii
};