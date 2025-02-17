const messageedit = require('../suisho/message');
const getCWdata = require('../suisho/cwdata');

const { createClient } = require('@supabase/supabase-js');
const { DateTime } = require('luxon');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY; 

const supabase = createClient(supabaseUrl, supabaseKey);

async function save() {
  try{
  const japanTime = DateTime.now().setZone('Asia/Tokyo');
  const today = japanTime.toFormat('yyyy-MM-dd');
  const timeh = japanTime.toFormat('H');
  const list = await getCWdata.getChatworkRoomlist();
  const { data, error } = await supabase
    .from('tops')
    .insert([
      { list: list,
        time: timeh,
        day: today,
      }
  ]);
  return;
  } catch(error){
    console.log(error);
    return;
  }
}

async function get() {
  try {
    const { data, error } = await supabase
      .from('tops')
      .select('list, time, day')
      .order('id', { ascending: false })
      .limit(1);

    if (error) {
      console.error('Supabaseエラー:', error);
      return null;
    }
    return data;
  } catch (error) {
    console.error('Supabaseエラー:', error);
    return null;
  }
}

async function gget(num) {
  const { data, error } = await supabase
    .from('tops')
    .select('list, time, day')
    .order('id', { ascending: false })
    .offset(num)
    .limit(1);
  console.log(data);
  return data;
}

function calculateMessageDiffs(supabaseData, chatworkRoomlist) {
  if (!supabaseData || !supabaseData.length || !chatworkRoomlist) {
    return [];
  }

  const latestSupabaseList = JSON.parse(JSON.stringify(supabaseData[0].list));
  const diffs = [];
  console.log(latestSupabaseList)
  chatworkRoomlist.forEach(room => {
    const room_id = room.room_id;
    const chatworkMessageNum = room.message_num;
    const supabaseRoomData = latestSupabaseList.find(item => item.room_id === room_id);

    if (supabaseRoomData) {
      const supabaseMessageNum = supabaseRoomData.message_num;
      const diff = chatworkMessageNum - supabaseMessageNum;

      diffs.push({
        room_id,
        name: room.name,
        diff,
      });
    }
  });

  diffs.sort((a, b) => b.diff - a.diff);
  return diffs;
}

async function top(roomId) {
  const supabaseData = await get();
  const chatworkRoomlist = await getCWdata.getChatworkRoomlist();

  if (!supabaseData || !chatworkRoomlist) {
    console.warn('SupabaseまたはChatWorkデータの取得に失敗しました。');
    return;
  }

  const messageDiffs = calculateMessageDiffs(supabaseData, chatworkRoomlist);

  if (!messageDiffs.length) {
    console.log('message_numのデータが見つかりません。');
    return;
  }

  const top8Diffs = messageDiffs.slice(0, 8);

  let chatworkMessage = '[info][title]メッセージ数ランキング[/title]\n';
  top8Diffs.forEach((item, index) => {
    chatworkMessage += `${index + 1}位: ${item.name} (ID: ${item.room_id}) - ${item.diff}コメ\n`;
  });
  chatworkMessage += '[/info]';

  await messageedit.sendchatwork(`${chatworkMessage}`, roomId);
}

module.exports = {
    save,
    get,
    gget,
    top
};