const FormData = require('form-data');
const path = require('path');
const sharp = require('sharp');
const fs = require('fs');
const randomId = require('random-id');
const axios = require('axios');
const { DateTime } = require('luxon');

const japanTime = DateTime.now().setZone('Asia/Tokyo');

const CHATWORK_API_TOKEN = process.env.CHATWORK_API_TOKEN;

var randomIdlen = 30;
var randomIdpattern = 'aA0'

const wataame = process.env.wataame || "watawata";

async function jihou(req, res) {
  const Id = req.body.checkId;
  
  if (Id === wataame) {
    return res.sendStatus(200);
  }
  
  const randomValue = Math.random();
  if (randomValue < 0.5) {
    await jihougo();
  }

  res.sendStatus(200);
}

async function jihougo(req, res) {
  const Id = req.body.checkId;
  
  if (Id === wataame) {
    return res.sendStatus(200);
  }
  
  const randomValue = Math.random();
  if (randomValue < 0.5) {
    await jihougo();
  }

  res.sendStatus(200);
}

async function sendFile(roomId, url) {
  try {
    const fileId = randomId(randomIdlen, randomIdpattern);
    const outputDir = path.join(__dirname, '..', 'image');
    if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
    }

    const localFilePath = path.join(outputDir, `${roomId}-${fileId}.png`);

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
    
    const formattedTime = japanTime.toFormat('H時m分');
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