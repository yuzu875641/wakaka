const FormData = require('form-data');
const path = require('path');
const sharp = require('sharp');
const fs = require('fs');
const randomId = require('random-id');
const axios = require('axios');

const messageedit = require('../suisho/message');
const fileedit = require('../suisho/file');

const momo = require('../req/doujin');

const CHATWORK_API_TOKEN = process.env.jihouCHATWORK_API_TOKEN;

var randomIdlen = 30;
var randomIdpattern = 'aA0'

//ファイル送信
async function sendFile(roomId, url, accountId, messageId, message) {
  try {
    const outputDir = path.join(__dirname, '..', 'image');
    const fileId = randomId(randomIdlen, randomIdpattern);
    if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
    }

    const localFilePath = path.join(outputDir, `${roomId}-${fileId}.jpg`);

    const writer = fs.createWriteStream(localFilePath);
    const response = await axios({
      method: 'get',
      url: url,
      responseType: 'stream',
    });
    response.data.pipe(writer);

    await new Promise((resolve, reject) => {
      writer.on('finish', resolve);
      writer.on('error', reject);
    });

    const formData = new FormData();
    formData.append('file', fs.createReadStream(localFilePath));
    if (accountId){
      if (message){
        formData.append('message', `[rp aid=${accountId} to=${roomId}-${messageId}][pname:${accountId}]さん\n${message}`);
      }else{
        formData.append('message', `[rp aid=${accountId} to=${roomId}-${messageId}][pname:${accountId}]さん`);
      }
    };

    const uploadUrl = `https://api.chatwork.com/v2/rooms/${roomId}/files`;
    const headers = {
      ...formData.getHeaders(),
      'x-chatworktoken': CHATWORK_API_TOKEN,
    };

    const uploadResponse = await axios.post(uploadUrl, formData, { headers });

    fs.unlinkSync(localFilePath);
  } catch (error) {
    console.error('ファイル送信でエラーが発生しました');
  }
}

async function search(body, message, messageId, roomId, accountId) {
  try {
    const results = await momo.search(message);

    if (results && results.length > 0) {
      const randomIndex = Math.floor(Math.random() * results.length);
      const selectedItem = results[randomIndex];

      await fileedit.doujin(roomId, selectedItem.image, accountId, messageId, selectedItem.title);
    } else {
      await messageedit.sendchatwork(`[rp aid=${accountId} to=${roomId}-${messageId}][pname:${accountId}]さん\nごめん、見つかんないわ`,roomId);
      return;
    }
  } catch (error) {
    console.log('エラーが発生しました:', error);
    await messageedit.sendchatwork(`[rp aid=${accountId} to=${roomId}-${messageId}][pname:${accountId}]さん\nエラー、あらら`,roomId);
    return;
  }
}

module.exports = {
    search
};