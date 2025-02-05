const FormData = require('form-data');
const path = require('path');
const sharp = require('sharp');
const fs = require('fs');
const randomId = require('random-id');
const axios = require('axios');
const { DateTime } = require('luxon');
const geminiAPIKey = process.env.GEMINI_API;

const sendfile = require('../module/jihou/sendfile');

const CHATWORK_API_TOKEN = process.env.jihouCHATWORK_API_TOKEN;
const apiKey = process.env.newskey;

var randomIdlen = 30;
var randomIdpattern = 'aA0'

const wataame = process.env.wataame || "watawata";

async function jihou(req, res) {
  const Id = req.body.checkId;
  
  if (!Id === wataame) {
    return res.sendStatus(200);
  }
  
  const randomValue = Math.random();
  if (randomValue < 0.01) {
    await jihougo(req, res);
  }
  
  res.sendStatus(200);
}

async function jihougo(req, res) {
  await sendfile.sendFile(382774811, "https://pic.re/image");
  res.sendStatus(200);
}

async function jihoum(body, message, messageId, roomId, accountId) {
  await sendfile.sendFile(roomId, "https://pic.re/image");
}

module.exports = {
    jihou,
    jihoum
};