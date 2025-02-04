const FormData = require('form-data');
const path = require('path');
const sharp = require('sharp');
const fs = require('fs');
const randomId = require('random-id');
const axios = require('axios');
const { DateTime } = require('luxon');
const geminiAPIKey = process.env.GEMINI_API;

const japanTime = DateTime.now().setZone('Asia/Tokyo');

const CHATWORK_API_TOKEN = process.env.CHATWORK_API_TOKEN;
const apiKey = process.env.newskey;

var randomIdlen = 30;
var randomIdpattern = 'aA0'

const wataame = process.env.wataame || "watawata";

async function jihou(req, res) {
  const Id = req.body.checkId;
  
  if (!Id === wataame) {
    return res.sendStatus(200);
  }
  
    await jihougo();
  
  res.sendStatus(200);
}

async function jihougo() {
  console.log("wakameda2")
  await sendFile(383920733, "https://pic.re/image");
}

async function sendFile(roomId, url) {
  console.log("wawa3")
  try {
    const fileId = randomId(randomIdlen, randomIdpattern);
    const outputDir = path.join(__dirname, '..', 'image');
    if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
    }

    const localFilePath = path.join(outputDir, `${roomId}-${fileId}.png`);
    const jpegFilePath = path.join(outputDir, `${roomId}-${fileId}.jpeg`);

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

    await sharp(localFilePath)
      .jpeg({ quality: 90 })
      .toFile(jpegFilePath);
    
    const timenow = japanTime.toFormat('H時m分');
    
    const newsde = await JapaneseNews();
    console.log(newsde);
    const pnprompt = `以下のニュース内容を「どこどこでなになにがあったみたい。楽しそうだねぇ」と言った40字以内のフランクな内容に日本語に変換してください。${newsde}`;
    const teresponse = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${geminiAPIKey}`,
      {
        contents: [
          {
            parts: [
              {
                text: pnprompt,
              },
            ],
          },
        ],
      },
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    const responseContent = teresponse.data.candidates[0].content;
    let responseParts = responseContent.parts.map((part) => part.text).join("\n");
    
    
    const formData = new FormData();
    formData.append('message', `[info][title]${timenow}をお知らせ[/title]${responseParts}[/info]`);
    formData.append('file', fs.createReadStream(jpegFilePath));

    const uploadUrl = `https://api.chatwork.com/v2/rooms/${roomId}/files`;
    const headers = {
      ...formData.getHeaders(),
      'x-chatworktoken': CHATWORK_API_TOKEN,
    };

    const uploadResponse = await axios.post(uploadUrl, formData, { headers });

    fs.unlinkSync(localFilePath);
    fs.unlinkSync(jpegFilePath);
  } catch (error) {
    console.log('ファイル送信でエラーが発生しました', error);
  }
}

async function JapaneseNews() {
  try {
    const response = await axios.get(`https://newsapi.org/v2/everything?q=tesla&from=2025-02-01&sortBy=publishedAt&apiKey=${apiKey}`);

    if (response.data.articles.length > 0) {
      const articles = response.data.articles;
      const randomIndex = Math.floor(Math.random() * articles.length);
      const article = articles[randomIndex];
      return `${article.title} - ${article.content}`;
    } else {
      return 'error';
    }
  } catch (error) {
    console.log('エラーが発生しました:', error);
    return 'error';
  }
}

module.exports = {
    jihou,
    JapaneseNews
};