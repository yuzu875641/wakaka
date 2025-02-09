const FormData = require('form-data');
const path = require('path');
const sharp = require('sharp');
const fs = require('fs');
const randomId = require('random-id');
const axios = require('axios');

const messageedit = require('../suisho/message');

const momo = require('../req/doujin');

const CHATWORK_API_TOKEN = process.env.jihouCHATWORK_API_TOKEN;

var randomIdlen = 30;
var randomIdpattern = 'aA0'

async function search(body, message, messageId, roomId, accountId) {
  const info = await momo.search(message);
  
}