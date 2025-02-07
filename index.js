"use strict";
const express = require("express");
let app = express();
const cluster = require("cluster");
const os = require("os");
const compression = require("compression");
const numClusters = os.cpus().length;
if (cluster.isMaster) {
  for (let i = 0; i < numClusters; i++) {
    cluster.fork();
  }
  cluster.on("exit", (worker, code, signal) => {
    cluster.fork();
  });
} else {
  app.use(compression());
  app.listen(3000, () => {
    console.log(`Worker ${process.pid} started`);
  });
}

const path = require('path');
const https = require('https');
const axios = require('axios');

const mentionWebhook = require('./webhook/mention');
const makeitaquote = require('./src/miaq');
const getchat = require('./webhook/webhook');
const wakajiho = require('./webhook/jihou');
const wakajihohook = require('./webhook/jihouwebhook');

const CHATWORK_API_TOKEN = process.env.CHATWORK_API_TOKEN;

app.use(express.static('public'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const waifutoken = process.env.waifuAPI;

app.get("/tpv", async (req, res) => {
  try {
    const url = "https://waifu.it/api/v4/waifu";
    const response = await axios.get(url, {
      headers: {
        Authorization: waifutoken, // 自分のAPIトークンに置き換えてください
      },
    });
    res.json(response.data); // 取得したデータをクライアントに返す
  } catch (err) {
    console.error("Error fetching data:", err.message);
    res.status(500).send("Error fetching data");
  }
});

app.get('/', (req, res) => {
  res.end(JSON.stringify(process.versions, null, 2));
});

app.post("/webhook", (req, res) => {
  mentionWebhook.mentionWebhook(req, res)
});

app.post("/getchat", (req, res) => {
  getchat(req, res)
});

app.get('/pp', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'miaq.html'));
});          

app.all("/generate", (req, res) => {
  makeitaquote(req, res)
});

app.post("/jiho", (req, res) => {
  console.log("wakame")
  wakajiho.jihou(req, res)
});

app.post("/jihowebhook", (req, res) => {
  wakajihohook.mentionWebhook(req, res)
});