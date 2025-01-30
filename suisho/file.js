// ============================
// ファイル送信用のモジュール
// ============================

const FormData = require('form-data');
const path = require('path');
const fs = require('fs');
const randomId = require('random-id');
const axios = require('axios');
const { chromium } = require('playwright-core');

const CHATWORK_API_TOKEN = process.env.CHATWORK_API_TOKEN;

var randomIdlen = 30;
var randomIdpattern = 'aA0'

const messageedit = require('./message');

//URLから画像を取得
async function sendFile(roomId, url, filename, accountId, messageId) {
  try {
    const outputDir = path.join(__dirname, '..', 'image');
    if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
    }

    const localFilePath = path.join(outputDir, `${roomId}-${filename}.png`);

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
    formData.append('message', `[rp aid=${accountId} to=${roomId}-${messageId}][pname:${accountId}]さん`);
    formData.append('file', fs.createReadStream(localFilePath));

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

//html取得して送信
async function sendHtmlFile(roomId, url, accountId, messageId) {
    try {
        const fileId = randomId(randomIdlen, randomIdpattern);
        const outputDir = path.join(__dirname, '..', 'image');
        if (!fs.existsSync(outputDir)) {
            fs.mkdirSync(outputDir, { recursive: true });
        }

        const localFilePath = path.join(outputDir, `${roomId}-${fileId}.html`);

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
        formData.append('message', `[rp aid=${accountId} to=${roomId}-${messageId}][pname:${accountId}]さん`);
        formData.append('file', fs.createReadStream(localFilePath));

        const uploadUrl = `https://api.chatwork.com/v2/rooms/${roomId}/files`;
        const headers = {
            ...formData.getHeaders(),
            'x-chatworktoken': CHATWORK_API_TOKEN,
        };

        const uploadResponse = await axios.post(uploadUrl, formData, { headers });

        fs.unlinkSync(localFilePath);
    } catch (error) {
      await messageedit.sendchatwork(`[rp aid=${accountId} to=${roomId}-${messageId}][pname:${accountId}]さん\nそのサイトへのアクセスが拒否されました。`, roomId);
    }
}

//YouTube用
async function sendFileyt(roomId, videoId, videoTitle) {
  try {
    const outputDir = path.join(__dirname, '..', 'image');
    if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
    }

    const localFilePath = path.join(outputDir, `${roomId}-${videoTitle}.jpg`);

    const writer = fs.createWriteStream(localFilePath);
    const response = await axios({
      method: 'get',
      url: `https://watawatadane.kameli.org/vi/${videoId}/maxresdefault.jpg`,
      responseType: 'stream',
    });
    response.data.pipe(writer);

    await new Promise((resolve, reject) => {
      writer.on('finish', resolve);
      writer.on('error', reject);
    });

    const formData = new FormData();
    formData.append('file', fs.createReadStream(localFilePath));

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

//Make it a quote用
async function sendmiaq(roomId, imageUrl, name, message, acid) {
  try {
    const fileId = randomId(randomIdlen, randomIdpattern);
    const outputDir = path.join(__dirname, '..', 'image');
    if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
    }

    const localFilePath = path.join(outputDir, `${roomId}-${fileId}.png`);

    const writer = fs.createWriteStream(localFilePath);
    const response = await axios({
      method: 'post',
      url: 'https://wawawa2.glitch.me/generate',
      data: {
        imageUrl: imageUrl,
        name: name,
        message: message,
        acID: acid,
      },
      responseType: 'stream'
    });
    response.data.pipe(writer);

    await new Promise((resolve, reject) => {
      writer.on('finish', resolve);
      writer.on('error', reject);
    });

    const formData = new FormData();
    formData.append('file', fs.createReadStream(localFilePath));

    const uploadUrl = `https://api.chatwork.com/v2/rooms/${roomId}/files`;
    const headers = {
      ...formData.getHeaders(),
      'x-chatworktoken': CHATWORK_API_TOKEN,
    };

    const uploadResponse = await axios.post(uploadUrl, formData, { headers });

    fs.unlinkSync(localFilePath);
  } catch (error) {
    console.error('ファイル送信でエラーが発生しました:', error);
  }
}

//サイトのスクリーンショットを取得
async function sendsiteshotFile(roomId, url, accountId, messageId) {
  try {
    const fileId = randomId(randomIdlen, randomIdpattern);
    const outputDir = path.join(__dirname, '..', 'image');
    if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
    }

    const localFilePath = path.join(outputDir, `${roomId}-${fileId}.png`);

    const screenshotBuffer = await screenshotV2(url, {
      fullPage: true,
      quality: 100,
    });
    fs.writeFileSync(localFilePath, screenshotBuffer);

    const formData = new FormData();
    formData.append('message', `[rp aid=${accountId} to=${roomId}-${messageId}][pname:${accountId}]さん`);
    formData.append('file', fs.createReadStream(localFilePath));

    const uploadUrl = `https://api.chatwork.com/v2/rooms/${roomId}/files`;
    const headers = {
      ...formData.getHeaders(),
      'x-chatworktoken': CHATWORK_API_TOKEN,
    };

    const uploadResponse = await axios.post(uploadUrl, formData, { headers });

    fs.unlinkSync(localFilePath);
  } catch (error) {
    console.error('ファイル送信でエラーが発生しました', error);
  }
}

async function screenshotV2(url, options) {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.goto(url, { timeout: 60000 });
  const screenshotBuffer = await page.screenshot(options);
  await browser.close();
  return screenshotBuffer;
}

module.exports = {
    sendFile,
    sendHtmlFile,
    sendFileyt,
    sendmiaq,
    sendsiteshotFile
};