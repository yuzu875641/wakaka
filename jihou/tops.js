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