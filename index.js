const { default: makeWASocket, useMultiFileAuthState, downloadMediaMessage } = require("@whiskeysockets/baileys")
const P = require("pino")
const config = require("./config")
const sendMenu = require("./menu")
const fetch = require("node-fetch")
const yts = require("yt-search")

async function startBot(){

const { state, saveCreds } = await useMultiFileAuthState("session")

const sock = makeWASocket({
logger: P({ level: "silent" }),
auth: state
})

sock.ev.on("creds.update", saveCreds)

sock.ev.on("connection.update", (update)=>{

const { connection } = update

if(connection === "open"){
console.log("✅ THUGKEED ULTRA BOT CONNECTED")
}

if(connection === "close"){
startBot()
}

})

sock.ev.on("messages.upsert", async ({ messages }) => {

const msg = messages[0]
if(!msg.message) return

const text =
msg.message.conversation ||
msg.message.extendedTextMessage?.text

if(!text) return

const from = msg.key.remoteJid

// ANTILINK

if(config.antilink){

if(text.includes("chat.whatsapp.com")){

await sock.sendMessage(from,{text:"🚫 Group links not allowed!"})

const user = msg.key.participant

await sock.groupParticipantsUpdate(from,[user],"remove")

}

}

// COMMANDS

if(!text.startsWith(config.prefix)) return

const command = text.slice(1).split(" ")[0].toLowerCase()
const args = text.split(" ").slice(1).join(" ")

// PING

if(command === "ping"){
await sock.sendMessage(from,{text:"🏓 Bot alive"})
}

// MENU

if(command === "menu"){
await sendMenu(sock, from)
}

// OWNER

if(command === "owner"){
await sock.sendMessage(from,{text:`👑 Owner: ${config.owner}`})
}

// AI

if(command === "ai"){

if(!args) return sock.sendMessage(from,{text:"Ask something"})

const res = await fetch(config.aiApi + encodeURIComponent(args))
const data = await res.json()

await sock.sendMessage(from,{text:data.response})

}

// PLAY

if(command === "play"){

if(!args) return

const search = await yts(args)
const video = search.videos[0]

await sock.sendMessage(from,{
text:`🎵 ${video.title}\n${video.url}`
})

}

// STICKER

if(command === "sticker"){

const quoted = msg.message.extendedTextMessage?.contextInfo?.quotedMessage

if(!quoted) return

const media = await downloadMediaMessage(
{ message: quoted },
"buffer",
{}
)

await sock.sendMessage(from,{sticker:media})

}

// TIKTOK

if(command === "tiktok"){

const api = await fetch(`https://api.tiklydown.eu.org/api/download?url=${args}`)
const data = await api.json()

await sock.sendMessage(from,{
video:{url:data.video.noWatermark},
caption:"🎬 TikTok Download"
})

}

})

// WELCOME SYSTEM

sock.ev.on("group-participants.update", async data => {

if(!config.welcome) return

for(let user of data.participants){

if(data.action === "add"){

await sock.sendMessage(data.id,{
text:`👋 Welcome @${user.split("@")[0]}`,
mentions:[user]
})

}

}

})

}

startBot()